#!/usr/bin/env node
/**
 * Builds the background-music bed of a video from src/videos/<slug>/sound.json:
 *   - lays the track out on the video timeline (segments, with equal-power crossfades for loops)
 *   - evens out the track's loud/quiet parts so it sits at one steady level
 *   - ducks it a little more while anyone is speaking (word times from scenes.json)
 *   - fades in/out and writes public/<music.out> (MP3), exactly as long as the video
 * Audio only, light on the PC (no video render).  Usage: npm run music -- <slug>
 */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const slug = process.argv[2];
if (!slug) throw new Error("usage: npm run music -- <slug>");
const dir = path.join("src", "videos", slug);
const cfg = JSON.parse(fs.readFileSync(path.join(dir, "sound.json"), "utf8")).music;
const data = JSON.parse(fs.readFileSync(path.join(dir, "scenes.json"), "utf8"));
const FF = path.join("node_modules", "@remotion", "compositor-win32-x64-msvc", "ffmpeg.exe");
const SR = 48000;
const tmp = path.join("out", "music");
fs.mkdirSync(tmp, { recursive: true });

// 1. decode the track to 48 kHz stereo 16-bit
const srcWav = path.join(tmp, "track.wav");
execFileSync(FF, ["-v", "error", "-y", "-i", cfg.track, "-vn", "-ac", "2", "-ar", String(SR), "-c:a", "pcm_s16le", srcWav]);
const buf = fs.readFileSync(srcWav);
let o = 12, pcm;
while (o < buf.length) {
  const id = buf.toString("ascii", o, o + 4), sz = buf.readUInt32LE(o + 4);
  if (id === "data") { pcm = new Int16Array(buf.buffer, buf.byteOffset + o + 8, Math.floor(Math.min(sz, buf.length - o - 8) / 2)); break; }
  o += 8 + sz + (sz & 1);
}
const trackN = pcm.length / 2;
const dur = data.totalFrames / data.fps;
const N = Math.round(dur * SR);

// 2. timeline: video time -> track sample (+ crossfade weights)
const segs = cfg.segments.map((s, i) => ({ ...s, end: i + 1 < cfg.segments.length ? cfg.segments[i + 1].at + (cfg.segments[i + 1].xfade ?? 0) : Infinity }));
const sampleAt = (seg, i, ch) => {
  const p = Math.round((i / SR - seg.at + seg.from) * SR);
  return p >= 0 && p < trackN ? pcm[p * 2 + ch] / 32768 : 0;
};
const raw = (i, ch) => {
  const t = i / SR;
  let v = 0;
  for (const s of segs) {
    if (t < s.at || t >= s.end) continue;
    let w = 1;
    const x = s.xfade ?? 0;
    if (x > 0 && t < s.at + x) w = Math.sin(((t - s.at) / x) * Math.PI / 2); // fade this one in
    const nx = segs[segs.indexOf(s) + 1];
    if (nx && nx.xfade && t >= nx.at) w *= Math.cos(((t - nx.at) / nx.xfade) * Math.PI / 2); // fade it out under the next
    v += w * sampleAt(s, i, ch);
  }
  return v;
};

// 3. control curves at 100 Hz
const CR = 100, M = Math.ceil(dur * CR) + 1, hop = SR / CR;
const pow = new Float64Array(M);
for (let k = 0; k < M; k++) {
  let acc = 0, c = 0;
  for (let i = k * hop; i < Math.min(N, (k + 1) * hop); i += 4) { const a = raw(i, 0), b = raw(i, 1); acc += a * a + b * b; c += 2; }
  pow[k] = c ? acc / c : 0;
}
// slow level: 6 s moving average of power
const win = 6 * CR, lvl = new Float64Array(M);
let run = 0;
for (let k = 0; k < M + win / 2; k++) {
  if (k < M) run += pow[k];
  if (k - win >= 0) run -= pow[k - win];
  const c = k - win / 2;
  if (c >= 0 && c < M) lvl[c] = run / Math.min(win, k + 1);
}
// speech mask from the word timings (absolute seconds), small gaps bridged
const speech = new Uint8Array(M);
const spans = [];
for (const s of data.scenes) for (const w of s.words) spans.push([(s.startFrame + w.f) / data.fps - 0.1, (s.startFrame + w.e) / data.fps + 0.05]);
spans.sort((a, b) => a[0] - b[0]);
for (let j = 0; j < spans.length; j++) {
  const [a] = spans[j];
  let b = spans[j][1];
  if (j + 1 < spans.length && spans[j + 1][0] - b < 0.45) b = spans[j + 1][0];
  for (let k = Math.max(0, Math.floor(a * CR)); k < Math.min(M, Math.ceil(b * CR)); k++) speech[k] = 1;
}
const gainDb = new Float64Array(M);
let duck = 0;
const att = 1 - Math.exp(-1 / (0.15 * CR)), rel = 1 - Math.exp(-1 / (0.6 * CR));
for (let k = 0; k < M; k++) {
  const target = speech[k] ? cfg.speechDb - cfg.gapDb : 0;
  duck += (target - duck) * (target < duck ? att : rel);
  const lvlDb = 10 * Math.log10(lvl[k] + 1e-12);
  const norm = Math.max(-cfg.maxCutDb, Math.min(cfg.maxBoostDb, cfg.gapDb - lvlDb));
  const t = k / CR;
  const fade = Math.min(1, t / cfg.fadeIn, Math.max(0, (dur - t) / cfg.fadeOut));
  gainDb[k] = norm + duck + (fade > 0 ? 20 * Math.log10(fade) : -120);
}

// 4. render
const out = Buffer.alloc(44 + N * 4);
out.write("RIFF", 0); out.writeUInt32LE(36 + N * 4, 4); out.write("WAVEfmt ", 8);
out.writeUInt32LE(16, 16); out.writeUInt16LE(1, 20); out.writeUInt16LE(2, 22); out.writeUInt32LE(SR, 24);
out.writeUInt32LE(SR * 4, 28); out.writeUInt16LE(4, 32); out.writeUInt16LE(16, 34); out.write("data", 36); out.writeUInt32LE(N * 4, 40);
let peak = 0;
for (let i = 0; i < N; i++) {
  const kf = i / hop, k = Math.min(M - 2, Math.floor(kf)), fr = kf - k;
  const g = Math.pow(10, (gainDb[k] * (1 - fr) + gainDb[k + 1] * fr) / 20);
  for (let ch = 0; ch < 2; ch++) {
    const v = Math.max(-1, Math.min(1, raw(i, ch) * g));
    peak = Math.max(peak, Math.abs(v));
    out.writeInt16LE(Math.round(v * 32767), 44 + (i * 2 + ch) * 2);
  }
}
const bedWav = path.join(tmp, `${slug}-bed.wav`);
fs.writeFileSync(bedWav, out);
const dest = path.join("public", cfg.out);
fs.mkdirSync(path.dirname(dest), { recursive: true });
execFileSync(FF, ["-v", "error", "-y", "-i", bedWav, "-c:a", "libmp3lame", "-b:a", "192k", dest]);
console.log(`${dest}: ${dur.toFixed(2)} s, peak ${(20 * Math.log10(peak)).toFixed(1)} dBFS`);
