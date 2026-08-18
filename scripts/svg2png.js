const fs = require("fs");
const path = require("path");

// Multi-core PNG encoder (minimal, self-contained)
// Produces 8-bit RGBA PNG from raw pixel data

function pngChunk(type, data) {
  const len = Buffer.byteLength(data);
  const c = Buffer.alloc(4 + type.length + data.length + 4);
  c.writeUInt32BE(len, 0);
  type.copy(c, 4);
  data.copy(c, 4 + type.length);
  const crc = crc32(Buffer.concat([Buffer.from(type), data]));
  c.writeUInt32BE(crc, 4 + type.length + data.length);
  return c;
}

function crc32(buf) {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    crc ^= buf[i];
    for (let j = 0; j < 8; j++) {
      crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function encodePNG(width, height, pixels) {
  // pixels: Uint8ClampedArray [R,G,B,A, R,G,B,A, ...] row-major, top-to-bottom
  const raw = Buffer.alloc(width * height * 4);
  for (let i = 0; i < width * height * 4; i++) {
    raw[i] = pixels[i];
  }

  // zlib compress raw data
  const zlib = require("zlib");
  const compressed = zlib.deflateSync(raw, { level: 9 });

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr.writeUInt8(8, 8);   // bit depth
  ihdr.writeUInt8(6, 9);   // color type: RGBA
  ihdr.writeUInt8(0, 10);  // compression
  ihdr.writeUInt8(0, 11);  // filter
  ihdr.writeUInt8(0, 12);  // interlace

  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdrChunk = pngChunk("IHDR", ihdr);
  const idatChunk = pngChunk("IDAT", compressed);
  const iendChunk = pngChunk("IEND", Buffer.alloc(0));

  const out = Buffer.concat([signature, ihdrChunk, idatChunk, iendChunk]);
  return out;
}

function svgToPixels(svgPath, width, height) {
  // Use a headless render approach: write SVG to temp, use
  // a simple rasterizer via cairo/sharp if available, else
  // fallback: parse SVG and draw primitive shapes.

  // For now, we render via a tiny canvas-like approach
  // using the fact that our SVGs are mostly radial gradients + strokes.
  // We'll use a real renderer: spawn `rsvg-convert` if available,
  // else fallback to a pure-js minimal renderer for our specific shapes.

  // Check for system converters
  const converters = [
    "rsvg-convert",
    "convert", // ImageMagick
    "magick",
  ];

  for (const conv of converters) {
    try {
      const { execSync } = require("child_process");
      const out = execSync(
        `${conv} -w ${width} -h ${height} "${svgPath}" "${svgPath}.tmp.png" 2>&1`,
        { encoding: "utf8" }
      );
      if (fs.existsSync(svgPath + ".tmp.png")) {
        const buf = fs.readFileSync(svgPath + ".tmp.png");
        fs.unlinkSync(svgPath + ".tmp.png");
        return { pixels: null, pngBuffer: buf };
      }
    } catch {}
  }

  // Fallback: pure JS minimal renderer for our specific SVGs
  // Only handles: rect fill, circle with radial gradient, path with stroke
  return renderSVGManually(svgPath, width, height);
}

function renderSVGManually(svgPath, width, height) {
  const svg = fs.readFileSync(svgPath, "utf8");

  // Create pixel buffer (RGBA, premultiplied not needed)
  const pixels = new Uint8ClampedArray(width * height * 4);

  // Initialize with transparent
  pixels.fill(0);

  // Parse basic elements
  const rectMatch = svg.match(/<rect[^>]*width="([^"]+)"[^>]*height="([^"]+)"[^>]*fill="([^"]+)"/);
  if (rectMatch) {
    const rw = parseFloat(rectMatch[1]);
    const rh = parseFloat(rectMatch[2]);
    const color = parseColor(rectMatch[3]);
    fillRect(pixels, width, height, 0, 0, rw, rh, color);
  }

  // Parse circles with radial gradients
  const circles = svg.match(/<circle[^>]*cx="([^"]+)"[^>]*cy="([^"]+)"[^>]*r="([^"]+)"[^>]*fill="url\(#([^)]+)\)"[^\/]*\/>/g) || [];
  for (const circle of circles) {
    const cx = parseFloat(circle.match(/cx="([^"]+)"/)[1]);
    const cy = parseFloat(circle.match(/cy="([^"]+)"/)[1]);
    const r = parseFloat(circle.match(/r="([^"]+)"/)[1]);
    const gradId = circle.match(/url\(#([^)]+)\)/)[1];
    const gradDef = extractRadialGradient(svg, gradId);
    if (gradDef) {
      const grad = parseRadialGradient(gradDef, width, height, cx, cy, r);
      drawRadialGradient(pixels, width, height, cx, cy, r, grad);
    }
  }

  // Parse paths with stroke
  const paths = svg.match(/<path[^>]*d="([^"]+)"[^>]*stroke="([^"]+)"[^>]*stroke-width="([^"]+)"[^>]*opacity="([^"]+)"[^\/]*\/>/g) || [];
  for (const path of paths) {
    const d = path.match(/d="([^"]+)"/)[1];
    const strokeColor = parseColor(path.match(/stroke="([^"]+)"/)[1]);
    const strokeWidth = parseFloat(path.match(/stroke-width="([^"]+)"/)[1]);
    const opacity = parseFloat(path.match(/opacity="([^"]+)"/)[1] || "1");
    drawPath(pixels, width, height, d, strokeColor, strokeWidth, opacity);
  }

  // Also handle paths without opacity attribute
  const pathsNoOp = svg.match(/<path[^>]*d="([^"]+)"[^>]*stroke="([^"]+)"[^>]*stroke-width="([^"]+)"[^\/]*\/>/g) || [];
  for (const path of pathsNoOp) {
    const d = path.match(/d="([^"]+)"/)[1];
    const strokeColor = parseColor(path.match(/stroke="([^"]+)"/)[1]);
    const strokeWidth = parseFloat(path.match(/stroke-width="([^"]+)"/)[1]);
    drawPath(pixels, width, height, d, strokeColor, strokeWidth, 1);
  }

  // Handle central circle with fill
  const circleFill = svg.match(/<circle[^>]*cx="([^"]+)"[^>]*cy="([^"]+)"[^>]*r="([^"]+)"[^>]*fill="([^"]+)"[^>]*opacity="([^"]+)"/);
  if (circleFill) {
    const cx = parseFloat(circleFill[1]);
    const cy = parseFloat(circleFill[2]);
    const r = parseFloat(circleFill[3]);
    const color = parseColor(circleFill[4]);
    const opacity = parseFloat(circleFill[5]);
    drawCircleFill(pixels, width, height, cx, cy, r, color, opacity);
  }

  return { pixels, pngBuffer: null };
}

function parseColor(hex) {
  const m = hex.match(/^#?([0-9a-f]{6})$/i);
  if (m) {
    const val = parseInt(m[1], 16);
    return { r: (val >> 16) & 255, g: (val >> 8) & 255, b: val & 255, a: 255 };
  }
  return { r: 0, g: 0, b: 0, a: 0 };
}

function fillRect(pixels, w, h, x, y, rw, rh, color) {
  const x0 = Math.max(0, Math.floor(x));
  const y0 = Math.max(0, Math.floor(y));
  const x1 = Math.min(w, Math.ceil(x + rw));
  const y1 = Math.min(h, Math.ceil(y + rh));
  for (let py = y0; py < y1; py++) {
    for (let px = x0; px < x1; px++) {
      const i = (py * w + px) * 4;
      pixels[i] = color.r;
      pixels[i + 1] = color.g;
      pixels[i + 2] = color.b;
      pixels[i + 3] = color.a;
    }
  }
}

function drawRadialGradient(pixels, w, h, cx, cy, radius, stops) {
  const x0 = Math.max(0, Math.floor(cx - radius));
  const y0 = Math.max(0, Math.floor(cy - radius));
  const x1 = Math.min(w, Math.ceil(cx + radius));
  const y1 = Math.min(h, Math.ceil(cy + radius));

  for (let py = y0; py < y1; py++) {
    for (let px = x0; px < x1; px++) {
      const dx = px - cx;
      const dy = py - cy;
      const dist = Math.sqrt(dx * dx + dy * dy) / radius;
      if (dist > 1) continue;

      const t = Math.min(1, dist);
      const color = interpolateStops(stops, t);
      const i = (py * w + px) * 4;
      pixels[i] = color.r;
      pixels[i + 1] = color.g;
      pixels[i + 2] = color.b;
      pixels[i + 3] = color.a * 255;
    }
  }
}

function interpolateStops(stops, t) {
  // stops: [{offset, color: {r,g,b,a}}]
  if (stops.length === 0) return { r: 0, g: 0, b: 0, a: 0 };
  if (t <= stops[0].offset) return stops[0].color;
  if (t >= stops[stops.length - 1].offset) return stops[stops.length - 1].color;

  for (let i = 0; i < stops.length - 1; i++) {
    if (t >= stops[i].offset && t <= stops[i + 1].offset) {
      const local = (t - stops[i].offset) / (stops[i + 1].offset - stops[i].offset);
      return {
        r: stops[i].color.r + (stops[i + 1].color.r - stops[i].color.r) * local,
        g: stops[i].color.g + (stops[i + 1].color.g - stops[i].color.g) * local,
        b: stops[i].color.b + (stops[i + 1].color.b - stops[i].color.b) * local,
        a: stops[i].color.a + (stops[i + 1].color.a - stops[i].color.a) * local,
      };
    }
  }
  return stops[stops.length - 1].color;
}

function parseRadialGradient(svg, gradId) {
  const pattern = new RegExp(
    `<radialGradient\\s+id="${gradId}"[^>]*cx="([^"]+)"[^>]*cy="([^"]+)"[^>]*r="([^"]+)"[^>]*>([\\s\\S]*?)<\\/radialGradient>`
  );
  const match = svg.match(pattern);
  if (!match) return null;

  const cx = parseFloat(match[1]);
  const cy = parseFloat(match[2]);
  const r = parseFloat(match[3]);
  const stopsStr = match[4];

  const stops = [];
  const stopMatches = stopsStr.matchAll(/<stop[^>]*offset="([^"]+)"[^>]*stop-color="([^"]+)"[^>]*stop-opacity="([^"]+)"/g);
  for (const sm of stopMatches) {
    stops.push({
      offset: parseFloat(sm[1]) / 100,
      color: {
        ...parseColor(sm[2]),
        a: parseFloat(sm[3]),
      },
    });
  }

  return { cx, cy, r, stops };
}

// Alias pentru compatibilitate
function extractRadialGradient(svg, gradId) {
  return parseRadialGradient(svg, gradId);
}

function drawPath(pixels, w, h, d, strokeColor, strokeWidth, opacity) {
  // Parse SVG path d attribute and draw strokes
  // Supports: M, C, L commands (sufficient for our SVGs)

  const commands = parsePath(d);
  const sw = Math.max(1, strokeWidth);
  const halfSw = sw / 2;

  for (const cmd of commands) {
    if (cmd.type === "M") {
      // Move to
    } else if (cmd.type === "C") {
      // Cubic bezier — draw as series of line segments
      const steps = 20;
      for (let i = 0; i < steps; i++) {
        const t1 = i / steps;
        const t2 = (i + 1) / steps;
        const p1 = bezierPoint(cmd.x1, cmd.y1, cmd.x2, cmd.y2, cmd.x3, cmd.y3, cmd.x4, cmd.y4, t1);
        const p2 = bezierPoint(cmd.x1, cmd.y1, cmd.x2, cmd.y2, cmd.x3, cmd.y3, cmd.x4, cmd.y4, t2);
        drawLine(pixels, w, h, p1.x, p1.y, p2.x, p2.y, strokeColor, halfSw, opacity);
      }
    } else if (cmd.type === "L") {
      drawLine(pixels, w, h, cmd.x1, cmd.y1, cmd.x2, cmd.y2, strokeColor, halfSw, opacity);
    }
  }
}

function parsePath(d) {
  const commands = [];
  const re = /([MLC])\s*([\d.]+)[,\s]+([\d.]+)(?:[,\s]+([\d.]+)[,\s]+([\d.]+))?(?:[,\s]+([\d.]+)[,\s]+([\d.]+))?(?:[,\s]+([\d.]+)[,\s]+([\d.]+))?/g;
  let match;
  while ((match = re.exec(d)) !== null) {
    const type = match[1];
    const nums = match.slice(2).map(parseFloat).filter(n => !isNaN(n));
    if (type === "M") {
      commands.push({ type: "M", x1: nums[0], y1: nums[1] });
    } else if (type === "L") {
      commands.push({ type: "L", x1: nums[0], y1: nums[1], x2: nums[2], y2: nums[3] });
    } else if (type === "C") {
      commands.push({
        type: "C",
        x1: nums[0], y1: nums[1],
        x2: nums[2], y2: nums[3],
        x3: nums[4], y3: nums[5],
        x4: nums[6], y4: nums[7],
      });
    }
  }
  return commands;
}

function bezierPoint(x1, y1, x2, y2, x3, y3, x4, y4, t) {
  const u = 1 - t;
  const tt = t * t;
  const uu = u * u;
  const uuu = uu * u;
  const ttt = tt * t;
  return {
    x: uuu * x1 + 3 * uu * t * x2 + 3 * u * tt * x3 + ttt * x4,
    y: uuu * y1 + 3 * uu * t * y2 + 3 * u * tt * y3 + ttt * y4,
  };
}

function drawLine(pixels, w, h, x1, y1, x2, y2, color, halfSw, opacity) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.sqrt(dx * dx + dy * dy);
  if (len < 0.001) return;

  const nx = -dy / len;
  const ny = dx / len;

  const steps = Math.ceil(len);
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const cx = x1 + dx * t;
    const cy = y1 + dy * t;

    for (let sy = -halfSw; sy <= halfSw; sy += 0.5) {
      for (let sx = -halfSw; sx <= halfSw; sx += 0.5) {
        if (sx * sx + sy * sy > halfSw * halfSw) continue;
        const px = Math.round(cx + nx * sx);
        const py = Math.round(cy + ny * sy);
        if (px >= 0 && px < w && py >= 0 && py < h) {
          const i = (py * w + px) * 4;
          const alpha = color.a * opacity;
          pixels[i] = color.r;
          pixels[i + 1] = color.g;
          pixels[i + 2] = color.b;
          pixels[i + 3] = Math.min(255, pixels[i + 3] + alpha * 255);
        }
      }
    }
  }
}

function drawCircleFill(pixels, w, h, cx, cy, radius, color, opacity) {
  const x0 = Math.max(0, Math.floor(cx - radius));
  const y0 = Math.max(0, Math.floor(cy - radius));
  const x1 = Math.min(w, Math.ceil(cx + radius));
  const y1 = Math.min(h, Math.ceil(cy + radius));

  for (let py = y0; py < y1; py++) {
    for (let px = x0; px < x1; px++) {
      const dx = px - cx;
      const dy = py - cy;
      if (dx * dx + dy * dy <= radius * radius) {
        const i = (py * w + px) * 4;
        pixels[i] = color.r;
        pixels[i + 1] = color.g;
        pixels[i + 2] = color.b;
        pixels[i + 3] = Math.min(255, color.a * opacity * 255);
      }
    }
  }
}

// Main
const args = process.argv.slice(2);
if (args.length < 2) {
  console.error("Usage: node svg2png.js <input.svg> <output.png> [width] [height]");
  process.exit(1);
}

const svgPath = args[0];
const outPath = args[1];
const width = parseInt(args[2]) || 192;
const height = parseInt(args[3]) || 192;

const result = svgToPixels(svgPath, width, height);

if (result.pngBuffer) {
  fs.writeFileSync(outPath, result.pngBuffer);
  console.log(`Converted ${svgPath} → ${outPath} (${result.pngBuffer.length} bytes)`);
} else if (result.pixels) {
  const png = encodePNG(width, height, result.pixels);
  fs.writeFileSync(outPath, png);
  console.log(`Rendered ${svgPath} → ${outPath} (${png.length} bytes)`);
} else {
  console.error("Failed to render SVG");
  process.exit(1);
}
