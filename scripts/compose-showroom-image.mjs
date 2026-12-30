// Composes a showroom picture from real catalogue photos: each product is cut
// out of its white studio background and placed on a drawn blue-and-yellow
// backdrop that uses the site palette (see docs/ai-development/design-system.md).
//
// Not part of the build. Run from the repository root:
//   node scripts/compose-showroom-image.mjs
// It relies on the `sharp` package that Next.js already installs.
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { cutOut } from "./lib/cut-out.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const photo = (name) => path.join(root, "public/product-display", name);

const WIDTH = 1920;
const HEIGHT = 1080;
const HORIZON = 545;

// Palette primitives from app/globals.css, plus four lighter point samples
// taken from the same reference image for the wall, floor and glow.
const c = {
  navy: "#062c61",
  blueDeep: "#024c96",
  blueStrong: "#0c5ca7",
  blueMid: "#247bc6",
  wallLight: "#2d84d0",
  floorNear: "#5299d8",
  floorMid: "#7eb3e4",
  sky: "#a2caef",
  skyLight: "#c3e1f9",
  mist: "#e5eef9",
  frost: "#f2f5fa",
  yellow: "#fed304",
  yellowDeep: "#fec903",
  yellowLight: "#fde177",
};

// Back to front. `width` is the product's width on the canvas; `left`/`top`
// place the photo; the plinth ellipse sits under the product's feet. `minHole`
// overrides the smallest enclosed white area (in source pixels) to cut away.
const scene = {
  output: "public/images/office-sofas-showroom.jpg",
  products: [
    {
      file: "Visitor 3 Seater Sofa.jpg.jpeg",
      width: 246,
      left: 1629,
      top: 523,
      plinth: { cx: 1740, cy: 634, rx: 150, ry: 42, band: 18 },
    },
    {
      file: "METRO_SOFA.jpeg",
      width: 427,
      left: 1131,
      top: 492,
      plinth: { cx: 1330, cy: 745, rx: 255, ry: 70, band: 26 },
    },
    {
      file: "Visitor 3 Seater Sky Sofa.jpeg",
      // Small white slivers show between the seats and the beam.
      minHole: 40,
      width: 820,
      left: 110,
      top: 428,
      plinth: { cx: 533, cy: 815, rx: 500, ry: 130, band: 36 },
    },
  ],
};

function plinthSvg({ cx, cy, rx, ry, band }, index) {
  const left = cx - rx;
  const right = cx + rx;
  const base = cy + band;
  const lowerRim = `M ${left} ${base} A ${rx} ${ry} 0 0 0 ${right} ${base}`;
  return `
  <ellipse cx="${cx}" cy="${base + 8}" rx="${rx * 1.07}" ry="${ry * 1.14}" fill="${c.yellow}" opacity="0.9" filter="url(#glow)"/>
  <path d="M ${left} ${cy} L ${left} ${base} A ${rx} ${ry} 0 0 0 ${right} ${base} L ${right} ${cy} A ${rx} ${ry} 0 0 1 ${left} ${cy} Z" fill="url(#plinthSide)"/>
  <path d="${lowerRim}" fill="none" stroke="${c.yellow}" stroke-width="9" opacity="0.75" filter="url(#soft)"/>
  <path d="${lowerRim}" fill="none" stroke="${c.yellowLight}" stroke-width="3"/>
  <ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#plinthTop)"/>
  <clipPath id="top${index}"><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"/></clipPath>
  <g clip-path="url(#top${index})">
    <ellipse cx="${cx}" cy="${cy + ry * 0.12}" rx="${rx * 0.8}" ry="${ry * 0.56}" fill="${c.navy}" opacity="0.2" filter="url(#shadow)"/>
  </g>`;
}

function backdropSvg(products) {
  const slats = Array.from(
    { length: 12 },
    (_, i) =>
      `<rect x="${10 + i * 19}" y="0" width="9" height="${HORIZON}" fill="${c.navy}"/>`,
  ).join("");
  const glass = Array.from(
    { length: 4 },
    (_, i) =>
      `<rect x="${1570 + i * 88}" y="70" width="78" height="${HORIZON - 70}" fill="url(#glass)"/>`,
  ).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}">
  <defs>
    <linearGradient id="wall" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="${c.blueStrong}"/>
      <stop offset="0.45" stop-color="${c.blueMid}"/>
      <stop offset="1" stop-color="${c.wallLight}"/>
    </linearGradient>
    <linearGradient id="swoosh" x1="0" y1="1" x2="1" y2="0">
      <stop offset="0" stop-color="${c.yellowDeep}"/>
      <stop offset="0.6" stop-color="${c.yellow}"/>
      <stop offset="1" stop-color="${c.yellowLight}"/>
    </linearGradient>
    <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${c.floorNear}"/>
      <stop offset="0.3" stop-color="${c.floorMid}"/>
      <stop offset="1" stop-color="${c.skyLight}"/>
    </linearGradient>
    <linearGradient id="glass" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${c.skyLight}" stop-opacity="0.5"/>
      <stop offset="1" stop-color="${c.skyLight}" stop-opacity="0.12"/>
    </linearGradient>
    <radialGradient id="plinthTop" cx="0.5" cy="0.45" r="0.6">
      <stop offset="0" stop-color="#ffffff"/>
      <stop offset="1" stop-color="${c.frost}"/>
    </radialGradient>
    <linearGradient id="plinthSide" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="${c.sky}"/>
      <stop offset="0.3" stop-color="#ffffff"/>
      <stop offset="0.7" stop-color="${c.mist}"/>
      <stop offset="1" stop-color="${c.sky}"/>
    </linearGradient>
    <filter id="glow" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation="16"/></filter>
    <filter id="soft" x="-10%" y="-80%" width="120%" height="260%"><feGaussianBlur stdDeviation="5"/></filter>
    <filter id="shadow" x="-30%" y="-80%" width="160%" height="260%"><feGaussianBlur stdDeviation="14"/></filter>
    <filter id="haze" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation="46"/></filter>
  </defs>

  <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#wall)"/>
  <path d="M 1150 0 C 1400 190 1690 330 ${WIDTH} 385 L ${WIDTH} 0 Z" fill="${c.blueStrong}" opacity="0.8"/>
  <path d="M 1470 0 C 1620 110 1800 190 ${WIDTH} 218 L ${WIDTH} 0 Z" fill="${c.blueDeep}" opacity="0.9"/>
  <rect x="0" y="0" width="238" height="${HORIZON}" fill="${c.blueDeep}"/>
  ${slats}
  <path d="M 250 ${HORIZON} C 290 300 520 110 900 0 L 1260 0 C 880 150 700 330 660 ${HORIZON} Z" fill="url(#swoosh)"/>
  ${glass}

  <rect x="0" y="${HORIZON}" width="${WIDTH}" height="${HEIGHT - HORIZON}" fill="url(#floor)"/>
  <rect x="0" y="${HORIZON - 3}" width="${WIDTH}" height="6" fill="${c.sky}" opacity="0.7"/>
  <path d="M 250 ${HORIZON} C 262 700 300 880 390 ${HEIGHT} L 800 ${HEIGHT} C 720 880 676 700 660 ${HORIZON} Z" fill="${c.yellow}" opacity="0.2" filter="url(#haze)"/>
  <ellipse cx="1000" cy="690" rx="900" ry="110" fill="#ffffff" opacity="0.2" filter="url(#haze)"/>
  <path d="M 1240 ${HEIGHT} C 1480 1030 1740 950 ${WIDTH} 850 L ${WIDTH} ${HEIGHT} Z" fill="${c.blueDeep}"/>
  <path d="M 1240 ${HEIGHT} C 1480 1030 1740 950 ${WIDTH} 850" fill="none" stroke="${c.blueMid}" stroke-width="5"/>

  ${products.map((product, index) => plinthSvg(product.plinth, index)).join("")}
</svg>`;
}

const layers = [];
for (const product of scene.products) {
  const cut = await cutOut(photo(product.file), product.minHole);
  const input = await cut.resize({ width: product.width }).png().toBuffer();
  layers.push({ input, left: product.left, top: product.top });
}

const target = path.join(root, scene.output);
await sharp(Buffer.from(backdropSvg(scene.products)))
  .composite(layers)
  .jpeg({ quality: 92, chromaSubsampling: "4:4:4" })
  .toFile(target);
console.log(`wrote ${path.relative(root, target)} (${WIDTH}x${HEIGHT})`);
