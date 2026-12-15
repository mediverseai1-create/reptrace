// Builds every logo and favicon size from the approved mark. Usage: node scripts/logo.mjs <path-to-approved-logo.png>
import fs from "node:fs";
import sharp from "sharp";

const src = process.argv[2];
const meta = await sharp(src).metadata();
console.log("source", meta.width, "x", meta.height, "alpha:", meta.hasAlpha);
fs.mkdirSync("public/art", { recursive: true });
// Trim the empty border, make the near-white background transparent.
const trimmed = await sharp(src).ensureAlpha().trim({ background: "#ffffff", threshold: 12 }).toBuffer();
const { data, info } = await sharp(trimmed).raw().toBuffer({ resolveWithObject: true });
for (let i = 0; i < data.length; i += 4) {
  const min = Math.min(data[i], data[i + 1], data[i + 2]);
  if (min > 235) data[i + 3] = 0;
  else if (min > 200) data[i + 3] = Math.round(((235 - min) / 35) * 255);
}
const mark = sharp(data, { raw: info });
await mark.clone().resize({ height: 160 }).png().toFile("public/art/logo.png");
const square = (size, pad) => sharp({ create: { width: size, height: size, channels: 4, background: { r: 255, g: 255, b: 255, alpha: 1 } } })
  .composite([{ input: undefined, top: 0, left: 0 }].slice(0, 0));
// Favicon and touch icon: mark centred on white with padding.
for (const [file, size] of [["src/app/icon.png", 256], ["src/app/apple-icon.png", 180]]) {
  const inner = await mark.clone().resize({ width: Math.round(size * 0.74), height: Math.round(size * 0.74), fit: "inside" }).png().toBuffer();
  await sharp({ create: { width: size, height: size, channels: 4, background: "#ffffff" } }).composite([{ input: inner, gravity: "centre" }]).png().toFile(file);
}
fs.rmSync("public/art/logo.svg", { force: true });
console.log("logo written", (await sharp("public/art/logo.png").metadata()).width, "x", (await sharp("public/art/logo.png").metadata()).height);
