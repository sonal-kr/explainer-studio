---
name: sound-design
description: Audio rules for this channel - voiceover, background music bed and sound effects (how they are wired, levels, licences). Read before adding or changing any sound.
---

# Sound

- The voice is Sonal's ElevenLabs voiceover (`public/videos/<slug>/voiceover.mp3`), wired automatically:
  each scene composition plays its slice, `<slug>-FULL` plays the whole file. Never re-time or cut the voice.
- Music and SFX are **per video and opt-in**: `src/videos/<slug>/sound.json` (`"sfx": true` + a `music` block),
  registered by `npm run sync`. Without that file a video has voice only. Sound never changes the picture.
- Only CC0 / public-domain audio. Note every source in `public/sfx/LICENSE.md` or `public/music/LICENSE.md`
  and in the video's `brief.md`. (FreePD closed in 2025; Free Music Archive with the CC0 licence works.)

## Music bed
- `npm run music -- <slug>` builds `public/music/<slug>-bed.mp3` from the source track in `assets/music/`
  (audio only, safe on this PC): lays the track on the timeline (`segments`, with crossfades for loops), evens out
  its loud/quiet parts to `gapDb`, ducks to `speechDb` while anyone speaks (word times from scenes.json), fades in/out.
- Levels: voice ≈ -16.6 dBFS RMS; bed ≈ -37 dBFS in pauses, -40.5 under speech (≈ 24 dB below the voice).
- Re-run it whenever scenes.json timing changes. The kit plays the bed in FULL and each scene's slice.

## Sound effects (`src/kit/sound.tsx`, files in `public/sfx/`, see `library.json`)
- Automatic when sfx is on: `Label`/`Tag` pop · `BigNumber` pop + ticks while counting · `BigWord` soft impact ·
  `IrisWipe`/`WhipSlide` whoosh peaking mid-transition · `DiveZoom` rising swell landing on the dive ·
  non-cut scene entrance whoosh. Same sound on the same frame plays once (`dedupe`).
- Hand-placed: `<Sfx at={frame} name="impact-soft" peak />` (scene-relative frame, from a cue or the same
  constant the animation uses — never a guessed number). Clocks: `<Ticks ticks={TICKS} />` with the same array as
  `tickAngle`. Put it inside the shot component so it only sounds while that shot is on screen.
- Medium density: transitions, labels, numbers + a few real-world hits (clock ticks, ball catch/hit, stumps, stamps).
- Sound tags are hidden `<audio>`: check visuals didn't change by comparing stills before/after (byte-identical).
- Loudness for YouTube: voice around -14 LUFS is fixed in ElevenLabs/Premiere, not here.
