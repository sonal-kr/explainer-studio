# Explainer Studio — beginner guide (Windows 11)

You do three kinds of things: **set up once** (about 30 minutes), **start each new video** (one Claude session), and
**make each scene** (one short Claude session per scene). Claude does the coding, checking and rendering.
Your PC never renders video; free GitHub machines do it in 4K 60 fps.

---

## Part A — One-time setup

### A1. Open a terminal
Press the **Windows key**, type **Terminal**, press Enter. A blue/black window opens (PowerShell).
Every grey box below is a command: copy it, paste it in the terminal (right-click pastes), press **Enter**.

### A2. Check your tools
```powershell
git --version
node --version
```
You should see version numbers. Node must be **18 or newer** (22 recommended). If either is missing, install
Git from <https://git-scm.com/download/win> or Node.js LTS from <https://nodejs.org>, then close and reopen Terminal.

Install the **GitHub CLI** (lets your PC talk to GitHub):
```powershell
winget install --id GitHub.cli
```
Close Terminal and open it again, then check: `gh --version`.

### A3. Tell Git your name (once per PC)
```powershell
git config --global user.name "Your Name"
git config --global user.email "your-github-email@example.com"
```
Use the e-mail of your GitHub account (or the `...@users.noreply.github.com` address shown in GitHub → Settings → Emails).

### A4. Put the project on your PC
1. Download **explainer-studio.zip** (attached in our project thread).
2. Right-click it → **Extract All…** → extract to your **Documents** folder.
   You should now have `C:\Users\<you>\Documents\explainer-studio\` with `CLAUDE.md` inside
   (if you got `explainer-studio\explainer-studio\`, move the inner folder up one level).
3. In Terminal:
```powershell
cd $HOME\Documents\explainer-studio
npm install
npx remotion browser ensure
```
`npm install` takes a few minutes. The second command downloads a small private Chrome used for preview pictures.

### A5. Put it on GitHub (coldframe does it for you)
Still in the same folder:
```powershell
npx github:Razee4315/coldframe setup --public
```
What happens:
1. It asks you to sign in to GitHub: press **Enter**, a browser page opens, paste the 8-character code shown in the
   terminal, click **Authorize**.
2. It creates the repository **explainer-studio** on your GitHub account and uploads the project.
3. It keeps our render workflow and our Claude skills (it says "already there" — that's correct).

**Why public?** Public repos get unlimited free render minutes. Private repos get 2,000 minutes a month, and one
4K video uses roughly 1,500–2,500 machine-minutes, so private would run out. Note: in a public repo anyone could find
your voiceover before the video is out. If that worries you, delete the voiceover from the repo after rendering, or
ask Claude to set the repo to private between videos.

### A6. Test render (proves everything works)
```powershell
npx github:Razee4315/coldframe render demo-S01 --chunks 20
```
Wait 3–6 minutes. The finished 4K file appears in `Documents\explainer-studio\out\cloud\`. Open it — it's a 37-second
demo scene (silent: the demo has no real voice). You can also watch progress on GitHub: your repo → **Actions** tab.

### A7. Open the project in Claude Code
**Desktop app:** open Claude → **Code** → choose the folder `Documents\explainer-studio` as the project folder.
**Or terminal:**
```powershell
cd $HOME\Documents\explainer-studio
claude
```
Claude reads `CLAUDE.md` automatically, so it knows the style, the kit, and the workflow. Say *"hi, check the setup"*
for a first test — it will look at the project and tell you if anything is missing.

---

## Part B — Every new video

### B1. Prepare in ElevenLabs
You need three files for the video:
| File | What |
|---|---|
| `voiceover.mp3` | the **final** voiceover, Narrator and Viewer together in **one** file |
| `timestamps.json` | the ElevenLabs timestamps of that exact audio (or `.srt` / `.vtt`) |
| `script.txt` | your script with `[NARRATOR]` and `[VIEWER]` labels |

No timestamp file? Upload the final mp3 to ElevenLabs **Speech to Text** and export **JSON** or **SRT**.

### B2. Session 1: set up the video (one session)
Open Claude Code in the project and say, for example:
> New video: "What if you fell into Jupiter". My files are in C:\Users\me\Downloads\jupiter\

Claude will create the folders, copy the files, **split the voiceover into scenes of 35–55 s** (always at the end of
a sentence or in a pause), write the brief and the **storyboard for every scene**, and push everything to GitHub.
It will tell you how many scenes there are (a 10-minute video ≈ 12–16 scenes).

### B3. One session per scene
Start a **fresh session** for each scene (desktop app: new session; terminal: type `/clear`). Then just say:
> make scene 1

Claude reads that scene's plan, animates it, checks preview pictures, uploads it, and renders it in 4K on GitHub.
The MP4 lands in `out\cloud\`. Watch it and reply:
- *"Good"* → new session → *"make scene 2"*
- or describe changes: *"make the planet bigger and let Nova look surprised when the number appears"* → only that
  scene is re-rendered.

Why fresh sessions? Each one only loads what one scene needs, so it stays small, fast and cheap.

### B4. The final video
When every scene is approved, in any session:
> render the full video

Claude renders `<video>-FULL` (all scenes + the full voiceover, 4K 60 fps) — about 25–40 minutes on 20 machines —
and downloads it to `out\cloud\`. Or, if you prefer, drag the scene files into Premiere Pro in order: they are exact
slices of the voiceover and line up perfectly.

---

## Part C — Tips and fixes

- **See the whole style:** ask Claude *"render stills of Kit-Characters and Kit-Sheet"* — the mascot **Nova**, the viewer
  character **You**, the palette and all shapes.
- **Preview a scene yourself (optional):** `npm run studio` opens Remotion Studio in your browser. It may be slow on
  4 GB RAM — close other apps first. Claude is told not to start it on its own.
- **"gh is not recognized"** → close and reopen Terminal after installing the GitHub CLI.
- **Push refused because of a workflow file** → run `gh auth refresh --scopes workflow`, then ask Claude to push again.
- **A render failed** → tell Claude "the render failed"; it reads the GitHub log and fixes it.
- **Download old renders** → GitHub keeps them 90 days: repo → Actions → the run → Artifacts.
- **Costs:** GitHub rendering is free for public repos. Claude usage depends on your plan; one scene per fresh session is
  the cheapest way to work.
