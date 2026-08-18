#!/usr/bin/env node
/**
 * Starea Mea — conversie SVG → PNG pentru icon-uri PWA
 *
 * Usage: node scripts/png-from-svg.js <input.svg> <output.png> <width> <height>
 *
 * Sharp citește SVG direct (librsvg subiacent) și scrie PNG.
 * Nu depinde de ImageMagick, rsvg-convert sau alte utilitare externe.
 */

const sharp = require("sharp");
const fs = require("fs");
const path = require("path");

const [svgPath, outPath, width, height] = process.argv.slice(2);

if (!svgPath || !outPath || !width || !height) {
  console.error("Usage: node scripts/png-from-svg.js <input.svg> <output.png> <width> <height>");
  process.exit(1);
}

async function main() {
  const buf = await sharp(svgPath)
    .resize(parseInt(width, 10), parseInt(height, 10), {
      fit: "fill",
      background: { r: 231, g: 225, b: 214, alpha: 1 }, // Nisip Umed (#E7E1D6)
    })
    .png()
    .toBuffer();

  fs.writeFileSync(outPath, buf);
  console.log(`✅ ${svgPath} → ${outPath}  (${buf.length} bytes, ${width}×${height})`);
}

main().catch((e) => {
  console.error("Eroare conversie:", e.message);
  process.exit(1);
});
