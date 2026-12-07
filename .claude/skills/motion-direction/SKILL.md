---
name: motion-direction
description: How things move in this channel's videos (house motion v2 - Sonal's kinetic spec: pop/slide/snap springs, anticipation, squash-stretch, follow-through, cascades, micro-life, geometric transitions, timing to the voice). Read before animating a scene.
---

# Motion direction — house motion v2 (Sonal's kinetic spec, Dec 2026)

Tactile, physics-driven 2D vector motion everywhere. **Never `Easing.linear`** for UI, characters or camera.
Live reference: composition `Kit-MotionDemo` (`src/showcase/MotionDemo.tsx`) uses every rule below.

## 1. The three signature springs (`SPRINGS` in theme.ts, 60 fps)

| Name | Config | Use |
|---|---|---|
| `pop` (inflate) | damping 12, stiffness 180, mass 0.7 | scale 0 -> ~1.06 (6 % overshoot) -> 1. Icons, nodes, labels, characters appearing |
| `slide` (glide) | damping 20, stiffness 130, mass 0.9 | fast start, soft zero-bounce landing. Camera pans, panels, character travel |
| `snap` (mechanical) | damping 26, stiffness 320, mass 0.5 | ultra fast, zero wobble. Switches, dials, toggles, eye darts |

Older presets (`snappy`, `soft`, `wobble`, `heavy`) stay for special cases only (exits, planets, comic jelly).

Helpers (`src/kit/motion.ts`): `popIn(frame, fps, at)` / `popInStyle(...)` (scale + 5-frame fade-in),
`glide(frame, fps, at, from, to, pull)` (slide spring with anticipation), `velocity(fn, frame)`,
`squashStretch(speed, peakSpeed)`, `lagged(fn, frame, 3)`, `cascade(i, start, gap)`, `microLife(frame, offset)`,
`microLifeStyle(...)`, `orbitDrift(frame)`, `fadeIn5(frame, at)`.

## 2. Anticipation, squash & stretch, follow-through

- **Anticipation:** before anything exits or launches, pull it back 5–10 % of the move over 4–5 frames.
  `glide(...)` does this for you (`pull = 0.08` default).
- **Squash & stretch:** at peak speed (eye darts, projectiles, whips) stretch along the travel axis to
  `(1.25, 0.85)` for 2–3 frames, back to `(1, 1)` on landing: `squashStretch(velocity(fn, frame), peak)`.
  `<Person eyeSquash={[along, across]} pupil={[x, y]}>` for eye darts (drive `pupil` with `snap`).
- **Follow-through:** secondary details (hair, limbs, orbiting icons) lag the body by 2–3 frames:
  `lagged(fn, frame, 3)`. `<Person hairSwing={...}>` takes the lagged body velocity for the ponytail.

## 3. Staggered cascade — no simultaneous pops

Never start a group on the same frame. Stagger entrances, particles and grid items **3–5 frames** apart:
`cascade(i, start, 4)`. Vary size/seed so groups feel natural.

## 4. Continuous micro-life — no frame is ever frozen

Every resting object moves:
- vertical float `Math.sin((frame + offset) / 28) * 6` px and gentle tilt `Math.sin((frame + offset) / 40) * 1.8`°
  -> `microLife(frame, offset)`; give each object its own offset.
- background rings, stars, motes: slow orbital drift `(frame * 0.08) % 360` -> `orbitDrift(frame)`.
- characters breathe and blink (built in), trees sway, clouds drift, `<Camera>` handheld drift stays on.

## 5. Geometric transitions — zero plain crossfades (`src/kit/transitions.tsx`, 16–20 frames)

| Component | What it does |
|---|---|
| `<IrisWipe at a b color x y>` | a solid colour circle expands from a focal point (scale 0 -> 35) and reveals the next shot |
| `<DiveZoom at a b x y maxScale>` | match-cut dive: zoom into a round element (pupil, lens, clock) until it fills the screen; `b`'s background = that element's colour |
| `<WhipSlide at a b>` | outgoing shot slides 0 -> -1920 on `slide`, incoming glides 1920 -> 0 right behind it |

Use ≥ 2 different ones per scene. Scene entrances (`S07.enter`): `"iris"`, `"slide"`, `"zoom"`, `"fade"` (now a
violet colour iris, not an opacity fade), `"cut"`. Element exits: shrink with `snap`, slide off with `glide`, or
transform into the next thing. Never just fade.

### Transition timing — learned from 3 cloud render rounds of `Kit-Showreel` (Dec 2026; values verified in round 3)

- **Pre-roll the incoming shot ~30 frames** so its main subject is already built when revealed: start its
  `<Sequence>` 30 frames before the transition (round 1 used 12 for iris / 24 for whip: an iris still revealed an
  empty village). Only secondary details may still be cascading at the reveal.
- **Iris band stays thin** (`IrisWipe` leads with a 70 → 30 px colour ring and the new shot right inside it). A thick
  band reads as a solid blob swallowing the subject.
- **Characters and labels enter only after the landing** (≥ 6 frames after the transition ends). A character
  popping in mid-whip reads as a tiny shrinking blip.
- Chain transitions as nested components (`a` = outgoing shot, `b` = the next transition) and keep shots
  2.5–5 s; vary the type each cut (iris → whip → iris …).

### Characters never freeze

- After a travel/walk ends — and in any shot where a character just sits — give a **secondary action within
  ~1–2 s**: an eye dart (`pupil` on `snap`), a glance at another subject with an expression change, a wave,
  a head tilt, a page turn. A character standing still for 2+ s looks dead even with breathing.

## 6. Clean flat vector rendering

- No black outlines or strokes on characters/shapes; separate layers with colour contrast, soft gradients and
  soft plum ground shadows.
- Every `scale(0 -> 1)` entrance gets a 0–5 frame opacity fade-in (`popIn`, `<Person in>`, `<Label in>` do it).

## Timing to the voice

- Every important visual change is tied to a cue word: `const f = useCue("billion")`.
- Start the motion **4–8 frames before** the word (`f - 6`) so it lands on the word; big camera moves start 20–40
  frames before and settle on the word.
- Rhythm: a new visual idea every **3–6 seconds**. Never > 8 s static.
- Pauses in the voice are breathing room: let micro-life and the camera drift carry them.

## Camera

- `<Camera keys={[{ f, x, y, zoom }...]}>` with `<Layer depth>` children. Moves ease in/out automatically.
- Typical moves: slow push-in on a reveal (zoom 1 -> 1.1 over 3–5 s), whip to a new subject, dive into an object.
- Before a big zoom, make sure nothing being zoomed into uses `<Glow>` or a CSS filter: use `<Halo>` / gradients.
  Filters are drawn at full 4K size each frame; a filtered object at zoom 3+ can make one cloud chunk take hours.
- Parallax: background depth 0.1–0.3, subject 1, foreground 1.3–1.6.

## Emphasis (pick ONE per beat)

Scale pulse on `pop`, colour flash, `<Burst>`, camera punch-in (zoom +0.08 in 10 frames). Never several at once.

## Lessons from blind-40-minutes S01 (cloud render, Dec 2026)

- `<BigNumber>` counting up a small number (e.g. 0 → 3) shows wrong in-between values ("2") on screen. For small
  counts set `from` = `to` (it just pops); count up only for big numbers (40, 150,000) where the roll reads as growth.
- Match-cut dive into the girl's pupil works with `eyeAt()` (in `src/videos/blind-40-minutes/parts.tsx`): the next
  shot's background must be `NB.plum.deep` (her pupil colour).

## Lessons from blind-40-minutes S03 (cloud render, Dec 2026)

- A number shot must not open on an empty frame waiting for the cue word: the iris landed on a bare mint studio for
  ~1 s before "150,000" popped. Pop the `<BigNumber>` ~8 frames after the transition lands and let the count roll
  until the number's last spoken word (`end` = that cue), so the shot has its subject from the first frame.
- Saccade-style streaks read best when short (8–12 frames, snap spring) and only the *shaky* beat streaks
  continuously; the stretched-mosaic streak (`Mosaic smear + rowShift`) renders cheaply in the cloud (no CSS blur).

## Lessons from blind-40-minutes S04 (cloud render, Dec 2026)

- A camera "being moved" (shaky footage on a monitor) must shake the WHOLE time, not only in separate snap-spring
  swings: snap springs settle in ~12 frames, so steps 40+ frames apart read as a still picture most of the time.
  Add a continuous handheld wobble (two sines, e.g. `34·sin(f/3.1) + 20·sin(f/1.9)` px) faded in/out over ~15 frames
  on top of the big swings; its speed then drives the smear/streak lines continuously.
- A blink on the front-view `EyeBall`: its `shut` lids only make a thin band. Draw an upper lid that slides down
  (skin cap clipped to the ball, lash line on its edge) — `BlinkLid` in `blind-40-minutes/scenes/S04.tsx`.

## Lessons from blind-40-minutes S05 (cloud render, Dec 2026)

- A character who *walks into* a shot that arrives by WhipSlide must start off-screen and begin walking only after
  the whip lands (≥ 10 frames after `at`): with the 30-frame pre-roll she was already mid-frame and visible sliding
  in with the incoming half. Pre-roll the set, not the character's entrance.
- A "camera saccade" (the view jumping to a new subject, like her glance at the clock) reads well as one `snap`
  spring on the camera (zoom + centre) with a `NB.night` overlay at ~0.8 × the move's speed: the frame dims only
  while it moves (the feed is cut), so it matches saccadic masking and needs no blur.
- Flicker beats (vision "going dark" 3× a second, a broken bulb) stay photosensitivity-safe: < 3 dims per second,
  partial (≤ 45 % `NB.night`), the bulb changes only its glass and halo, never a full-frame flash.

## Lessons from blind-40-minutes S07 (cloud render, Dec 2026)

- A pop-in (`popIn` scale) on a group scales EVERYTHING in it toward the origin: a far object in the same group
  (the brain at the end of the optic nerve) gets pulled into view for ~10 frames, then slides back out. Keep objects
  that should stay off-screen (or are revealed later by a camera move) outside the popped group.
- Blind-spot "head disappears": draw the set again inside an `ellipse()` CSS clip at the blind-spot oval, on top of
  the people. Wherever the oval goes, people vanish and the wall shows through (no fade, no blur). Check the oval's
  and the "+" START positions too: the "+" must sit on plain wall, not on a face or a picture frame, and the oval
  must glide ONTO the head on the cue word (S07 draft 1 had the "+" start on the person's face).

## Lessons from blind-40-minutes S08 (cloud render, Dec 2026)

- "Grey / no colour" areas: draw the set again with CSS `filter: grayscale(.92) brightness(1.07)` inside a radial
  `mask-image` (a colour matrix, not a blur), and paint colour back with a third copy masked by a union of round
  `radial-gradient`s. Three copies of `StreetSet` + grayscale rendered a 44 s scene in ~2 min on 20 chunks: cheap.
- A real on-screen test (blind-spot card) must hold still: only a slow zoom (it doubles as "lean closer"), labels at
  the top edge, nothing moving near the dot. Then a camera glide onto the dot carries the explanation.
- A field of many small items revealed by a wave (cells on a retina) should start ~10 frames BEFORE a whip lands,
  otherwise the shot lands on a bare backdrop for ~0.3 s.

## Lessons from blind-40-minutes S09 (cloud render, Dec 2026)

- Don't `popIn` a drawing that is plugged into something fixed (the eye cut-away joined to the optic nerve): while it
  scales up, a gap opens at the joint. Fade it in over ~6 frames with a small settle (scale 1.05 → 1) instead.
- A small fast ball over a busy, colourful crowd gets lost: draw it at r ≥ 15 (set px, camera zoom ≥ 1.4) and give it a
  short cream speed streak behind it (direction = where it was 3 frames ago; none while it holds still).
- Measuring a distance in a side view: lay the ruler on the ground with dashed drop lines from the ball's two
  positions, and show the number as a pill `Tag` (a `BigNumber` over grass/tan pitch is hard to read).
- A swing that must hit (or whiff) a moving target: start the `snap` spring ~6 frames before the contact frame (snap
  passes its midpoint ~4 frames in), and keep the hand at the target's height through the contact. Switch to a pose
  with a different hand position (`armOut`) only for the follow-through, never mid-sweep.

## Lessons from blind-40-minutes S10 (stills + cloud render, Dec 2026)

- A follow camera on a fixed-size set (Stadium, StreetSet = 1920×1080) shows bare background past the set's edge as
  soon as its centre drifts too far: clamp the centre to `[960/z, 1920-960/z] × [540/z, 1080-540/z]` (`Cam` +
  `camClamp` in `blind-40-minutes/scenes/S10.tsx`), and use the clamped centre for screen-space Tag positions.
- `EyeBall lids` draws its lashes ~1.3 r above the centre: keep labels off that strip (put the title to the side).
  A ring drawn on the sclera must be a deep tone (cyan.deep / violet), cream on cream disappears.
- A "gaze ring" (cyan ring + dashed line from the eye) that jumps on a `snap` spring with a partial night dim while it
  moves reads clearly as a predictive saccade; the same ring reused in every shot made the batters and the girl's
  everyday examples one visual idea.
- Side-by-side cards for a quick list of examples (curb / cup / crowd, ~1.3 s each): pop all cards in at the
  transition (cascaded) and start each card's action on its cue; popping later cards on their cue left 2/3 of the
  frame empty for over a second.

## Lessons from blind-40-minutes S11 (stills + cloud render, Dec 2026)

- "An image fades away": don't lower each part's opacity (a fading red house over green hills turns muddy brown).
  Draw the part, then its silhouette in the flat "nothing" colour on top with opacity = fade (`Picture` in
  `blind-40-minutes/scenes/S11.tsx`). Parts become pale shapes one by one, then merge when the background goes.
- A world that fades "patch by patch" (CSS `mask-image` union of radial gradients over a flat colour veil): keep each
  patch ≤ ~480 px on a grid (~480 px apart) and stagger starts ~9 frames. Patches of 760 px blanked the whole street
  ~1 s before the narrator said "to nothing".
- A seismograph-style tremor trace: sample the tremble function at ~0.12 frame per point (stretched time); 1 point per
  frame of a 4 Hz+ wiggle draws a solid scribble.
- A cut-away eye's optic nerve must be a tapered pink cord running off-frame: a round-capped straight orange stroke
  made the whole eye read as a magnifying glass.

## Lessons from blind-40-minutes S12 (cloud render, Dec 2026)

- A hard `Cut` shows the new shot on its very first frame: if its subject pops in (`popIn` from 0) at or after the
  cut, the shot opens on a bare backdrop for ~0.2 s. Start the pop ~30 frames BEFORE the cut (the shot isn't drawn
  yet, so the cascade is already finished when it appears). Same as the 30-frame pre-roll rule for transitions.
- A layout change inside one long shot (clock leaves, lifetime bar arrives): start the incoming element on the SAME
  frame the outgoing one starts to leave (`exitE + 4`), not on the next cue word; waiting for the cue left an empty
  mint frame for ~0.5 s.
- A "price tag" (or any hanging sign with text) must hang at ≤ 25°: at 60° the text read sideways.

## Lessons from blind-40-minutes S13 (cloud render, Dec 2026)

- A closing iris on a character's face: don't trust a computed head point. `y - 500·size/600` landed on the
  reflection's CHEST; measure the face centre on a still of that exact shot (with every scale/push applied) and
  put the iris centre there, otherwise the last frame of the video is a sweater.
- A screen frame from the previous scene's last shot can glide straight into a card grid (same bezel = same object):
  a continuity cut with no transition. Six list items ~1.2 s apart work as six cards on screen from the start,
  each acting on its cue with a yellow ring + caption on the active one.
