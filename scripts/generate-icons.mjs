// Generates PWA / favicon PNGs from the original Z and O Pay SVG mark.
// Usage: npm run icons   (requires the `sharp` dev dependency)
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = path.join(root, "public", "icons");

const mark = (rx = 16) => `
  <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2B7DEB"/><stop offset="1" stop-color="#1557B0"/></linearGradient></defs>
  <rect width="64" height="64" rx="${rx}" fill="url(#g)"/>
  <path d="M15 17h24L15 45h20" fill="none" stroke="#fff" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/>
  <circle cx="44.5" cy="42" r="9" fill="none" stroke="#5BD68A" stroke-width="5.5"/>`;

const iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">${mark()}</svg>`;

// Maskable: full-bleed background with the mark inside the 80% safe zone.
const maskableSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" fill="#1A73E8"/>
  <g transform="translate(12.8 12.8) scale(0.6)">${mark(0)}</g>
</svg>`;

// Apple touch icon: opaque square (iOS applies its own rounding).
const appleSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">${mark(0)}</svg>`;

async function png(svg, size, file) {
  await sharp(Buffer.from(svg), { density: 600 }).resize(size, size).png().toFile(path.join(outDir, file));
  console.log("✓", file);
}

await mkdir(outDir, { recursive: true });
await writeFile(path.join(outDir, "icon.svg"), iconSvg);
await png(iconSvg, 192, "icon-192.png");
await png(iconSvg, 512, "icon-512.png");
await png(maskableSvg, 512, "maskable-512.png");
await png(appleSvg, 180, "apple-touch-icon.png");
await png(iconSvg, 32, "favicon-32.png");
await writeFile(path.join(root, "public", "logo.svg"), iconSvg);
console.log("Icons written to public/icons");
