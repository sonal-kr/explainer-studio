---
name: cinematic-style
description: STRICT house style v2 ("Neon Cinematic") for every scene - exact palette hex codes, flat-vector layering, shading, glow, camera pacing and transitions (cockpit framing, iris/porthole, portal swirl, glitch cross-cut). Read before planning or animating any scene. Overrides softer rules in video-rules where they conflict.
---

# Neon Cinematic — strict style guide (v2)

Derived from Sonal's 30-second reference sheet (Dec 2026). Goal: dense, cinematic, high-contrast flat-vector
animation — deep near-black space, neon aqua and violet light, hot plasma accents, fast purposeful cuts.
Original designs only (our characters: **You**, **Nova**). The `style-draft` video is the reference implementation.

## 1. Palette (use these exact hex codes)

### Deep space backgrounds (60–70 % of every space frame)
| Token | Hex | Use |
|---|---|---|
| `void` | `#02010E` | base of all space shots (near-black, slightly violet) |
| `abyss` | `#020424` | gradient partner of void, lower half |
| `navyDeep` | `#020448` | big background gradients, cockpit interiors in shadow |
| `navy` | `#0E265B` | planet night side, far layers |
| `indigoNight` | `#180665` | violet-leaning backgrounds, portal edges |
| `cobalt` | `#124378` / `#184598` | star-dust clusters, distant city-light fields |

### Neon accents (the "light" of the world — max 2 at once)
| Token | Hex | Use |
|---|---|---|
| `aquaNeon` | `#39E9DF` | atmosphere rims, HUD lines, key glows |
| `aquaSoft` | `#6BF1D5` | lit planet surface, glow body |
| `aquaMist` | `#A3EBDA` | highlights on aqua, light ocean |
| `aquaElectric` | `#56FDFA` | flashes, transition whites in cool shots |
| `teal` | `#196A82` / `#2FB7C6` | planet surface mid-tones, HUD fills |
| `violet` | `#4C09A4` | cockpit/structure primary |
| `violetBright` | `#6302D6` | lit violet surfaces |
| `magenta` | `#AF33D9` / `#B825C5` | portal light, speed lines |

### Warm plasma highlights (heat, energy, danger, the sun)
| Token | Hex | Use |
|---|---|---|
| `plasmaCore` | `#FEC935` | hottest centre, sun core |
| `plasmaGold` | `#F9AE3B` / `#FDB60B` | sun rings, engine trails |
| `plasmaOrange` | `#F89E1B` / `#EB5227` | outer heat, lava |
| `plasmaRed` | `#DB1641` / `#C90D48` | outer rim of heat, alarms |
| `plasmaWine` | `#BF0E5E` / `#A00B3A` | deepest warm shadow |

### Neutrals
`cream #EFE6AA` (warm light, text), `moon #EAE8DF` (portal white), `suitMint #93B8A2 / #A5D6C9` (space suit),
`slime #65BB59` (organic/green fluids). Pure `#000000` only for letterbox/black frames, never for shapes.

### Colour rules
- **Value structure:** dark field (void/abyss) + ONE bright subject + neon rim. Contrast must read in a thumbnail.
- **Temperature contrast:** each shot is either cool (aqua/violet) or hot (plasma). Cut cool → hot → cool for energy.
- Warm plasma always sits on a dark or violet field, never on aqua.

## 2. Flat 2D vector layering
- 4–6 layers per shot: `void gradient` → `star dust / far field` → `big body (planet, sun, structure)` → `subject`
  → `foreground frame (cockpit, porthole, debris)` → `particles / speed lines`.
- **Foreground framing is mandatory in ≥ 1 of every 3 shots**: cockpit window, porthole, airlock edge, helmet glass.
- Shapes are flat fills with **stepped gradients** (2–4 bands) rather than smooth airbrush; big bodies get
  **dither/speckle texture** (many tiny dots of the next tone) instead of blur.
- No outlines. Edges are defined by value contrast and a neon rim.

## 3. Shading
- Light source is always visible or implied (sun, HUD, portal). Rim light = colour of that source.
- Each object: base + crisp shadow plane (`navy`/`indigoNight` for cool, `plasmaWine` for hot) + 1–2 px-wide
  neon rim on the lit edge + small specular dots.
- Planets: night side `navy`, terminator band `teal`, lit limb `aquaSoft`, atmosphere rim `aquaNeon` + soft halo.
- **Glow = gradient halos (`<Halo>`, radial-gradient)**, never CSS blur/drop-shadow on big or zooming things.

## 4. Camera and pacing
- **Shot length: 1.2–2.5 s** (70–150 frames at 60 fps). A 45 s scene has 15–25 shots.
  Hold longer (3–4 s) only for an explanatory diagram (cut-away, HUD).
- **Every shot moves:** constant push-in (zoom +5–12 % over the shot), slow pan, or orbit. Never static.
- Mix scale: wide (planet limb) → medium (cockpit) → close (helmet face) → extreme wide (galaxy) within 10 s.
- Diagonals: speed shots tilt 15–35°; speed lines and streaks run along the diagonal.

## 5. Transitions (pick a different one at least every other cut)
| Name | How | When |
|---|---|---|
| **Hard cut on motion** | cut while the camera is moving | default between related shots |
| **Cockpit / window framing** | cut to an interior with a window showing the previous view | entering a vehicle/POV |
| **Iris / porthole** | black frame with a circle closing on the subject; next shot opens on a circular object (sun, porthole) | match cut on circles |
| **Light flash** | 4–8 frames of `cream`/`aquaElectric` wash | after a burst / reveal |
| **Portal swirl** | rotating concentric violet-magenta-moon rings zooming in | travel, time jump, scale change |
| **Glitch cross-cut** | 6–12 frames of horizontal slices offset in x + colour bands | switching to data / HUD / memory |
| **Defocus dissolve** | big soft colour shapes cross-fade (no blur filter: use gradients) | dreamy / time passing |
| **Whip with streaks** | 6–10 frames of diagonal streak lines across the frame | fast travel |

## 6. On-screen text and HUD
- Only HUD-style micro labels (`SCAN 01`, `CORE`) in a monospace-ish font at 18–28 px, aqua, top-left brackets,
  or the existing `<Label>` for key numbers. ≤ 4 words.

## 7. Characters in this style
- **You:** space suit default in space stories, `rim` = shot's light colour (aquaNeon in cool shots, plasmaGold in hot).
- **Nova:** keeps its glossy look; in dark shots add a `Halo` in `aquaNeon` at low intensity.

## 8. Checklist (every scene, from stills)
- [ ] Average shot length ≤ 2.5 s; every shot moves
- [ ] Dark field + one bright subject + neon rim in every frame
- [ ] ≥ 1 framing device per 3 shots; ≥ 3 different transitions per 10 s
- [ ] Only palette hex codes above; warm plasma never on aqua
- [ ] No CSS blur/drop-shadow on large or zooming layers
