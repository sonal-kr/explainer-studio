---
name: motion-direction
description: How things move in this channel's videos (springs, timing to the voice, camera, transitions, idle life). Read before animating a scene.
---

# Motion direction

## Timing to the voice

- Every important visual change is tied to a cue word: `const f = useCue("billion")`.
- Start the motion **4–8 frames before** the word (`f - 6`) so it lands on the word; big camera moves start 20–40
  frames before and settle on the word.
- Rhythm: a new visual idea every **3–6 seconds** (a new object, a camera move, a transformation). Never > 8 s static.
- Pauses in the voice are breathing room: let the camera drift, let things settle. Don't fill every gap.
- VIEWER lines: cut or move the camera to include **You**, react with expression, then return to the subject.

## Springs (from `SPRINGS` in theme.ts)

| Name | Use for |
|---|---|
| `pop` | things appearing (small overshoot) — the default |
| `snappy` | exits, UI-like labels, quick corrections |
| `soft` | big objects, slow reveals, camera-like moves |
| `wobble` | squishy/jelly things, comic beats, Nova appearing |
| `heavy` | planets, massive things, slow weighty arrivals |

Helpers: `useSpring(start, preset)`, `springAt(frame, fps, start, preset)`, `useInOut(in, out)`, `popStyle(v)`,
`riseStyle(v)`, `tween(frame, a, b, from, to)`, `stagger(i, gap, start)`.

## Life (nothing is ever frozen)

- Characters: `float()` bob, blink (built in), breathe. Planets: band spin. Cells: wobble (built in). Stars twinkle.
- Camera: `<Camera>` has a slow handheld drift on by default. Keep it.
- Use `stagger` for groups (4–8 frames apart). Groups of identical items: vary size/seed so they feel natural.

## Camera

- `<Camera keys={[{ f, x, y, zoom }...]}>` with `<Layer depth>` children. Moves ease in/out automatically.
- Typical moves: slow push-in on a reveal (zoom 1 → 1.15 over 3–5 s), whip to a new subject (x change in 20–30
  frames), dramatic zoom-through into an object to change scale (zoom → 4+ then cut to the inside world).
- Before a big zoom, make sure nothing being zoomed into uses `<Glow>` or a CSS filter: use `<Halo>` / gradients.
  Filters are drawn at full 4K size each frame; a filtered object at zoom 3+ can make one cloud chunk take hours.
- Parallax: background depth 0.1–0.3, subject 1, foreground 1.3–1.6.

## Transitions

- Inside a scene: prefer **match cuts and zoom-throughs** (zoom into a cell's nucleus → new world), morphs
  (a planet becomes a cell becomes a coin), or the camera moving to a new region.
- Scene entrance: export `S07.enter = "cut" | "fade" | "zoom" | "iris" | "slide"`. Default cut. Vary them; use
  `fade` for big topic changes, `zoom` when the previous scene zoomed into something, `iris` for a playful beat.
- Element exits: shrink with `snappy`, slide off with the camera, or transform into the next thing. Don't just fade.

## Emphasis (pick ONE per beat)

Scale pulse, colour flash to `mango`, `<Burst>`, camera punch-in (zoom +0.08 in 10 frames), or Nova reacting.
Never several at once.
