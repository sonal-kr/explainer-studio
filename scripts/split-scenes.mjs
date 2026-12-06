#!/usr/bin/env node
/**
 * Scene splitter.  Usage:  npm run split -- <video-slug> [--min 35] [--max 55] [--target 45]
 *
 * Reads   public/videos/<slug>/voiceover.(mp3|wav|m4a)
 *         public/videos/<slug>/timestamps.(json|srt|vtt)   ← ElevenLabs export (any of the formats below)
 *         public/videos/<slug>/script.txt                    ← optional: your script with [NARRATOR]/[VIEWER] labels
 * Writes  src/videos/<slug>/scenes.json   (frame ranges + words, used by the Remotion code)
 *         src/videos/<slug>/scenes.md     (human-readable table of the scenes)
 *
 * Supported timestamp formats (auto-detected):
 *   • ElevenLabs TTS / Text-to-Dialogue "with timestamps":  { alignment: { characters, character_start_times_seconds,
 *     character_end_times_seconds }, voice_segments?: [...] }   (also normalized_alignment, or the alignment object alone,
 *     or an ARRAY of these for several clips played back-to-back)
 *   • ElevenLabs Speech-to-Text / Forced Alignment JSON:  { words: [{ text, start, end, speaker_id? }] }
 *   • SRT or VTT subtitles (word times are estimated inside each subtitle line)
 *
 * Scenes are cut only BETWEEN sentences, in the middle of the pause, aiming for --target seconds and staying
 * inside --min..--max whenever the sentences allow it. Longer pauses are preferred as cut points.
 */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const args = process.argv.slice(2);
const slug = args.find((a) => !a.startsWith("--") && !/^\d/.test(a));
const opt = (name, def) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? Number(args[i + 1]) : def;
};
const MIN = opt("min", 35);
const MAX = opt("max", 55);
const TARGET = opt("target", 45);
const FPS = opt("fps", 60);
if (!slug) {
  console.error("Usage: npm run split -- <video-slug>");
  process.exit(1);
}

const pub = path.join("public", "videos", slug);
const out = path.join("src", "videos", slug);
const find = (base, exts) => exts.map((e) => path.join(pub, `${base}.${e}`)).find((p) => fs.existsSync(p));
const audioPath = find("voiceover", ["mp3", "wav", "m4a", "aac", "ogg"]);
const tsPath = find("timestamps", ["json", "srt", "vtt"]);
const scriptPath = find("script", ["txt", "md"]);
if (!tsPath) {
  console.error(`No timestamps file found. Put your ElevenLabs export at ${pub}/timestamps.json (or .srt / .vtt).`);
  process.exit(1);
}

// ── 1. Words from timestamps ────────────────────────────────────────────────
/** @typedef {{text:string,start:number,end:number,voice?:string}} W */

/** Character alignment -> words. Text inside [square brackets] (ElevenLabs v3 audio tags) is skipped. */
function wordsFromChars(chars, starts, ends, offset = 0, segments = []) {
  /** @type {W[]} */
  const words = [];
  let cur = null;
  let depth = 0;
  const voiceAt = (i) => segments.find((s) => i >= s.character_start_index && i < s.character_end_index)?.voice_id;
  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    if (ch === "[") depth++;
    if (depth > 0) {
      if (ch === "]") depth--;
      continue;
    }
    if (/\s/.test(ch)) {
      if (cur) words.push(cur), (cur = null);
      continue;
    }
    if (!cur) cur = { text: "", start: starts[i] + offset, end: ends[i] + offset, voice: voiceAt(i) };
    cur.text += ch;
    cur.end = ends[i] + offset;
  }
  if (cur) words.push(cur);
  return words.filter((w) => /[\p{L}\p{N}]/u.test(w.text));
}

function parseJson(raw) {
  const data = JSON.parse(raw);
  const items = Array.isArray(data) ? data : [data];
  /** @type {W[]} */
  let words = [];
  let offset = 0;
  for (const item of items) {
    const al = item.alignment ?? item.normalized_alignment ?? (item.characters && item.character_start_times_seconds ? item : null);
    if (al && Array.isArray(al.characters) && typeof al.characters[0] === "string") {
      const w = wordsFromChars(al.characters, al.character_start_times_seconds, al.character_end_times_seconds, offset, item.voice_segments ?? []);
      words.push(...w);
      if (items.length > 1) offset = (w.at(-1)?.end ?? offset) + 0.0;
      continue;
    }
    if (Array.isArray(item.words)) {
      words.push(
        ...item.words
          .filter((w) => !w.type || w.type === "word")
          .map((w) => ({ text: String(w.text ?? w.word).trim(), start: Number(w.start) + offset, end: Number(w.end) + offset, voice: w.speaker_id ?? w.speaker }))
          .filter((w) => w.text && !/^\[.*\]$/.test(w.text)),
      );
      if (items.length > 1) offset = words.at(-1)?.end ?? offset;
      continue;
    }
    if (Array.isArray(item.characters) && typeof item.characters[0] === "object") {
      const c = item.characters;
      words.push(...wordsFromChars(c.map((x) => x.text), c.map((x) => x.start), c.map((x) => x.end), offset));
      continue;
    }
    if (Array.isArray(item.segments)) {
      // Whisper-style
      for (const s of item.segments) for (const w of s.words ?? []) words.push({ text: w.word.trim(), start: w.start, end: w.end });
      continue;
    }
    throw new Error("Unrecognised JSON timestamp format. Expected ElevenLabs alignment, words[] or segments[].");
  }
  return words;
}

function parseSubs(raw) {
  const t = (s) => {
    const m = s.trim().replace(",", ".").split(":").map(Number);
    return m.length === 3 ? m[0] * 3600 + m[1] * 60 + m[2] : m[0] * 60 + m[1];
  };
  /** @type {W[]} */
  const words = [];
  const blocks = raw.replace(/\r/g, "").split(/\n\n+/);
  for (const b of blocks) {
    const lines = b.split("\n");
    const ti = lines.findIndex((l) => l.includes("-->"));
    if (ti < 0) continue;
    const [a, z] = lines[ti].split("-->").map((x) => t(x.split(" ").filter(Boolean)[0]));
    const text = lines.slice(ti + 1).join(" ").replace(/<[^>]+>/g, "").replace(/\[[^\]]*\]/g, "").trim();
    const toks = text.split(/\s+/).filter(Boolean);
    const total = toks.reduce((s, w) => s + w.length + 1, 0);
    let acc = 0;
    for (const w of toks) {
      const s = a + ((z - a) * acc) / total;
      acc += w.length + 1;
      words.push({ text: w, start: s, end: a + ((z - a) * acc) / total });
    }
  }
  return words;
}

const raw = fs.readFileSync(tsPath, "utf8");
let words = tsPath.endsWith(".json") ? parseJson(raw) : parseSubs(raw);
if (!words.length) throw new Error("No words found in the timestamps file.");
words.sort((a, b) => a.start - b.start);

// ── 2. Speakers ─────────────────────────────────────────────────────────────
const norm = (s) => s.toLowerCase().replace(/[’']/g, "").replace(/[^\p{L}\p{N}]+/gu, "");
let speakerSource = "none (all NARRATOR)";
if (scriptPath) {
  // Parse script: lines like "[NARRATOR] text", "NARRATOR: text", or a label on its own line.
  const tokens = [];
  let spk = "NARRATOR";
  for (let line of fs.readFileSync(scriptPath, "utf8").replace(/\r/g, "").split("\n")) {
    const m = line.match(/^\s*\[?\s*(NARRATOR|VIEWER|YOU)\s*\]?\s*:?\s*/i);
    if (m) {
      spk = m[1].toUpperCase() === "NARRATOR" ? "NARRATOR" : "VIEWER";
      line = line.slice(m[0].length);
    }
    line = line.replace(/\[[^\]]*\]/g, " ").replace(/<[^>]+>/g, " ");
    for (const w of line.split(/\s+/)) if (norm(w)) tokens.push({ n: norm(w), spk });
  }
  // Greedy alignment with look-ahead (tolerates small differences between script and audio).
  let j = 0;
  let hits = 0;
  for (const w of words) {
    const n = norm(w.text);
    let k = -1;
    for (let d = 0; d < 8 && j + d < tokens.length; d++) if (tokens[j + d].n === n) { k = j + d; break; }
    if (k >= 0) { w.speaker = tokens[k].spk; j = k + 1; hits++; }
    else w.speaker = tokens[Math.min(j, tokens.length - 1)]?.spk ?? "NARRATOR";
  }
  speakerSource = `script.txt (${Math.round((hits / words.length) * 100)}% of words matched)`;
} else if (words.some((w) => w.voice)) {
  const time = {};
  for (const w of words) if (w.voice) time[w.voice] = (time[w.voice] ?? 0) + (w.end - w.start);
  const narrator = Object.entries(time).sort((a, b) => b[1] - a[1])[0][0];
  for (const w of words) w.speaker = !w.voice || w.voice === narrator ? "NARRATOR" : "VIEWER";
  speakerSource = "voice ids in the timestamps (the voice that talks most = NARRATOR)";
} else for (const w of words) w.speaker = "NARRATOR";

// ── 3. Sentences ────────────────────────────────────────────────────────────
const sentences = [];
let cur = [];
for (let i = 0; i < words.length; i++) {
  const w = words[i];
  cur.push(w);
  const next = words[i + 1];
  const endPunct = /[.!?…]["”’)\]]*$/.test(w.text) && !/(\.\.\.|…)["”’)\]]*$/.test(w.text); // "..." is a pause, not a sentence end
  const speakerChange = next && next.speaker !== w.speaker;
  const bigPause = next && next.start - w.end > 0.9;
  if (!next || endPunct || speakerChange || bigPause) {
    sentences.push({ words: cur, start: cur[0].start, end: cur.at(-1).end, speaker: w.speaker });
    cur = [];
  }
}

// ── 4. Audio length ─────────────────────────────────────────────────────────
let duration = words.at(-1).end + 0.6;
if (audioPath) {
  try {
    const d = execFileSync(process.platform === "win32" ? "npx.cmd" : "npx", ["remotion", "ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", audioPath], {
      encoding: "utf8",
      shell: process.platform === "win32",
    });
    const n = parseFloat(d.trim().split(/\s+/).pop());
    if (n > 0) duration = n;
  } catch {
    console.warn("! Could not read the audio length with ffprobe; using the last word time + 0.6 s.");
  }
} else console.warn(`! No voiceover audio in ${pub}/ yet (voiceover.mp3). Scenes are made from the timestamps only.`);

// ── 5. Best cut points (dynamic programming over sentence boundaries) ───────
const n = sentences.length;
const cutTime = (k) => (k === 0 ? 0 : k === n ? duration : (sentences[k - 1].end + sentences[k].start) / 2); // cut before sentence k
const gapAt = (k) => (k === 0 || k === n ? 1 : sentences[k].start - sentences[k - 1].end);
const cost = (a, b) => {
  const d = cutTime(b) - cutTime(a);
  let c = ((d - TARGET) / 8) ** 2;
  if (d < MIN) c += 60 + (MIN - d) * 8;
  if (d > MAX) c += 60 + (d - MAX) * 8;
  c -= Math.min(gapAt(b), 1.5) * 3; // prefer real pauses
  if (b < n && sentences[b].speaker === "VIEWER" && sentences[b - 1].speaker === "VIEWER") c += 20; // don't split a viewer exchange
  return c;
};
const best = new Array(n + 1).fill(Infinity);
const prev = new Array(n + 1).fill(-1);
best[0] = 0;
for (let b = 1; b <= n; b++) {
  for (let a = b - 1; a >= 0; a--) {
    const d = cutTime(b) - cutTime(a);
    if (d > MAX * 2.2 && a < b - 1) break;
    const c = best[a] + cost(a, b);
    if (c < best[b]) (best[b] = c), (prev[b] = a);
  }
}
const cuts = [];
for (let b = n; b > 0; b = prev[b]) cuts.unshift(b);
cuts.unshift(0);

// ── 6. Build scenes.json ────────────────────────────────────────────────────
const totalFrames = Math.ceil(duration * FPS);
const f = (s) => Math.round(s * FPS);
const scenes = [];
for (let i = 0; i < cuts.length - 1; i++) {
  const a = cuts[i];
  const b = cuts[i + 1];
  const startFrame = i === 0 ? 0 : f(cutTime(a));
  const endFrame = b === n ? totalFrames : f(cutTime(b));
  const ss = sentences.slice(a, b);
  const lines = [];
  for (const s of ss) {
    const text = s.words.map((w) => w.text).join(" ");
    const last = lines.at(-1);
    if (last && last.speaker === s.speaker) {
      last.text += " " + text;
      last.e = f(s.end) - startFrame;
    } else lines.push({ speaker: s.speaker, text, f: f(s.start) - startFrame, e: f(s.end) - startFrame });
  }
  const name = `S${String(i + 1).padStart(2, "0")}`;
  scenes.push({
    id: i + 1,
    name,
    startFrame,
    endFrame,
    durationInFrames: endFrame - startFrame,
    startSec: +(startFrame / FPS).toFixed(3),
    endSec: +(endFrame / FPS).toFixed(3),
    text: lines.map((l) => (l.speaker === "VIEWER" ? `[VIEWER] ${l.text}` : l.text)).join(" "),
    lines,
    words: ss.flatMap((s) => s.words).map((w) => ({ w: w.text, f: f(w.start) - startFrame, e: f(w.end) - startFrame })),
  });
}

fs.mkdirSync(path.join(out, "plans"), { recursive: true });
const audioRel = audioPath ? path.relative("public", audioPath).split(path.sep).join("/") : "";
const data = { video: slug, fps: FPS, audio: audioRel, totalFrames, durationSec: +duration.toFixed(3), scenes };
fs.writeFileSync(path.join(out, "scenes.json"), JSON.stringify(data, null, 1));

const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
const md = [
  `# ${slug} — scenes`,
  ``,
  `Audio ${mmss(duration)} · ${scenes.length} scenes · ${FPS} fps · speakers from ${speakerSource}`,
  ``,
  `| Scene | Time | Length | Viewer lines | Starts with |`,
  `|---|---|---|---|---|`,
  ...scenes.map((s) => `| ${s.name} | ${mmss(s.startSec)}–${mmss(s.endSec)} | ${(s.durationInFrames / FPS).toFixed(1)} s | ${s.lines.filter((l) => l.speaker === "VIEWER").length} | ${s.text.slice(0, 70).replace(/\|/g, "/")}… |`),
  ``,
];
fs.writeFileSync(path.join(out, "scenes.md"), md.join("\n"));
execFileSync(process.execPath, [path.join("scripts", "sync.mjs")], { stdio: "inherit" });

console.log(`\n${slug}: ${mmss(duration)} of audio -> ${scenes.length} scenes (target ${TARGET}s, range ${MIN}-${MAX}s)`);
console.log(`Speakers: ${speakerSource}`);
for (const s of scenes) console.log(`  ${s.name}  ${mmss(s.startSec)}-${mmss(s.endSec)}  ${(s.durationInFrames / FPS).toFixed(1).padStart(5)} s   "${s.text.slice(0, 60)}…"`);
const bad = scenes.filter((s) => s.durationInFrames / FPS < MIN - 0.01 || s.durationInFrames / FPS > MAX + 0.01);
if (bad.length) console.log(`\nNote: ${bad.map((s) => s.name).join(", ")} fall outside ${MIN}-${MAX}s because the sentences there don't allow a cleaner cut.`);
console.log(`\nWrote ${out}/scenes.json and scenes.md`);
