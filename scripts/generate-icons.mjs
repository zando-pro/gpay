// Generates PWA / favicon PNGs from the Google Pay ribbon logo.
// Source of truth: public/brand/gpay-logo.png (transparent).
// Usage: npm run icons   (requires the `sharp` dev dependency)
import { mkdir, writeFile, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = path.join(root, "public", "icons");
const logo = path.join(root, "public", "brand", "gpay-logo.png");

/**
 * Compose the logo centred on a white square, at `pad` fraction inset,
 * optionally with rounded corners (`radius` px at the given `size`).
 */
async function tile(size, pad, radius) {
  const inner = Math.round(size * (1 - pad * 2));
  const mark = await sharp(logo).resize(inner, inner, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } }).toBuffer();
  const offset = Math.round((size - inner) / 2);

  let img = sharp({ create: { width: size, height: size, channels: 4, background: "#ffffff" } })
    .composite([{ input: mark, left: offset, top: offset }]);

  if (radius) {
    const mask = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><rect width="${size}" height="${size}" rx="${radius}" fill="#fff"/></svg>`);
    img = sharp(await img.png().toBuffer()).composite([{ input: mask, blend: "dest-in" }]);
  }
  return img.png();
}

async function write(size, pad, radius, file) {
  await (await tile(size, pad, radius)).toFile(path.join(outDir, file));
  console.log("✓", file);
}

await mkdir(outDir, { recursive: true });
await write(192, 0.14, Math.round(192 * 0.25), "icon-192.png");
await write(512, 0.14, Math.round(512 * 0.25), "icon-512.png");
await write(512, 0.2, 0, "maskable-512.png"); // full-bleed white, mark in safe zone
await write(180, 0.14, 0, "apple-touch-icon.png"); // opaque square, iOS rounds it
await write(32, 0.1, 6, "favicon-32.png");

// SVG favicon / logo: wrap the logo PNG so the vector reference stays current.
const b64 = (await readFile(path.join(root, "public", "icons", "icon-192.png"))).toString("base64");
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64"><image href="data:image/png;base64,${b64}" width="64" height="64"/></svg>`;
await writeFile(path.join(outDir, "icon.svg"), svg);
await writeFile(path.join(root, "public", "logo.svg"), svg);
console.log("✓ icon.svg, logo.svg");
console.log("Icons written to public/icons");
