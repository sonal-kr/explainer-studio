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

## Final video (only after Sonal approved ALL scenes — scene drafts are 1080p)

`<slug>-FULL` = every scene back to back + the whole voiceover, 4K 60 fps:
```bash
npx github:Razee4315/coldframe render <slug>-FULL --chunks 20 --no-wait --name <slug>-final.mp4
```
Scenes without an animation file show a placeholder, so check all scenes exist first (`npm run sync` lists them).
Alternative: Sonal downloads every `<slug>-Sxx` 4K render and lines them up in Premiere (they are frame-exact
slices of the voiceover, so they butt together perfectly).

## Review a cloud render (do this after every render, then fix and re-render)

1. Wait: `gh run watch <run-id> --exit-status --interval 30` (run it in the background).
2. Download **only the MP4 artifact** (the run also holds the bundle and 20 part artifacts — don't fetch those):
   ```bash
   name=$(gh api repos/sonal-kr/explainer-studio/actions/runs/<run-id>/artifacts --jq '.artifacts[].name' | grep -v -E "bundle|part" | head -1)
   gh run download <run-id> -n "$name" -D out/cloud/tmp && mv out/cloud/tmp/*.mp4 out/cloud/<name>.mp4 && rm -rf out/cloud/tmp
   ```
3. Check the frame count line: `gh run view <run-id> --log | grep "Frames in output:"`.
4. Pull frames with the ffmpeg bundled in Remotion (it has no fps/tile/xstack filters — seek per frame):
   ```bash
   FF=node_modules/@remotion/compositor-win32-x64-msvc/ffmpeg.exe
   for t in 1.0 3.9 4.1 8.2 12.2 16.3; do "$FF" -v error -y -ss $t -i out/cloud/<name>.mp4 -frames:v 1 -vf scale=640:-1 out/review/t$t.png; done
   ```
   Sample **every transition (start, middle, just after)**, each character entrance, and the last second of
   every shot (does anything freeze?).
5. Write each problem found into the right skill (`motion-direction`, `cinematic-style`) with the fix and why,
   then fix the code, push, and render again. Review renders at `quality=1080p`; the last one at `4k`.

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
