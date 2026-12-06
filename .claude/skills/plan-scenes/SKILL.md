---
name: plan-scenes
description: Write the storyboard (scene plans) for a video - one plan file per scene, keyed to cue words - before any scene is animated. Use after the voiceover is split, or when Sonal asks for the storyboard/plan of a video or a scene.
---

# Plan scenes (storyboard)

Goal: every scene gets `src/videos/<slug>/plans/SNN.md` so a later, fresh session can build it from the plan alone,
and the whole video stays visually consistent.

## Steps

1. Read `src/videos/<slug>/brief.md`, `scenes.md`, and the `text` + `lines` of each scene in `scenes.json`
   (don't print the huge `words` arrays; use `node -e` to extract text if needed).
2. Read the `cinematic-style`, `video-rules` and `motion-direction` skills once. Plan 1.2–2.5 s shots with varied transitions.
3. Decide the **visual throughline** for the whole video first and add it to `brief.md`:
   main metaphor(s), how scale changes over the video, mood per act, where Nova and You appear.
4. Write each plan with this template (keep each file under ~60 lines):

```markdown
# SNN — <short title>   (mm:ss–mm:ss, NN s)
Mood: space → body        Enter: fade|cut|zoom|iris|slide
Continuity in: <what the previous scene ended on>     Continuity out: <what this one ends on>

## Beats
| Cue (exact spoken words) | Visual | Motion |
|---|---|---|
| "Jupiter" | Jupiter (custom mango/coral tone, banded) centre, 560 px | heavy spring in, slow push-in |
| "every other planet" | 7 small planets fly in from edges | soft, stagger 9 |
| "Twice" | Label "×2" upper right | pop; planets sucked into Jupiter |
| ... | ... | ... |

## Characters
You: on screen from "Wait" to end, space suit, shrug → float, talking during VIEWER line.
Nova: pops in on "no surface", wow + point at Jupiter.

## Text on screen
"×2", "1,000 km"

## Notes
Custom drawings needed: cloud bands (blob rows, 4 parallax layers, darken toward end).
```

5. Cues must be words that are really spoken in that scene (copy them from the scene text). Prefer distinctive words.
6. Variety across scenes: alternate moods, entrances, camera moves; give each scene one "wow" moment.
7. Commit and push the plans. Tell Sonal they can now say "make scene 1" in a new session (one scene per session keeps
   each session small and cheap).
