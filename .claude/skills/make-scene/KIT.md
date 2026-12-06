# LUMEN kit — API reference

Import everything from `"../../../kit"` (from a scene file). Sizes are px on the 1920×1080 canvas. Frames at 60 fps.
Source lives in `src/kit/` — open a file only if you need more detail than this page.

## Theme — `theme.ts`
- `C.aqua | coral | mango | lime | sky | orchid | rose` → `{ light, base, deep }`; neutrals `C.ink night dusk plum cream mist`
- `MOODS`: `space deepspace tech body lab earth sunset void` (bg gradient, glows, accents, stars)
- `SPRINGS`: `pop snappy soft wobble heavy` · `FONT.display` (Fredoka) / `FONT.body` (Nunito)
- `mix(a, b, t)` hex blend · `alpha(hex, a)` rgba · `type Tone = {light, base, deep}` · `W=1920 H=1080 FPS=60`

## Timing — `sync.tsx`, `motion.ts`
- `useScene()` → `{ name, durationInFrames, text, lines[{speaker,text,f,e}], words[{w,f,e}] }`
- `useCue("phrase", { nth?: 2, end?: true })` → scene frame where the phrase starts (or ends). Throws if not spoken.
- `isSpeaking(scene, frame, "VIEWER")` · `useViewerLines()`
- `useSpring(start, preset)` 0→1 · `springAt(frame, fps, start, preset)` (for loops) · `useInOut(inAt, outAt, preset)`
- `popStyle(v)` · `riseStyle(v, dist)` · `tween(frame, f0, f1, a, b, easing?)`
- `float(frame, amp, periodSec, phase)` px · `breathe(frame, amount)` scale · `stagger(i, gap, start)`
- `rnd(seed)` / `rndRange(seed, min, max)` — deterministic random (ALWAYS use these)
- Remotion basics also available from `"remotion"`: `interpolate`, `Easing`, `Sequence`, `Series`, `AbsoluteFill`

## Camera & layout — `camera.tsx`
- `<Camera keys={[{f, x, y, zoom, rot}...]} drift>` — eased keyframes; `drift` (default on) = subtle handheld
- `<Layer depth={0.2|1|1.4}>` — parallax plane inside Camera
- `<Place x y scale rotate opacity z>` — centres a child on a point (default screen centre)
- `useCamera()` → current `{x, y, zoom}`

## Atmosphere — `atmosphere.tsx`
- `<Backdrop mood="space" stars? glows? vignette? starDrift?>` — full background world
- `<Stars count seed drift twinkle>` · `<LightBlob x y r color opacity>` · `<Vignette>`
- `<Glow color size intensity fast?>{child}</Glow>` — soft light around a SMALL shape (CSS filter)
- `<Halo color size intensity>{child}</Halo>` — cheap round glow (gradient) for planets, suns, cells, anything big or zoomed into
- **Speed rule:** never put `<Glow>` or any CSS filter (drop-shadow, blur) on a big object or on anything the camera zooms into. Filters are redrawn at full 4K size every frame; one cloud chunk can take hours. Use `<Halo>` (or `<Glow fast>`) instead.
- Grain is added by the scene shell automatically.

## Shading — `shading.tsx` (for your own SVG drawings)
- `<ShadedCircle cx cy r tone light? shadow? rim? bounce?>{clipped details}</ShadedCircle>` — gradient + shadow crescent + rim
- `<Shine cx cy r>` glossy spot · `useUid("x")` unique ids for `<defs>` · `blobPath(r, frame, seed, n, wobble, speed)`

## Space — `shapes/space.tsx`
- `<Planet size hue|tone bands craters ring="orchid" ringTilt spin spot="coral" atmosphere seed>`
- `<Sun size hue pulse>` · `<Orbit rx ry color progress rotate>` + `orbitPoint(rx, ry, angle, rotate)` → `{x,y,behind}`
- `<Comet size angle hue>` · `<Asteroid size seed tone>`

## Biology — `shapes/bio.tsx`
- `<Cell size hue nucleus seed organelles>` · `<Virus size hue spikes spin>` · `<Bacterium size hue>`
- `<DNA width height turns progress spin colors>` · `<Blob size hue|tone seed wobble>{clipped children}</Blob>`
- `<Molecule atoms={[{x,y,r,hue}]} bonds={[[0,1]]} size>`

## Tech — `shapes/tech.tsx`
- `<Chip size hue core pulse>` · `<AtomModel size hue electron electrons speed>` · `<Gear size hue spin teeth>`
- `<Network nodes={[{x,y,r,hue}]} edges={[[0,1]]} width height progress pulse>`
- `<Screen width height hue>{content}</Screen>` — device/monitor frame

## Text & pointers — `shapes/ui.tsx`
- `<Label text hue in out size solid>` (≤ 4 words) · `<BigNumber from to start end decimals prefix suffix hue size>`
- `<Arrow from={[x,y]} to={[x,y]} bend color progress width>` (full-frame SVG, absolute coords)
- `<Sparkle size hue>` · `<Particles count width height hue seed maxR speed>` · `<Burst at hue size count>`

## Characters — `characters/`
- `<Nova size emotion="neutral|happy|wow|worried|thinking|sleepy" pose="idle|wave|point|cheer|think|hold" look={[x,y]} in={frame} ring flip>`
- `<You size pose="idle|wave|point|shrug|shocked|think|float" expression="neutral|happy|shocked|worried|curious|determined" talking suit="hoodie|space|lab" skin="light|medium|deep" look in flip ground>`
  Three-quarter view facing right (`flip` = facing left). `ground={false}` in space / mid-air (no foot shadow).
  `size` = height in px. Feet are at the bottom of its box; `<Place>` centres the box.

## Scene shell (automatic)
`SceneNN.enter = "cut" | "fade" | "zoom" | "iris" | "slide"`. The shell provides `useScene`, grain, the entrance and
the voice slice. Scenes without a file render a placeholder.

## Reference
- `src/videos/demo/scenes/S01.tsx` — complete example (cues, camera, layers, custom clouds, both characters)
- Compositions `Kit-Hero` (the approved look in one frame), `Kit-Sheet`, `Kit-Characters` — every component on one screen (`npm run stills -- Kit-Sheet --frames 120`)
