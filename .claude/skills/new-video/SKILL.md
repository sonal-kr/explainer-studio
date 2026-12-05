---
name: new-video
description: Start a new video from Sonal's ElevenLabs voiceover - create the folders, place the files, split the audio into 35-55 s scenes and write the video brief. Use when Sonal says "new video", "I have a new voiceover" or gives a script/voiceover.
---

# New video

1. Pick a short slug from the title (lowercase, dashes): e.g. `jupiter-metal-ocean`. Run
   `npm run new-video -- <slug>`.
2. Ask Sonal to copy these into `public/videos/<slug>/` (give the full Windows path, e.g.
   `C:\Users\<name>\explainer-studio\public\videos\<slug>\`), or copy them yourself if Sonal gives file paths:
   - `voiceover.mp3` — the complete voiceover, Narrator and Viewer in ONE file, exactly as it will be published.
   - `timestamps.json` (or `.srt` / `.vtt`) — the ElevenLabs timestamps for that same audio. Accepted:
     Text-to-Dialogue / TTS "with timestamps" JSON (character alignment, optional voice_segments),
     Speech-to-Text or Forced-Alignment JSON (`words[]`), or SRT/VTT subtitles.
     If Sonal has no timestamp file: upload the final mp3 to ElevenLabs **Speech to Text**, then export **JSON**
     (word timestamps) or **SRT**.
   - `script.txt` — the script with `[NARRATOR]` / `[VIEWER]` labels (ElevenLabs tags like `[whispers]` are fine).
     This tells the splitter who speaks when.
3. Run `npm run split -- <slug>`. Read the printed table. Check:
   - Speakers line says the script matched well (> 85 %). If low, the script and audio differ; ask Sonal for the
     final script.
   - All scenes 35–55 s. If a scene is out of range the splitter says why. You may re-run with
     `--min 30 --max 60` or `--target 40`.
4. Fill `src/videos/<slug>/brief.md`: title, topic, 2–3 main moods, recurring motifs (e.g. "the ocean of metallic
   hydrogen is always a glowing sky-blue liquid"), viewer suit + skin tone, any facts that need special visuals.
5. Commit and push (`git add -A`, `git commit -m "New video: <slug>"`, `git push`). The audio must be on GitHub
   for cloud renders.
6. Tell Sonal: number of scenes, their lengths, and that the next step is the storyboard (`plan-scenes` skill) — best
   done in this same session since the whole script is already loaded.
