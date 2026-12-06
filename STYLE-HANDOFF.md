# Style hand-off: art, colour, saturation and motion (approved by Sonal, Dec 2026)

Read this whole file before making any scene. It points to the code and skills that produced the approved look.
Everything listed is already committed on `main` in this repo (commits 802c936 → 66cbdbb).

## 1. Approved references (look at these first)

| What | File | Composition |
|---|---|---|
| Iso green city | `art/ref-1.jpg` | `Kit-Ref1` |
| Iso village | `art/ref-2.jpg` | `Kit-Ref2` |
| Rainy purple street | `art/ref-3.jpg` | `Kit-Ref3` |
| Sunny street | `art/ref-4.jpg` / `art/style-match.jpg` | `Kit-Ref4` / `Kit-StyleMatch` |
| Armchair + IV (studio vignette) | `art/ref-5.jpg` | `Kit-Ref5` |
| 20 s animation with the approved motion | `out/cloud/showreel-r3-4k.mp4` (local) | `Kit-Showreel` |

Sonal's verdict: the images "look awesome"; this conversation's animation is the one to follow.

## 2. Read these skills (they hold all the rules)

1. `.claude/skills/cinematic-style/SKILL.md`: palette, shading, people, composition, and **§9 image recipes**
   (iso overview / side-view street / mood street / studio vignette) with the reusable parts.
2. `.claude/skills/motion-direction/SKILL.md`: house motion v2 (Sonal's kinetic spec) and the **transition timing
   lessons verified over 3 cloud renders**.
3. `.claude/skills/coldframe/SKILL.md`: cloud render, plus **"Review a cloud render"** (download the MP4, pull
   frames, fix, re-render).

## 3. Colour and saturation (code: `src/kit/theme.ts`)

- Use only `NB` tokens (or `mix()` of two). They were pushed to high saturation in Dec 2026:
  grass `#6FDC2E`, leaf `#0DB548`, mint `#86FCC4`, cyan `#1FF0E6`, blue `#1E7BFF`, violet `#6A1FF0`,
  orange `#FF7A0A`, lilac `#C29BFF`, periwinkle `#A7A4FF` (sidewalks), plum `#820A78`, teal `#006A6A`,
  skinPeach `#FF7F72`.
- **Shadows are hue-shifted:** `shadeOf(tone)` pushes the deep tone toward plum. Never use a grey or plain-dark
  shadow, never black, no outlines.
- Every object gets a base colour, one flat `shadeOf` shadow plane, and one light plane or highlight streak.
- Contrast comes from hue (violet against yellow, magenta against lime), not from darkness. In a mood scene
  (e.g. rain), the whole frame is one hue and only the hero is warm.
- Glows: `LightBlob` or a `radialGradient` (`LightBlobSvg`), never stacked alpha circles.

## 4. Characters (code: `src/kit/characters/Person.tsx`, v4)

`<Person>` is used for everyone. It has long tapered limbs, chunky boots, mitten hands, cream eye-whites with
plum pupils, and bulky clothes.
- Poses: idle, walk, strap (backpack strap), wave, point, shrug, shocked, think, armOut, phone, read.
- Options:
  - `seated` (sitting), `book`, `umbrella`, `backpack`, `beanie`, `glasses`
  - `pupil` + `eyeSquash` (eye darts)
  - `hairSwing` (follow-through)
  - `stride` + `lean` (walking)
  - `dim` / `dimTo` (background people)
  - `in` (pop entrance)
- Our own designs only. Never copy another channel's characters or frames.

## 5. Motion (code: `src/kit/motion.ts`, `src/kit/transitions.tsx`)

- Springs (`SPRINGS`):
  - `pop` (12/180/0.7): about 6 % overshoot, for things appearing
  - `slide` (20/130/0.9): no bounce, for travel and camera
  - `snap` (26/320/0.5): for eye darts and switches
  - Never use linear easing.
- Helpers:
  - `popIn` (scale entrance + 5-frame fade)
  - `glide` (slide with a 5–10 % anticipation pull)
  - `squashStretch`, `lagged` (2–3 frame follow-through)
  - `cascade(i, start, 4)`: a stagger of 3–5 frames, never the same frame
  - `microLife` (float ±6 px, tilt ±1.8°) and `orbitDrift`
- Transitions (never crossfades): `IrisWipe` (thin colour ring), `WhipSlide`, `DiveZoom` (match-cut into a round
  shape). Use at least 2 different kinds per scene.
- Verified timing rules:
  - Start each incoming shot's `<Sequence>` **30 frames before** its transition, so it arrives built.
  - Characters and labels enter **≥ 6 frames after** the transition lands.
  - After any walk, and for any sitting character, add a **secondary action within 1–2 s** (glance, eye dart,
    smile, wave).
  - Every shot slowly pushes in (zoom about 1 → 1.07, eased). Shots last 2.5–5 s.
- Scene entrance `enter="fade"` in `src/kit/video.tsx` is now a violet colour iris, not an opacity fade.

## 6. Code to copy from

| File | Use it for |
|---|---|
| `src/showcase/RefMatch.tsx` | iso helpers (`isoProj`, `IsoBox`, `Tower`, `Terrace`, `Hut`, `Palisade`, `Villager`, `Bush`, `FanPlant`), `PopG` + `useAt(intro)` cascade pattern, rain/studio scenes |
| `src/showcase/StyleMatch.tsx` | street parts: `Tree`, `Hedge`, `Fence`, `Mansion`, `FarCity`, `Lamp` |
| `src/showcase/MotionDemo.tsx` | `Street` shot: anticipation walk, ponytail lag, eye darts, `DiveZoom` into a pupil |
| `src/showcase/Showreel.tsx` | how to chain shots: `Sequence` pre-roll, `Push` camera, floating `Tag` labels, nested transitions |

## 7. How to work (the loop that made it good)

1. Build the scene, run `npm run check`, look at a few `npm run stills -- <id> --scale 0.3` frames.
2. Commit, push, render in the cloud (`gh workflow run coldframe.yml -f composition=<id> -f chunks=20 -f quality=1080p`).
3. Download only the MP4, pull frames at every transition and character entrance (coldframe skill).
4. Write each problem and its fix into the skills, fix the code, and render again. Make the last render 4K.
5. Never render video on Sonal's PC.
