// Cuts a product out of its white studio photo. Shared by the picture scripts
// in the folder above; it relies on the `sharp` package Next.js installs.
import sharp from "sharp";

const BORDER_WHITE = 244;
const HOLE_WHITE = 250;

async function readPhoto(file) {
  const { data, info } = await sharp(file)
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const { width: w, height: h, channels } = info;
  const total = w * h;
  const lightness = new Uint8Array(total);
  const neutral = new Uint8Array(total);
  for (let i = 0; i < total; i++) {
    const r = data[i * channels];
    const g = data[i * channels + 1];
    const b = data[i * channels + 2];
    const low = Math.min(r, g, b);
    lightness[i] = low;
    neutral[i] = Math.max(r, g, b) - low <= 16 ? 1 : 0;
  }
  return { data, w, h, channels, total, lightness, neutral };
}

// Background is the near-white area connected to the photo's border plus
// enclosed near-white regions large enough to be gaps in the frame (armrest
// loops), not highlights or perforations. `keep` marks pixels that are never
// background; `limits` lowers the lightness that counts as background per
// pixel (0 = no override), which is how a floor shadow is taken along.
function findBackground(photo, minHoleOverride, { keep, limits } = {}) {
  const { w, h, total, lightness, neutral } = photo;
  const isWhite = (i, threshold) => {
    if (keep?.[i]) return false;
    if (limits?.[i]) return lightness[i] >= limits[i];
    return lightness[i] >= threshold && neutral[i] === 1;
  };

  const background = new Uint8Array(total);
  const fill = (stack, threshold, mark) => {
    let size = 0;
    while (stack.length) {
      const i = stack.pop();
      size++;
      const x = i % w;
      const neighbours = [
        x > 0 ? i - 1 : -1,
        x < w - 1 ? i + 1 : -1,
        i - w,
        i + w,
      ];
      for (const j of neighbours) {
        if (j < 0 || j >= total || mark[j]) continue;
        if (isWhite(j, threshold)) {
          mark[j] = 1;
          stack.push(j);
        }
      }
    }
    return size;
  };

  const seeds = [];
  for (let x = 0; x < w; x++) seeds.push(x, (h - 1) * w + x);
  for (let y = 0; y < h; y++) seeds.push(y * w, y * w + w - 1);
  const borderSeeds = seeds.filter((i) => isWhite(i, BORDER_WHITE));
  for (const i of borderSeeds) background[i] = 1;
  fill(borderSeeds, BORDER_WHITE, background);

  const minHole = minHoleOverride ?? Math.max(80, Math.round(total * 0.0006));
  const seen = new Uint8Array(total);
  for (let i = 0; i < total; i++) {
    if (seen[i] || background[i] || !isWhite(i, HOLE_WHITE)) continue;
    const region = new Uint8Array(total);
    region[i] = 1;
    const size = fill([i], HOLE_WHITE, region);
    for (let j = 0; j < total; j++) {
      if (!region[j]) continue;
      seen[j] = 1;
      if (size >= minHole) background[j] = 1;
    }
  }
  return background;
}

// Quick cut-out for products shown small in a composed scene: edge pixels get
// partial alpha from their lightness and are un-mixed from white.
export async function cutOut(file, minHoleOverride) {
  const photo = await readPhoto(file);
  const { data, w, h, channels, total, lightness } = photo;
  const background = findBackground(photo, minHoleOverride);

  const out = Buffer.alloc(total * 4);
  for (let i = 0; i < total; i++) {
    if (background[i]) continue;
    const x = i % w;
    let onEdge = false;
    for (let dy = -1; dy <= 1 && !onEdge; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        const nx = x + dx;
        const j = i + dy * w + dx;
        if (nx < 0 || nx >= w || j < 0 || j >= total) continue;
        if (background[j]) {
          onEdge = true;
          break;
        }
      }
    }
    let alpha = 1;
    if (onEdge) {
      const t = Math.min(1, Math.max(0, (255 - lightness[i] - 6) / 64));
      alpha = t * t * (3 - 2 * t);
    }
    if (alpha <= 0) continue;
    for (let k = 0; k < 3; k++) {
      const value = (data[i * channels + k] - 255 * (1 - alpha)) / alpha;
      out[i * 4 + k] = Math.min(255, Math.max(0, Math.round(value)));
    }
    out[i * 4 + 3] = Math.round(alpha * 255);
  }
  return sharp(out, { raw: { width: w, height: h, channels: 4 } });
}

// Rasterises polygons ([[x, y], ...] in photo pixels) to 0..255 coverage.
async function polygonMask(polygons, w, h) {
  if (!polygons?.length) return undefined;
  const shapes = polygons
    .map((points) => `<polygon points="${points.join(" ")}" fill="#fff"/>`)
    .join("");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="${w}" height="${h}"/>${shapes}</svg>`;
  return sharp(Buffer.from(svg)).extractChannel(0).raw().toBuffer();
}

// Cut-out for products shown large on a strong colour. Each edge pixel is
// compared with the product colour just inside it, so light plastic stays solid
// while the white that bled into the edge is removed.
//   minHole  smallest enclosed white area, in photo pixels, to cut away
//   band     how many pixels inwards the photo's edge is blurred
//   shadows  [{ limit, area }]: inside `area` everything at least as light as
//            `limit` is floor shadow, not product; later entries win
//   solid    areas that are product even where they are white (chrome)
//   erase    areas that are floor or shadow whatever their colour
export async function cutOutLarge(file, options = {}) {
  const { minHole, band = 2, shadows = [], solid, erase } = options;
  const photo = await readPhoto(file);
  const { data, w, h, channels, total, lightness } = photo;

  const limits = new Uint8Array(total);
  for (const { limit, area } of shadows) {
    const mask = await polygonMask([area], w, h);
    for (let i = 0; i < total; i++) if (mask[i] > 127) limits[i] = limit;
  }
  const solidMask = await polygonMask(solid, w, h);
  const eraseMask = await polygonMask(erase, w, h);
  const keep = solidMask?.map((value) => (value > 0 ? 1 : 0));
  const background = findBackground(photo, minHole, { keep, limits });
  dropSpecks(background, w, total);

  // Steps from the background, up to band + 1 (= safely inside the product).
  const inside = band + 1;
  const depth = new Uint8Array(total).fill(inside);
  for (let i = 0; i < total; i++) if (background[i]) depth[i] = 0;
  for (let step = 1; step <= band; step++) {
    for (let i = 0; i < total; i++) {
      if (depth[i] !== inside) continue;
      const x = i % w;
      if (
        (x > 0 && depth[i - 1] === step - 1) ||
        (x < w - 1 && depth[i + 1] === step - 1) ||
        (i >= w && depth[i - w] === step - 1) ||
        (i + w < total && depth[i + w] === step - 1)
      ) {
        depth[i] = step;
      }
    }
  }

  const out = Buffer.alloc(total * 4);
  const reach = band + 2;
  const inner = [0, 0, 0];
  for (let i = 0; i < total; i++) {
    if (background[i]) continue;
    const p = i * channels;
    let alpha = 1;
    inner[0] = data[p];
    inner[1] = data[p + 1];
    inner[2] = data[p + 2];
    if (depth[i] < inside) {
      productColour(i, inner);
      let dot = 0;
      let length = 0;
      for (let k = 0; k < 3; k++) {
        dot += (255 - data[p + k]) * (255 - inner[k]);
        length += (255 - inner[k]) ** 2;
      }
      alpha = length ? Math.min(1, Math.max(0, dot / length)) : 0;
      if (solidMask?.[i]) alpha = Math.max(alpha, solidMask[i] / 255);
    }
    if (alpha < 0.02) continue;
    for (let k = 0; k < 3; k++) {
      const unmixed = (data[p + k] - 255 * (1 - alpha)) / alpha;
      const clean = Math.min(255, Math.max(0, unmixed));
      out[i * 4 + k] = Math.round(clean * alpha + inner[k] * (1 - alpha));
    }
    if (eraseMask) alpha *= 1 - eraseMask[i] / 255;
    out[i * 4 + 3] = Math.round(alpha * 255);
  }
  return sharp(out, { raw: { width: w, height: h, channels: 4 } });

  // Average of nearby pixels safely inside the product, nearest counting most.
  // Parts too thin to have an inside use their darkest nearby pixel.
  function productColour(i, target) {
    const x = i % w;
    const y = (i - x) / w;
    let weights = 0;
    const sum = [0, 0, 0];
    let darkest = i;
    for (let dy = -reach; dy <= reach; dy++) {
      for (let dx = -reach; dx <= reach; dx++) {
        const nx = x + dx;
        const ny = y + dy;
        if (nx < 0 || nx >= w || ny < 0 || ny >= h) continue;
        const j = ny * w + nx;
        if (!depth[j]) continue;
        const distance = dx * dx + dy * dy;
        if (distance <= 4 && lightness[j] < lightness[darkest]) darkest = j;
        if (depth[j] !== inside) continue;
        const weight = 1 / (distance * distance);
        weights += weight;
        for (let k = 0; k < 3; k++) sum[k] += data[j * channels + k] * weight;
      }
    }
    for (let k = 0; k < 3; k++) {
      target[k] = weights ? sum[k] / weights : data[darkest * channels + k];
    }
  }
}

// Everything not joined to the product itself is dust or JPEG noise.
function dropSpecks(background, w, total) {
  const label = new Int32Array(total);
  let largest = 0;
  let largestSize = 0;
  let count = 0;
  for (let start = 0; start < total; start++) {
    if (background[start] || label[start]) continue;
    count++;
    let size = 0;
    const stack = [start];
    label[start] = count;
    while (stack.length) {
      const i = stack.pop();
      size++;
      const x = i % w;
      for (const j of [
        x > 0 ? i - 1 : -1,
        x < w - 1 ? i + 1 : -1,
        i - w,
        i + w,
      ]) {
        if (j < 0 || j >= total || background[j] || label[j]) continue;
        label[j] = count;
        stack.push(j);
      }
    }
    if (size > largestSize) {
      largest = count;
      largestSize = size;
    }
  }
  for (let i = 0; i < total; i++) if (label[i] !== largest) background[i] = 1;
}
