#!/usr/bin/env node
/**
 * Build public/videos/<slug>/timestamps.json from a Whisper transcript when there is no ElevenLabs export.
 * Usage:  node scripts/whisper-merge.mjs <slug>
 *
 * Reads   public/videos/<slug>/source/whisper.json   (Whisper / transformers.js output: { chunks: [{ text, timestamp: [s, e] }] })
 *         public/videos/<slug>/script.txt            ([NARRATOR] / [VIEWER] script — its words are the truth)
 *         public/videos/<slug>/voiceover.mp3         (pauses are detected with Remotion's bundled ffmpeg)
 * Writes  public/videos/<slug>/timestamps.json       ({ words: [{ text, start, end, speaker_id }] })
 *
 * How: every script word is matched to a Whisper word (global alignment). Whisper often skips lines or stretches a
 * word over a missing line, so words longer than 1 s and out-of-order words are thrown away. Script words left without
 * a time are placed inside the real speech of their gap (pauses found by silence detection), phrase by phrase.
 */
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

const slug = process.argv[2];
if (!slug) (console.error("Usage: node scripts/whisper-merge.mjs <slug>"), process.exit(1));
const pub = path.join("public", "videos", slug);

// ── script tokens ──
const NUM = { "40": "forty", "150": "hundred", "80": "eighty", "1950s": "fifties", ii: "second" };
const norm = (s) => {
  let n = s.toLowerCase().replace(/[’']/g, "").replace(/[^\p{L}\p{N}]+/gu, "");
  n = n.replace(/colour/g, "color").replace(/grey/g, "gray");
  return NUM[n] ?? n;
};
const script = [];
let spk = "NARRATOR";
for (let line of fs.readFileSync(path.join(pub, "script.txt"), "utf8").replace(/\r/g, "").split("\n")) {
  const m = line.match(/^\s*\[?\s*(NARRATOR|VIEWER|YOU)\s*\]?\s*:?\s*/i);
  if (m) (spk = m[1].toUpperCase() === "NARRATOR" ? "NARRATOR" : "VIEWER"), (line = line.slice(m[0].length));
  line = line.replace(/\[[^\]]*\]/g, " ");
  for (const w of line.split(/\s+/)) if (norm(w)) script.push({ text: w, n: norm(w), spk, start: null, end: null });
}

// ── whisper words (drop broken ones) ──
const chunks = JSON.parse(fs.readFileSync(path.join(pub, "source", "whisper.json"), "utf8")).chunks;
const wh = [];
let last = 0;
for (const c of chunks) {
  const [s, e] = c.timestamp;
  if (e == null || e - s > 1.0 || e - s <= 0.001 || s < last - 0.05) continue;
  for (const part of c.text.trim().split(/\s+/)) if (norm(part)) wh.push({ n: norm(part), start: s, end: e });
  last = e;
}

// ── global alignment (LCS on normalised words) ──
const A = script.length, B = wh.length;
// A match is worth more when its neighbours match too, so a repeated phrase ("a tenth of a second") goes to the
// right copy, and lone coincidental matches inside a skipped stretch are dropped.
const eq = (i, j) => i >= 0 && j >= 0 && i < A && j < B && script[i].n === wh[j].n;
const val = (i, j) => (eq(i, j) ? 0.2 + (eq(i - 1, j - 1) ? 0.4 : 0) + (eq(i + 1, j + 1) ? 0.4 : 0) - (eq(i - 1, j - 1) || eq(i + 1, j + 1) ? 0 : 0.3) : 0);
const dp = Array.from({ length: A + 1 }, () => new Float32Array(B + 1));
for (let i = A - 1; i >= 0; i--)
  for (let j = B - 1; j >= 0; j--) {
    const v = val(i, j);
    dp[i][j] = Math.max(dp[i + 1][j], dp[i][j + 1], v > 0 ? dp[i + 1][j + 1] + v : -1);
  }
let matched = 0;
for (let i = 0, j = 0; i < A && j < B; ) {
  const v = val(i, j);
  if (v > 0 && dp[i][j] === dp[i + 1][j + 1] + v) Object.assign(script[i], { start: wh[j].start, end: wh[j].end }), matched++, i++, j++;
  else if (dp[i + 1][j] >= dp[i][j + 1]) i++;
  else j++;
}

// ── speech islands from silence detection ──
// ffmpeg prints silencedetect results on stderr
const ff = spawnSync(process.platform === "win32" ? "npx.cmd" : "npx",
  ["remotion", "ffmpeg", "-hide_banner", "-i", path.join(pub, "voiceover.mp3"), "-af", "silencedetect=n=-38dB:d=0.18", "-f", "null", "-"],
  { encoding: "utf8", shell: process.platform === "win32" });
const ffOut = (ff.stdout ?? "") + (ff.stderr ?? "");
const marks = [...(ffOut.matchAll(/silence_(start|end): ([0-9.]+)/g))].map((m) => ({ k: m[1], t: +m[2] }));
const islands = [];
let cur = 0;
for (const m of marks) {
  if (m.k === "start") { if (m.t > cur + 0.02) islands.push([cur, m.t]); }
  else cur = m.t;
}
const audioEnd = script.filter((w) => w.end).at(-1).end + 1;
if (cur < audioEnd) islands.push([cur, audioEnd]);

// ── fill gaps ──
const report = [];
const chars = (w) => w.n.length + 1;
for (let i = 0; i < A; ) {
  if (script[i].start != null) { i++; continue; }
  let j = i;
  while (j < A && script[j].start == null) j++;
  const run = script.slice(i, j);
  const t0 = i > 0 ? script[i - 1].end : 0;
  const t1 = j < A ? script[j].start : audioEnd;
  // speech inside the window
  const isl = islands.map(([a, b]) => [Math.max(a, t0), Math.min(b, t1)]).filter(([a, b]) => b - a > 0.05);
  if (isl.some(([a, b]) => b - a >= 0.15)) for (let k = isl.length - 1; k >= 0; k--) if (isl[k][1] - isl[k][0] < 0.15) isl.splice(k, 1); // breaths / noise
  if (!isl.length) isl.push([t0, t1]);
  const speech = isl.reduce((s, [a, b]) => s + b - a, 0);
  const toReal = (x) => { // speech-time -> real time
    for (const [a, b] of isl) { if (x <= b - a) return a + x; x -= b - a; }
    return isl.at(-1)[1];
  };
  // short gaps (a word or two): keep them compact right after the previous word
  const total = run.reduce((s, w) => s + chars(w), 0);
  const scale = Math.min(speech / total, 0.09);
  let acc = 0;
  for (const w of run) { w.start = toReal(acc * scale); acc += chars(w); w.end = toReal(acc * scale - 0.001); }
  // Longer gaps: split into phrases (at punctuation) and give each block of phrases a block of whole speech islands,
  // choosing the split where every block is spoken at the most even speed (dynamic programming).
  if (speech > 1.5 && isl.length > 1) {
    const phrases = [];
    let p = [];
    for (const w of run) { p.push(w); if (/[.,!?…;:]["”’)]*$/.test(w.text)) phrases.push(p), (p = []); }
    if (p.length) phrases.push(p);
    const K = phrases.length, M = isl.length;
    const pc = [0]; for (const ph of phrases) pc.push(pc.at(-1) + ph.reduce((q, w) => q + chars(w), 0));
    const ic = [0]; for (const [a, b] of isl) ic.push(ic.at(-1) + b - a);
    const R = pc[K] / ic[M];
    const best = Array.from({ length: K + 1 }, () => new Array(M + 1).fill(Infinity));
    const from = Array.from({ length: K + 1 }, () => new Array(M + 1).fill(null));
    best[0][0] = 0;
    for (let a = 0; a < K; a++) for (let g = 0; g < M; g++) {
      if (best[a][g] === Infinity) continue;
      for (let b = a + 1; b <= K; b++) for (let h = g + 1; h <= M; h++) {
        const rate = (pc[b] - pc[a]) / (ic[h] - ic[g]) / R;
        const c = best[a][g] + Math.log(rate) ** 2 * (pc[b] - pc[a]) + 3 * (b - a - 1) + 0.05; // prefer one phrase per block
        if (c < best[b][h]) (best[b][h] = c), (from[b][h] = [a, g]);
      }
    }
    if (best[K][M] < Infinity) {
      for (let b = K, h = M; b > 0; ) {
        const [a, g] = from[b][h];
        const blockIsl = isl.slice(g, h), blockWords = phrases.slice(a, b).flat();
        const sp = ic[h] - ic[g], tot = pc[b] - pc[a];
        const real = (x) => { for (const [u, v] of blockIsl) { if (x <= v - u) return u + x; x -= v - u; } return blockIsl.at(-1)[1]; };
        let q = 0;
        for (const w of blockWords) { w.start = real((q / tot) * sp); q += chars(w); w.end = real((q / tot) * sp - 0.001); }
        (b = a), (h = g);
      }
    }
  }
  report.push(`${t0.toFixed(2)}-${t1.toFixed(2)}  ${run.length} words  "${run.map((w) => w.text).join(" ").slice(0, 90)}"`);
  i = j;
}

const words = script.map((w) => ({ text: w.text, start: +w.start.toFixed(3), end: +w.end.toFixed(3), speaker_id: w.spk.toLowerCase() }));
fs.writeFileSync(path.join(pub, "timestamps.json"), JSON.stringify({ source: "whisper + script merge", words }, null, 1));
console.log(`${script.length} script words, ${matched} timed by Whisper (${Math.round((matched / A) * 100)}%), ${A - matched} filled:`);
for (const r of report.filter((r) => !/  [12] words/.test(r))) console.log("  " + r);
console.log(`(+ ${report.filter((r) => /  [12] words/.test(r)).length} small 1-2 word fixes)`);
console.log(`Wrote ${pub}/timestamps.json`);
