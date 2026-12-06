#!/usr/bin/env node
/**
 * Samples "plates" (crisp shots) of a composition into low-res colour grids, for mosaic / low-resolution looks
 * (no CSS blur needed). The scene renders a plate when it gets the input prop `plate` (see S02.tsx `PLATES`).
 *
 *   node scripts/sample-plate.mjs blind-40-minutes-S02 src/videos/blind-40-minutes/lowres.json street pov --cells 32,64
 *
 * Output JSON: { <plate>: { <cell>: { cols, rows, c: ["#rrggbb", ...] } } }  (row-major, 1920×1080 canvas)
 * Renders one small PNG per plate (scale 0.25) — cheap, safe on this PC.
 */
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";

const args = process.argv.slice(2);
const opt = (n, d) => {
  const i = args.indexOf(`--${n}`);
  return i >= 0 ? args[i + 1] : d;
};
const pos = args.filter((a, i) => !a.startsWith("--") && !(i > 0 && args[i - 1].startsWith("--")));
const [comp, outFile, ...plates] = pos;
if (!comp || !outFile || plates.length === 0) {
  console.error("Usage: node scripts/sample-plate.mjs <CompositionId> <out.json> <plate...> [--cells 32,64] [--frame 0]");
  process.exit(1);
}
const cells = opt("cells", "32,64").split(",").map(Number);
const frame = Number(opt("frame", "0"));
const SCALE = 0.25;

/** Minimal PNG decoder (8-bit RGB / RGBA, non-interlaced). */
const decodePng = (buf) => {
  let p = 8;
  let w = 0, h = 0, ct = 0;
  const idat = [];
  while (p < buf.length) {
    const len = buf.readUInt32BE(p);
    const type = buf.toString("ascii", p + 4, p + 8);
    const data = buf.subarray(p + 8, p + 8 + len);
    if (type === "IHDR") {
      w = data.readUInt32BE(0);
      h = data.readUInt32BE(4);
      ct = data[9];
      if (data[8] !== 8 || data[12] !== 0) throw new Error("only 8-bit non-interlaced PNG");
    } else if (type === "IDAT") idat.push(data);
    p += 12 + len;
  }
  const bpp = ct === 6 ? 4 : 3;
  const raw = zlib.inflateSync(Buffer.concat(idat));
  const stride = w * bpp;
  const px = Buffer.alloc(h * stride);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (stride + 1)];
    for (let x = 0; x < stride; x++) {
      const v = raw[y * (stride + 1) + 1 + x];
      const a = x >= bpp ? px[y * stride + x - bpp] : 0;
      const b = y > 0 ? px[(y - 1) * stride + x] : 0;
      const c = x >= bpp && y > 0 ? px[(y - 1) * stride + x - bpp] : 0;
      let r;
      if (f === 0) r = v;
      else if (f === 1) r = v + a;
      else if (f === 2) r = v + b;
      else if (f === 3) r = v + ((a + b) >> 1);
      else {
        const pp = a + b - c;
        const pa = Math.abs(pp - a), pb = Math.abs(pp - b), pc = Math.abs(pp - c);
        r = v + (pa <= pb && pa <= pc ? a : pb <= pc ? b : c);
      }
      px[y * stride + x] = r & 255;
    }
  }
  return { w, h, bpp, px };
};

console.log("Bundling…");
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), onProgress: () => {} });
const browserExecutable = process.env.REMOTION_BROWSER || null;
const tmp = path.join("out", "plates");
fs.mkdirSync(tmp, { recursive: true });
const out = {};
for (const plate of plates) {
  const inputProps = { plate };
  const composition = await selectComposition({ serveUrl, id: comp, inputProps, browserExecutable });
  const file = path.join(tmp, `${comp}-${plate}.png`);
  await renderStill({ serveUrl, composition, frame, output: file, imageFormat: "png", scale: SCALE, inputProps, chromiumOptions: { gl: "swangle" }, browserExecutable });
  const img = decodePng(fs.readFileSync(file));
  out[plate] = {};
  for (const cell of cells) {
    const cols = Math.ceil(1920 / cell);
    const rows = Math.ceil(1080 / cell);
    const c = [];
    for (let r = 0; r < rows; r++) {
      for (let q = 0; q < cols; q++) {
        let R = 0, G = 0, B = 0, n = 0;
        const x0 = Math.floor(q * cell * SCALE), x1 = Math.min(img.w, Math.floor((q + 1) * cell * SCALE));
        const y0 = Math.floor(r * cell * SCALE), y1 = Math.min(img.h, Math.floor((r + 1) * cell * SCALE));
        for (let y = y0; y < y1; y++)
          for (let x = x0; x < x1; x++) {
            const i = (y * img.w + x) * img.bpp;
            R += img.px[i]; G += img.px[i + 1]; B += img.px[i + 2]; n++;
          }
        const hex = (v) => Math.round(v / Math.max(1, n)).toString(16).padStart(2, "0");
        c.push(`#${hex(R)}${hex(G)}${hex(B)}`);
      }
    }
    out[plate][cell] = { cols, rows, c };
  }
  console.log(`  ${plate}: sampled ${cells.join(", ")} px cells (${file})`);
}
fs.writeFileSync(outFile, JSON.stringify(out));
console.log(`Wrote ${outFile}`);
