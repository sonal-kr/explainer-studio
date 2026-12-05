---
name: sound-design
description: Audio rules for this channel. The ElevenLabs voiceover is the only audio unless Sonal asks for music or sound effects.
---

# Sound

- The soundtrack is Sonal's ElevenLabs voiceover (`public/videos/<slug>/voiceover.mp3`), wired automatically:
  each scene composition plays its slice, `<slug>-FULL` plays the whole file. Never re-time or cut the voice.
- **No music bed or sound effects by default.** Sonal may add music and SFX in an editor (Premiere) later.
  If Sonal asks for them inside Remotion, use `Html5Audio` from `remotion` with files in `public/sfx/` or
  `public/music/` (royalty-free / CC0 only, note the source in `brief.md`), music at about -24 dB under the voice
  (`volume={0.12}`), and fade it in/out with `volume={(f) => ...}`.
- After a FULL render, if Sonal reports loudness problems: the voice should be around -14 LUFS for YouTube; that is
  fixed in ElevenLabs/Premiere, not in the animation.
