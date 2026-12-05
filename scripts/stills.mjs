#!/usr/bin/env node
/**
 * Cheap preview: renders a few low-res frames of one composition.
 * Safe on a weak PC (one browser tab, small images). This is how Claude checks its own work.
 *
 *   npm run stills -- demo-S01                 12 evenly spaced frames at 1/4 size
 *   npm run stills -- demo-S01 --frames 0,300,900 --scale 0.5
 *   npm run stills -- demo-S01 --count 20
 *
 * Output: out/stills/<comp>/f00300.jpg ... (frame number in the file name)
 */
import fs from "node:fs";
import path from "node:path";
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";

const args = process.argv.slice(2);
const comp = args.find((a) => !a.startsWith("--") && !/^[\d.,]+$/.test(a));
const opt = (n, d) => {
  const i = args.indexOf(`--${n}`);
  return i >= 0 ? args[i + 1] : d;
};
if (!comp) {
  console.error("Usage: npm run stills -- <CompositionId> [--count 12] [--frames 0,120] [--scale 0.25]");
  process.exit(1);
}
const scale = Number(opt("scale", "0.25"));
const count = Number(opt("count", "12"));

const outDir = path.join("out", "stills", comp);
fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });

console.log("Bundling…");
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), onProgress: () => {} });
const browserExecutable = process.env.REMOTION_BROWSER || null; // optional: path to an installed Chrome
const composition = await selectComposition({ serveUrl, id: comp, inputProps: {}, browserExecutable });
const total = composition.durationInFrames;
const frames = opt("frames")
  ? opt("frames").split(",").map(Number)
  : new Array(count).fill(0).map((_, i) => Math.min(total - 1, Math.round((i + 0.5) * (total / count))));

const files = [];
for (const f of frames) {
  const file = path.join(outDir, `f${String(f).padStart(5, "0")}.jpg`);
  await renderStill({ serveUrl, composition, frame: f, output: file, imageFormat: "jpeg", jpegQuality: 85, scale, inputProps: {}, chromiumOptions: { gl: "swangle" }, browserExecutable });
  files.push(file);
  process.stdout.write(`  frame ${f} (${(f / composition.fps).toFixed(1)} s)\n`);
}

console.log(`\nStills in ${outDir}/ (frames ${frames.join(", ")})`);
