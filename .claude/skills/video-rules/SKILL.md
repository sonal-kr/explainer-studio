---
name: video-rules
description: The LUMEN visual style of this channel (colours, shapes, shading, characters, text, composition). Read before drawing or changing anything that appears on screen.
---

# LUMEN — visual style rules

> **House style is now v3 "Neon Bright Cinematic" (`cinematic-style` skill).** Where this file disagrees, follow
> `cinematic-style`: NB palette (bright, saturated, never black — darkest is `NB.night`), flat 2–3 step shading,
> labels used often, 2.5–5 s shots. Nova and You are optional per video; a video's `brief.md` names its characters.

Flat 2D vector world that feels rich: vibrant colour, soft gradients, glow, grain, and depth. Inspired by the best
science-explainer animation, but **all characters, colours and designs are our own**.

## Colour

- Only colours from `src/kit/theme.ts` (`C`, `MOODS`) or a `mix()` of two of them. No hex codes invented in scenes,
  except a custom `Tone` for a specific object (e.g. Jupiter) built from mixes and written once at the top of the file.
- Every hue has 3 tones: `light` (highlight/rim), `base` (body), `deep` (shadow side). Use all three on every object.
- Darkest allowed colour is `C.ink` (deep indigo) and only for backgrounds. Shapes never use #000 or #fff — use
  `C.night` / `C.cream` instead.
- One scene = one **mood** (background world): `space`, `deepspace`, `tech`, `body`, `lab`, `earth`, `sunset`, `void`.
  Accents should come from that mood's `accents` list so the frame feels designed, not random.
- Max 3 accent hues on screen at once, plus neutrals. The thing that matters most gets the warmest/brightest hue.

## Shapes and shading (the recipe)

1. Build from simple geometric shapes: circles, rounded rects, smooth blobs (`blobPath`). Generous rounded corners.
2. **No outlines/strokes around shapes.** Details are filled shapes. (Strokes are fine only for things that ARE lines:
   orbits, rings, arrows, a mouth line, network edges.)
3. Shading: gradient light→base→deep from the top-left light + a crisp shadow crescent (`deep`, ~50% opacity) on the
   far side + a thin rim light on the lit edge. `ShadedCircle` does this for round things; copy the idea for others.
4. A small glossy `Shine` on round, shiny objects.
5. **Glow** only on things that emit light or are the focus: stars, screens, energy, the key object. Not everything.
   Small things: `<Glow>`. Big things (planets, suns, cells) and anything the camera zooms into: `<Halo>` or `<Glow fast>`.
   **Never use `<Glow>`/CSS filters (drop-shadow, blur) on big objects or zoomed things:** filters are drawn at full
   4K size every frame and can make one cloud chunk take hours.
6. Big objects get a soft drop shadow or ground ellipse in `alpha(C.ink, .25)` when standing on something.
7. Film grain is added automatically by the scene shell. Don't add another.

## Depth and composition

- Always at least 3 depth planes: background (`Backdrop`, depth ~0.1–0.3), subject (depth 1), foreground particles or
  shapes (depth 1.3–1.6), using `<Camera>` + `<Layer>`.
- One clear subject per moment, placed on thirds or dead centre for big reveals. Leave breathing room; don't crowd.
- Scale is the star of this channel: zoom from tiny to huge (cell → body → planet) with camera moves and size contrast.
- Ambient `LightBlob`s give colour to dark backgrounds. Keep the edges darker (vignette is in `Backdrop`).

## Characters

Approved look (Dec 2026): `Kit-Hero` and `Kit-Characters` compositions. Characters are "3D-ish": every part has a
crisp light plane and shadow plane, glossy highlights, and an orchid bounce light on the shadow side. Keep new
drawings at that level of finish.

### Nova (mascot) — `<Nova>`
Small floating glossy aqua creature with a mango orbit ring carrying a tiny coral moon. Never speaks. Appears in at most ~1 of 3 scenes, at moments
of wonder ("wow"), humour, worry, or to point at something important. Never covers the subject. Size 160–260 px.

### You (viewer) — `<You>`
Friendly person in 3/4 view, purple hair, magenta hoodie (or chunky mint `suit="space"` / `"lab"` coat). It is the viewer living the story.
- On screen **only** when (a) a VIEWER line is being spoken — set `talking={isSpeaking(scene, frame)}` — or
  (b) the narration puts "you" physically in the situation ("you fall", "you shrink"). Off screen otherwise.
- At most ~25 % of a scene's time. Enter and leave with motion (rise in, slide, fall), never pop out mid-action.
- Keep the same skin tone and suit within a video (write it in `brief.md`).

## Text

- No subtitles, no sentences. Only numbers, names, key terms: ≤ 4 words, shown with `<Label>` or `<BigNumber>`.
- Font: Fredoka (display). Big and short, readable on a phone.
- A label should appear on the cue word and leave when the idea moves on.

## Avoid (the "cheap AI video" look)

- Random particles everywhere, everything glowing, everything bouncing.
- Static slides: something must be alive every second (float, breathe, drift, twinkle, camera drift).
- Literal clip-art illustrations of every sentence. Show the *idea* with a metaphor, scale or transformation.
- The same entrance for every element. Mix pop / rise / grow / draw-on / camera reveal.
- Copying any existing channel's characters (e.g. a duck/bird mascot), logos, or exact scenes.

## Self-check before you push (look at the stills)

- [ ] Colours from the palette, 3 tones per object, no outlines, no pure black/white
- [ ] Clear subject in every still; depth planes visible
- [ ] Nothing important cut off by the frame edge; nothing overlapping awkwardly
- [ ] Text ≤ 4 words and only where it helps
- [ ] Viewer only during their line / "you" moments; Nova used sparingly
