#!/usr/bin/env node
/**
 * Start a new video:  npm run new-video -- black-holes
 * Creates public/videos/<slug>/ (put voiceover.mp3, timestamps.json, script.txt there)
 * and src/videos/<slug>/ (scenes.json, plans/, scenes/ appear here).
 */
import fs from "node:fs";
import path from "node:path";

const slug = (process.argv[2] || "").toLowerCase();
if (!/^[a-z0-9][a-z0-9-]{1,40}$/.test(slug)) {
  console.error("Usage: npm run new-video -- <slug>   (lowercase letters, numbers and dashes, e.g. black-holes)");
  process.exit(1);
}
const pub = path.join("public", "videos", slug);
const src = path.join("src", "videos", slug);
fs.mkdirSync(pub, { recursive: true });
fs.mkdirSync(path.join(src, "plans"), { recursive: true });
fs.mkdirSync(path.join(src, "scenes"), { recursive: true });
const brief = path.join(src, "brief.md");
if (!fs.existsSync(brief)) {
  fs.writeFileSync(
    brief,
    `# ${slug}\n\nTitle: \nTopic: space | tech | medicine\nMain moods: \nRecurring visual motifs for this video (objects, colours, metaphors): \nViewer suit: hoodie | space | lab\nNotes: \n`,
  );
}
console.log(`Created ${pub}/ and ${src}/
Next:
  1. Copy your ElevenLabs files into ${pub}/ as:
       voiceover.mp3      (the full voiceover, both voices, one file)
       timestamps.json    (or timestamps.srt / timestamps.vtt)
       script.txt         (your script with [NARRATOR] / [VIEWER] labels)
  2. npm run split -- ${slug}`);
