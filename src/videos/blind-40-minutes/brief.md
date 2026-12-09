# blind-40-minutes — video brief (read fully before "make scene N")

Title: You Go Blind 40 Minutes Every Day (And Never Notice)
Thumbnail text: YOU'RE BLIND RIGHT NOW
Topic: medicine (human vision / perception) · Length 9:28 · 13 scenes (`scenes.md`)

## Status
| Scene | State |
|---|---|
| S01 | ✅ done, approved by Sonal (Dec 2026). Reference implementation for every later scene |
| S02 | ✅ done, approved by Sonal (Dec 2026). Low-res mosaic via `scripts/sample-plate.mjs`; `Mosaic`/`SharpSpot`/`useDart` now in `parts.tsx` |
| S03 | ✅ done, approved by Sonal (Dec 2026). Saccades; streaks = stretched mosaic rows |
| S04 | ✅ done, approved by Sonal (Dec 2026). Feed clamp, signal slider, TV director (one line only) |
| S05 | ✅ done, approved by Sonal (Dec 2026). Phone delay timeline, broken bulb, day of holes, hallway + `WallClock` (`Hallway`/`WallClock`/`tickAngle` now in `parts.tsx`) |
| S06 | ✅ done, approved by Sonal (Dec 2026). Chronostasis: stretched film strip, patch job |
| S07 | ✅ done, approved by Sonal (Dec 2026). Eye cut-away, blind wedges, head vanishes, King Charles II, test card lead-in |
| S08 | ✅ done, approved by Sonal (Dec 2026). Real test card, clone-stamp fill, colour cells, grey edges painted back, patched street (`Patch` now in `parts.tsx`) |
| S09 | ✅ done, approved by Sonal (Dec 2026). Snapshot collage, eye → brain delay, 0.1 s stopwatch, car vs ghost, cricket stadium (`Stadium`/`CRICKET`/`CricketBall`/`Stumps`/`Bat` now in `parts.tsx`) |
| S10 | ✅ done, approved by Sonal (Dec 2026). Brain predicts, batters' eyes jump to the bounce spot (cyan gaze ring), curb/cup/crowd cards, forecast timeline, eye held still |
| S11 | ✅ done, approved by Sonal (Dec 2026). 1950s lab, contact-lens projector locks THE PICTURE on the retina and it fades; retina cells report only change; her street fades and the eye's tremble refreshes it |
| S12 | ✅ done, approved by Sonal (Dec 2026). Her street (blindness not a flaw), price tag on her eye, gaze ring keeps the world alive, brain patches the seams, the math (40 min × 365 × 80 = 2+ years) on a lifetime bar with four ages of her, dive into the 2-year block of darkness, memory strip, "never noticed" on her bed, her world in a frame with LIVE struck out |
| S13 | ✅ done, approved by Sonal (Dec 2026). S12's screen frame glides into 6 brain-job cards, finished picture, "never directly", life strip with GUESS stamps, dusk street "beautiful guess", back at the mirror, violet iris closes on her reflected face |

## Sound (added Dec 2026, Sonal's choices)
Music: calm curious ambient, quiet bed (~24 dB under the voice, a little lower while anyone speaks) —
"Ambient Zone" by Art Flower (FMA, CC0), track 0:00–7:46 then crossfade (7:46) into 0:48 onward; built by
`npm run music -- blind-40-minutes` from `sound.json`. SFX: medium (auto pops/whooshes + clock ticks in S05/S06,
catch + stumps S09, bat hit S10, GUESS stamps S13). Visuals unchanged.

## Hard decisions agreed with Sonal (do not change)
- **Story = the script, literally.** No invented overarching metaphor (no control room, no live-TV setting, no Brain
  character with props). Only the comparisons the narrator actually speaks get drawn, and only for their own line
  (phone camera vs eye, shaky phone video, "cuts the feed", TV director cutting away, broken light bulb, photo
  editing tool, "not a live broadcast — it's a story").
- **The narrator is never on screen.** One main character lives the story: **the girl** (11, American).
  Her eye is used for every biology explanation (cut-aways, dives into her pupil, her eyeball, optic nerve, retina).
- **No Nova** in this video. **The brain = a plain pink organ, no face** (`<Brain>` in `parts.tsx`).
- **Side stories get their own small scenes:** King Charles II (S07), cricket batters in a stadium full of crowd
  (S09/S10 — players catch/hit the ball, not the girl), 1950s scientists with a contact-lens projector (S11).
- She **lives in a big mansion in a posh US neighbourhood** (her lilac mansion street = `StreetSet`, her bedroom =
  `Bedroom`, cheval mirror = `Mirror`). When she speaks a VIEWER line she is on screen, talking, in a real place.
- **Labels used often** (≤ 4 words, `Tag` / `BigNumber`). Small numbers pop (`from = to`), big numbers count up.
- **Renders:** every scene draft = **1080p** cloud render for Sonal's review. **4K 60 fps only at the very end**, once
  all 13 scenes are approved (render `blind-40-minutes-FULL` in 4K).

## Look & motion
House style v3 "Neon Bright Cinematic" + `STYLE-HANDOFF.md` (repo root) — read it. Bright saturated flat vector,
hue-shifted plum shadows, no outlines, never black; Person v4; springs pop/slide/snap; IrisWipe / WhipSlide /
DiveZoom / Cut (≥ 2 kinds per scene); incoming shot pre-rolls 30 f; characters enter ≥ 6 f after a transition lands;
every shot pushes in; shots 2.5–5 s.

## Reusable parts — `parts.tsx` (use these, don't redraw)
`GIRL` (spread into `<Person {...GIRL}/>`: peach skin, auburn ponytail + yellow band, orange hoodie, violet jeans,
magenta boots; outdoors add `backpack={NB.magenta}`) · `eyeAt(f)` pupil position for the face close-up
(`x=900 y=2700 size=2400 expression="curious"`) used by the DiveZoom · `Push` `Cut` `Tag` `PopAt` `BigWord` ·
`Mosaic` `SharpSpot` `useDart` (low-res view, sharp spot, eye darts) · `Bedroom` (day / evening) · `Mirror` · `StreetSet` (morning / dusk) · `EyeBall` (front view, gaze + squash) · `Brain`
· `DayClock` · `Hallway` + `WallClock` + `tickAngle` (THE clock of S05/S06/S12) · `Patch` (gold tape patch, the "patch job" motif of S06–S08) · `Stadium` + `CRICKET` (players' whites) + `CricketBall` + `Stumps` + `Bat` + `PITCH_Y`/`PX_PER_M` (the cricket ground of S09/S10, pitch 1200 px ≈ 20 m). Pattern for chaining shots, darts (`useDart`) and the dive: `scenes/S01.tsx`.

## The agreed story, scene by scene (from the script; ✱ = she speaks)
| Scene | Time | What happens |
|---|---|---|
| S01 ✅ | 0:00 | Mirror test: left eye, right eye — she can't see her eyes move ✱. Blind ~3×/s, ~40 min/day, never noticed. Ends inside her head: eye → nerve → brain |
| S02 | 0:43 | Her brain hides the gaps (edits time, invents colours, paints over holes) — the world isn't exactly real. Her eye vs a phone camera; only the fovea (tiny patch of her retina) is sharp; she holds out her arm: only her thumbnail is sharp, the rest is a smeary low-res mess |
| S03 | 1:28 | Saccades: her eyes jump (hundreds of degrees per second), land, grab a snapshot, jump. Reading: eyes hop ~3×/s, >150,000 jumps/day, more than heartbeats. A camera swung that fast blurs (shaky phone video) — her world doesn't. Where did the blur go? |
| S04 | 2:11 | Her brain cuts the feed just before the eyes move (few hundredths of a second): saccadic masking. TV director cutting away (that one line only). That's why the mirror fails. Blinks are hidden too (room doesn't go dark 15×/min). "Try your phone's front camera" — she picks up her phone |
| S05 | 2:58 | ✱ "Whoa, I can see them moving!" — the phone shows the video with a tiny delay. Vision should flicker like a broken bulb; where does the missing time go? Hallway: she glances at a ticking clock — the first tick hangs too long |
| S06 | 3:45 | Stopped clock illusion (chronostasis): her brain stretches the first sharp image backwards to cover the blind moment ✱ "So my brain just makes up time?" Bigger jump = more stretch; the smooth present is a patch job |
| S07 | 4:30 | Optic nerve plugs into her retina — no light sensors there: a hole in each eye ✱ "I have a hole in my eye?!" Big enough to make a head disappear across a room. Separate little scene: King Charles II "beheading" courtiers by looking aside (playful, no gore) |
| S08 | 5:16 | Real on-screen blind-spot test (cross + dot, held still ~6 s). Her brain fills the hole like a photo editing tool. Edges of vision have few colour cells — her brain paints the colours in. The scene is mostly a reconstruction |
| S09 | 6:00 | Snapshots stitched with memory and guesswork. How does anyone catch a ball? Signal takes ~0.1 s → she lives in the past ✱ "So everything I'm seeing already happened?" Cricket stadium full of crowd: a fast ball travels ~4 m in 0.1 s |
| S10 | 6:48 | Her brain predicts. Researchers tracked top cricket batters' eyes: they jump ahead to the bounce point and wait. She does it too: stepping off a curb, reaching for a cup, dodging people in a crowd |
| S11 | 7:31 | 1950s–60s lab: a tiny projector on a contact lens locks an image on the retina → it fades away. Vision needs change; her eyes always tremble to refresh the image |
| S12 | 8:11 | The blindness is the price of seeing. 40 min/day × 80 years > 2 years in darkness ✱ "Two years… and I never noticed a thing." Not a live broadcast… |
| S13 | 8:48 | …it's a story: snapshots, blur deleted, holes filled, colours guessed, time stretched, future predicted — her brain's best guess. Back at the mirror: left eye, right eye, thanks to the part of her keeping the secret |

## Facts to keep right
Saccade peak ~500–900°/s ("hundreds of degrees per second"); saccade lasts ~20–100 ms; blinks ~15/min;
heartbeats ~100,000/day; blind spot ~5–7° wide; signal delay ~0.1 s; fast ball ~40 m/s → ~4 m in 0.1 s;
40 min × 365 × 80 ≈ 2.2 years. Cricket eye-tracking study: Land & McLeod (2000). Stabilised-image experiments:
Ditchburn, Riggs, Yarbus (1950s–60s).

## Timestamps note
Made from a Whisper transcript (`scripts/whisper-merge.mjs`); 87 % Whisper-timed, gaps placed on real speech pauses
(2:50–3:20, 6:04–6:38, the S06 and S12 viewer lines) — cues there may drift up to ~0.3 s.
