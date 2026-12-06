---
name: cinematic-style
description: STRICT house style v3 ("Neon Bright Cinematic") for every scene - bright saturated flat-vector look (the popular science-explainer look), exact NB palette, 2-3 step flat shading, highlight streaks, light rays, simple rounded people, springy motion, camera and transitions. Read before planning or animating any scene. Overrides softer rules in video-rules where they conflict.
---

# Neon Bright Cinematic — strict style guide (v3, Dec 2026)

Sonal's direction: the look of top science-explainer animation (bright, saturated, flat 2D vector, springy) —
"almost the same" as that family of channels — plus cinematic camera work and glow.
**Style yes, copying no:** never redraw another channel's characters (e.g. their bird/duck, blob creatures),
logos, or specific frames. Every character, place and object is designed fresh for us.

Reference stills Sonal gave (Dec 2026): a bright isometric green city, a village, ocean vs. blood-vessel split
screen, a hero character in front of sun rays and pastel clouds, a rainy purple street, a sunny street with
people waving, a woman at a laptop, a woman reading in an armchair.

## 1. Palette — `NB` in `src/kit/theme.ts` (only these, or `mix()` of two)
| Token | light / base / deep | Use |
|---|---|---|
| `grass` | #C4F55E / #8EE04A / #3FA535 | lawns, outdoor ground, "alive" |
| `leaf` | #5FD98A / #2DB36A / #137A55 | trees, hedges |
| `mint` | #D4FFEE / #9DF5D8 / #4FD6B4 | skies, labs, calm |
| `cyan` | #A8FBFF / #47E6F0 / #1AA6C2 | water, eye iris, signals |
| `blue` | #7CC6FF / #3F8CF5 / #2A44D6 | sky, ocean, cool depth |
| `violet` | #A97CFF / #6A2FD8 / #3A1A8C | night, cool shadows |
| `magenta` | #FF6FB5 / #F2176E / #A10C4F | body, biology, energy |
| `pink` | #FFC2DE / #FF8EC2 / #D9578F | brain, soft tissue, blush |
| `red` | #FF7A6E / #E8323C / #A8162E | danger, cricket ball |
| `orange` | #FFC35C / #FF8A1F / #D2561A | warmth, sunsets |
| `yellow` | #FFF3A3 / #FFE14D / #F2B21B | sun, rays, labels |
| `cream` | #FFFDF5 / #FFF4DA / #E9D7B5 | "white", eyes, text |
| `lilac` | #F1E4FF / #D7BDFF / #A98BE0 | far layers, buildings |
| `plum` | #B0399E / #7A1670 / #4E0B52 | character shadows, dark clothes, tree trunks, pupils |
| `teal` | #1E8C8A / #0E5E66 / #073A44 | deep foliage shadow, dark foreground bushes |
| `periwinkle` | #D6D7FF / #B6B7FB / #8A86E8 | sidewalks, paths, cool shaded walls |
| `night` #24114F, `dusk` #3B1F86 | | darkest backgrounds — **never black** |
Skin: `skinPeach` (coral-pink, the reference look), `skinLight`, `skinMedium`, `skinDeep` (3 tones each).
**Shadows are hue-shifted:** use `shadeOf(tone)` (deep tone pushed toward plum), never a plain darker/grey tone.
Reference frame of the finished look: `art/style-match.jpg` (composition `Kit-StyleMatch`).

Moods (`MOODS` in theme.ts): `brightDay`, `brightGrass`, `brightBody`, `brightOcean`, `brightDusk`, `brightNight`,
`brightLab`, `brightRoom`. One mood per shot; contrast moods between shots.

### Colour rules
- **Saturated backgrounds are the norm** (lime, sky blue, magenta, mint, violet). Even night is deep violet.
- **Complementary pairs** make the subject pop: magenta ↔ lime, blue ↔ orange, violet ↔ yellow, pink ↔ cyan.
- Subject = brightest, most saturated thing. Far layers = lighter + less saturated (atmospheric perspective).
- Max 3 hues + cream per frame. No pure #000 / #fff shapes.

## 2. Shapes and shading
- Flat fills, **no outlines**. Rounded geometric shapes; trees = clusters of circles; buildings = rounded boxes.
- **2–3 step flat shading:** base + one flat darker plane (shadow side) + one flat lighter plane (lit side).
  Use gradients only for skies/backgrounds and soft halos.
- **Highlight streaks:** short curved cream strokes (round caps) on glossy round things (cells, balls, eyes, glass).
- **Ground shadows:** soft flat ellipse in `alpha(NB.night, .18)` under people/objects.
- **Light rays:** big pale wedges fanning from behind the hero subject on key reveals.
- Texture: small speckle dots of the next tone on big flat areas (optional); grain from the scene shell.
- Glow: `<Halo>` / `LightBlob` (radial gradient) on light sources, screens, signals, the key object. Inside an SVG use
  a `radialGradient` (`LightBlobSvg` in RefMatch) — **never stacked alpha circles** (hard rings show in the render).
  Keep a glow small and centred on its source (a lamp glow spilling onto a wall reads as a stain). No CSS blur on
  big/zoomed things.

## 3. People (house character design)
- Use `<Person>` (v4, matched to Sonal's reference art): long **tapered limbs** with soft knee/elbow bends, small
  head with a nose that pokes past the face edge, **cream eye-whites + plum pupil**, short thick brows, small mouth.
  Bulky colour-block clothes (sweaters, hoodies, beanies), chunky rounded boots, mitten hands (fingers when open).
  One flat hue-shifted shadow plane on the back side + a soft lit plane on the front. Walking = `pose="walk"` /
  `"strap"` with `stride` and a small forward `lean`.
- Crowds/background people: same design, simplified, desaturated toward the far layer.
- Our recurring characters are listed in `video-rules` / the video's `brief.md`.

## 4. Composition
- Two shot types: **flat side view** (characters in a street/room, parallax layers) and **isometric overview**
  (neighbourhood, stadium, lab) — mix both in a scene.
- 4–6 depth layers: sky/backdrop → far layer (pale) → mid layer → subject → foreground props → particles/rain.
- Subject on thirds or centre; generous empty background colour around it.

## 5. Camera and pacing
- **Shot length 2.5–5 s** (150–300 frames). Diagrams/cut-aways may hold 5–7 s.
- **Every shot moves:** slow push-in (zoom +5–10 %), slow pan, or parallax drift. Never static.
- Scale changes are the cinematic part: zoom-through into the eye/body, pull-out to isometric overview.

## 6. Transitions (vary them; ≥ 2 different per scene)
| Name | When |
|---|---|
| **Cut on motion** | default between related shots |
| **Zoom-through** | into an eye/object to change scale (zoom → 4+, cut to inside world) |
| **Iris / circle match** | match circle to circle (pupil → mirror → clock → ball) |
| **Slide/whip pan** | moving to a new place in the same world |
| **Light flash** | 4–8 frames of `yellow.light` / `cream` after a reveal |
| **Colour wipe** | a big flat shape (circle/blob) of the next mood's colour sweeps across |

## 7. Motion feel
- Springy: elements **pop in with overshoot** (`pop`), squash & stretch on landings, `wobble` for comic beats.
- Secondary motion: hair/clothes settle after a move, leaves sway, rain/particles drift, eyes blink.
- Characters always breathe/float slightly. Labels pop in on the cue word and snap out.

## 8. Text (labels)
- Short (≤ 4 words), **bold rounded font** (`FONT.display`, Fredoka 700), cream or `yellow.light`, with a
  soft darker shadow offset (2–4 px, `alpha(NB.night,.35)`) or on a rounded pill of the shot's deep colour.
- Numbers big with `<BigNumber>`, terms with `<Label>`. Used often — every key term and number.

## 9. Making images — the approved recipes (Sonal: "looks awesome", Dec 2026)

When Sonal asks for an image, build it like these approved frames (code: `src/showcase/RefMatch.tsx` +
`StyleMatch.tsx`, compositions `Kit-Ref1`…`Kit-Ref5`, outputs `art/ref-1.jpg`…`art/ref-5.jpg`). Reuse their parts.

| Kind | Recipe | Reusable parts |
|---|---|---|
| **Iso overview** (city, village, farm, lab campus) | `isoProj(ox, oy, T=56–64)`; full-bleed `grass.base`/`grass.light` ground with ±0.5-slope grid lines in `alpha(grass.light,.55)`; rivers = 4 stacked strokes (cyan.deep → base → light core → cream dashes flowing); 2–3 lighter rhombus tiles; subject cluster centre-bottom, a focal object top-centre with a beam/glow; forests as big round `Bush` clumps in the corners | `IsoBox` (top light / left base / right `shadeOf`), `Tower`, `Terrace`, `Hut`, `Palisade`, `WatchTower`, `Villager`, `Sheep`, `Hen`, `FanPlant`, `Bush` |
| **Side-view street** (outdoor, people) | 6 layers: sky gradient (yellow-mint → mint) + sun `LightBlob` → pale-mint far city with window stripes → `grass` hill + hedge → building + round trees → violet iron fence → lavender `periwinkle` sidewalk → people → dark `teal` foreground bushes | `Tree`, `Hedge`, `Fence`, `Mansion`, `FarCity`, `Lamp`, `GROUND` |
| **Mood street** (rain, night, sad) | whole frame tinted one hue (violet): sky violet, far blocks violet-light, near block lilac with window grid, a few lit yellow windows, lamp glow, puddles with ripples; background people `dim≈.6 dimTo=violet.deep`; the hero is the ONLY saturated warm thing (yellow/orange vs violet); rain = 140 short lilac-light streaks | `RefRain` |
| **Studio vignette** (one person + props) | flat vertical gradient (mint → cream-mint), NO room walls; one soft plum floor ellipse; subject centred and small (~45 % frame height); 3–4 props telling the story (armchair, IV stand, side table, pet) | `RefChair`, `Person seated pose="read" book` |

Rules that made them work:
- Saturation high everywhere; contrast from hue (violet ↔ yellow, magenta ↔ lime), not from darkness.
- Every object: base + one `shadeOf()` plane + one light plane or highlight streak. No outlines.
- Characters always `<Person>` (v4): coral/medium/deep skin, chunky boots, mitten hands, cream eye-whites.
- Never copy a reference's specific characters or frame: same KIND of scene, our own objects
  (e.g. a floating light ring instead of their creature, a cat instead of their birds).
- Check with `npm run stills -- Kit-RefN --frames 60 --scale 0.5`, then final at `--scale 1`, copy to `art/`.

### Low-res / blurry views (what the eye "really" sees) — no CSS blur
Recipe from blind-40-minutes S02: render the crisp shot as a "plate" (the scene returns it when it gets the input
prop `plate`), sample it once with `node scripts/sample-plate.mjs <comp> <out.json> <plate…> --cells 32,64`, and
draw the JSON as square blocks (`Mosaic` in `blind-40-minutes/scenes/S02.tsx`). The sharp spot = the crisp shot
clipped to a circle with a thin cyan ring; several sharp spots = CSS `mask-image` with one radial-gradient per spot.
Crumble crisp → mosaic from the frame edges in (≈24 f); "smeary" = blocks stretched sideways + slow row drift.
Re-sample whenever the plate's drawing changes.

## 10. Checklist (every scene, from stills)
- [ ] Bright saturated background, never black; subject is the brightest thing
- [ ] Flat 2–3 step shading, highlight streaks on glossy things, no outlines
- [ ] Every shot moves; shots 2.5–5 s; ≥ 2 transition types
- [ ] Labels on key terms/numbers, ≤ 4 words, bold rounded
- [ ] Only NB/theme colours; no copied characters or frames from other channels
