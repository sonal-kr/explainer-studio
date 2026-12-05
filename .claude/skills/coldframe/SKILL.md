---
name: coldframe
description: Render a scene or the full video in the cloud on up to 20 free GitHub machines (4K 60 fps). Use whenever a render, re-render, export or final video is needed. Never render on this PC.
---

# Cloud renders with coldframe

coldframe splits a render across up to 20 GitHub Actions machines, joins the pieces without re-encoding, checks every
frame, and gives back one MP4. Our workflow `.github/workflows/coldframe.yml` adds a `quality` input
(`4k` default = 3840×2160 60 fps, `1080p` = quicker review).

## Before rendering

1. `npm run check` passes and you have looked at stills (`npm run stills -- <id>`).
2. Commit and push:
   ```bash
   git add -A
   git commit -m "Scene 7: black hole spaghettification"
   git push
   ```
   The cloud renders what is on GitHub, not local files.

## Render (4K, default)

```bash
npx github:Razee4315/coldframe render <slug>-S07 --chunks 20 --no-wait
```
It prints a run id. Wait (a 45 s scene takes about 3–5 minutes; the FULL 10-minute video about 25–40 minutes), then:
```bash
npx github:Razee4315/coldframe runs                 # status
npx github:Razee4315/coldframe download <run-id>    # saves the MP4 into out/cloud/
```
Without `--no-wait` the command waits and downloads by itself (fine for single scenes).

## Quick 1080p review render

```bash
gh workflow run coldframe.yml -f composition=<slug>-S07 -f chunks=20 -f quality=1080p
npx github:Razee4315/coldframe runs
npx github:Razee4315/coldframe download <run-id>
```

## Final video

`<slug>-FULL` = every scene back to back + the whole voiceover, 4K 60 fps:
```bash
npx github:Razee4315/coldframe render <slug>-FULL --chunks 20 --no-wait --name <slug>-final.mp4
```
Scenes without an animation file show a placeholder, so check all scenes exist first (`npm run sync` lists them).
Alternative: Sonal downloads every `<slug>-Sxx` 4K render and lines them up in Premiere (they are frame-exact
slices of the voiceover, so they butt together perfectly).

## If a render fails

`gh run view <run-id> --log-failed`. Common causes: a cue word not found (fix the `useCue` text), a file not pushed,
a TypeScript error (`npm run check`). Fix, push, render again. Only the changed scene needs re-rendering.

## Verify before telling Sonal it's done

- The job summary says the frame count matched.
- The file is in `out/cloud/` (or in the run's **Artifacts** on GitHub; artifacts expire after 90 days, so Sonal should
  download them).

## Setup (one time, already done if `.github/workflows/coldframe.yml` is on GitHub)

`npx github:Razee4315/coldframe setup --public` signs in to GitHub (gh CLI), creates the repo and pushes. It keeps our
existing workflow and skills.
