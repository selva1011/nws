// Cuts three catalogue photos out of their white studio background for the
// rotating seating display: transparent WebP, trimmed to the product. The
// source photos in public/product-display are only read, never changed.
//
// Not part of the build. Run from the repository root:
//   node scripts/cut-out-seating.mjs
// It relies on the `sharp` package that Next.js already installs.
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { cutOutLarge } from "./lib/cut-out.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const photo = (name) => path.join(root, "public/product-display", name);
const OUTPUT = "public/images/seating-cutouts";
const LONGEST_SIDE = 1400;

const box = (left, top, right, bottom) => [
  [left, top],
  [right, top],
  [right, bottom],
  [left, bottom],
];

// The floor shadow and reflection around one twin-wheel caster: light beside
// the wheels, much darker in the gap between them and right underneath.
const casterShadow = ({ left, right, gapLeft, gapRight, gapTop, bottom }) => [
  { limit: 185, area: box(left - 40, bottom - 20, right + 40, bottom + 120) },
  { limit: 110, area: box(gapLeft, gapTop, gapRight, bottom + 120) },
  { limit: 110, area: box(left - 40, bottom - 2, right + 40, bottom + 120) },
];

// Coordinates are pixels in the source photo; see cutOutLarge for the options.
const products = [
  {
    output: "sofa.webp",
    file: "Visitor 3 Seater Sky Sofa.jpeg",
    options: {
      minHole: 20,
      // Hardly anything on this bench is lighter than the grey haze in its
      // gaps. The exceptions, in order: the left arm's top, the right arm and
      // the front foot; the last entry is the gap behind the right arm.
      shadows: [
        { limit: 205, area: box(0, 0, 1012, 612) },
        {
          limit: 236,
          area: [
            [30, 150], [100, 143], [150, 137], [175, 137], [175, 146],
            [100, 149], [50, 154], [30, 158],
          ],
        },
        { limit: 240, area: box(884, 180, 985, 400) },
        { limit: 240, area: box(855, 510, 915, 600) },
        {
          limit: 215,
          area: [
            [948, 194], [959, 193], [955, 222], [950, 247], [946, 268],
            [941, 290], [938, 312], [934, 306], [942, 262], [947, 215],
          ],
        },
      ],
      // Near-white polished metal: arm top, arm edge, hub cap, foot ridge.
      solid: [
        [
          [890, 201], [907, 200], [950, 189], [962, 186], [972, 184.5],
          [979, 186], [980.5, 190], [958, 193.5], [950, 196], [907, 206],
          [889, 206],
        ],
        [
          [978, 190], [980.5, 190], [980, 202], [977, 225], [972, 250],
          [964, 300], [961, 320], [960, 334], [953, 334], [957, 310],
          [966, 270], [974, 225],
        ],
        [[951, 362], [956, 357], [960, 357], [960, 395], [950, 395]],
        [[875, 591], [882, 570], [885, 570], [880, 591]],
      ],
      // Slits of white: two between the seats and the beam, then the narrow
      // end of the gap behind the right arm.
      erase: [
        box(603, 321, 609, 322),
        box(611, 322, 616, 323),
        [
          [946, 262], [948.3, 262], [945.3, 272], [943, 283], [942, 291],
          [940.2, 300], [939, 310], [936, 310], [937.5, 300], [939.5, 290],
          [941, 280], [943, 270],
        ],
      ],
    },
  },
  {
    output: "chair.webp",
    file: "8024-D Visitor.jpeg",
    options: {
      minHole: 60,
      // White reflections in the chrome: left arm, then the right leg above
      // and below the seat, whose outer edge is almost white.
      solid: [
        [[47, 206], [126, 211], [126, 216], [47, 215]],
        [
          [379, 221], [385, 221], [388, 232], [390, 250], [392, 270],
          [394, 290], [396, 302], [387, 302], [384, 270], [381, 250],
        ],
        [
          [395, 363], [403, 361], [404.5, 380], [406.5, 400], [409.5, 430],
          [411.5, 450], [414.5, 480], [416, 498], [416, 510], [410, 510],
          [410, 500], [406, 450], [401, 400],
        ],
      ],
      // Shadow and reflection touching the floor tubes: behind, right, front.
      erase: [
        [
          [38, 531.5], [60, 527], [80, 523], [100, 520], [120, 517],
          [140, 513.5], [158, 511], [158, 516], [100, 535], [60, 537],
          [45, 533],
        ],
        [
          [175, 470], [176.2, 489], [190, 480], [190, 470],
        ],
        [
          [177.2, 507.5], [190, 504.5], [200, 503], [215, 502.5],
          [225, 503.5], [240, 507], [260, 512.5], [280, 518], [300, 523],
          [320, 528], [340, 533.5], [360, 538.5], [380, 543], [386, 543.5],
          [392, 543], [398, 541.5], [403, 540], [430, 540], [430, 600],
          [185, 600], [179.5, 560], [179.5, 545], [179, 530],
        ],
        [
          [0, 536], [12, 536], [20, 543], [40, 552.5], [60, 561], [80, 569],
          [100, 576], [120, 583.5], [140, 590.5], [147, 591.5], [158, 591.5],
          [164, 590], [170, 584], [185, 600], [0, 600],
        ],
      ],
    },
  },
  {
    output: "executive-chair.webp",
    file: "ZOOM-HB.jpeg",
    options: {
      minHole: 60,
      shadows: [
        { left: 37, right: 89, gapLeft: 53, gapRight: 75, gapTop: 1305, bottom: 1329 },
        { left: 192, right: 240, gapLeft: 206, gapRight: 226, gapTop: 1233, bottom: 1255 },
        { left: 374, right: 430, gapLeft: 391, gapRight: 412, gapTop: 1354, bottom: 1381 },
        { left: 562, right: 609, gapLeft: 576, gapRight: 596, gapTop: 1235, bottom: 1257 },
        { left: 714, right: 766, gapLeft: 729, gapRight: 751, gapTop: 1309, bottom: 1333 },
      ]
        .flatMap(casterShadow)
        .concat([
          // Narrow ends of gaps: under the headrest, between back and seat,
          // and between the front leg and the caster behind it.
          { limit: 180, area: box(288, 215, 306, 221) },
          { limit: 225, area: box(473, 800, 490, 809) },
          { limit: 238, area: box(416, 1200, 424, 1256) },
        ]),
    },
  },
];

await mkdir(path.join(root, OUTPUT), { recursive: true });
for (const { output, file, options } of products) {
  const cut = await cutOutLarge(photo(file), options);
  const trimmed = await cut
    .png()
    .toBuffer()
    .then((png) =>
      sharp(png)
        .trim({ background: { r: 0, g: 0, b: 0, alpha: 0 }, threshold: 8 })
        .toBuffer(),
    );
  const { width, height, size } = await sharp(trimmed)
    .resize({
      width: LONGEST_SIDE,
      height: LONGEST_SIDE,
      fit: "inside",
      withoutEnlargement: true,
    })
    .webp({ quality: 88, alphaQuality: 100, effort: 6 })
    .toFile(path.join(root, OUTPUT, output));
  console.log(
    `wrote ${OUTPUT}/${output} (${width}x${height}, ${Math.round(size / 1024)} KB)`,
  );
}
