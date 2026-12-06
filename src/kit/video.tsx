/**
 * Wiring between scenes.json, scene files and Remotion compositions. You normally don't edit this.
 *
 * A scene file (src/videos/<slug>/scenes/S03.tsx) default-exports a component. It is rendered inside
 * <SceneShell>, which gives it: useScene()/useCue() timing, film grain, and an entrance transition.
 * A scene may export `enter` to pick its entrance: "cut" | "fade" | "zoom" | "iris" | "slide".
 */
import React from "react";
import { AbsoluteFill, Html5Audio, Series, interpolate, staticFile, useCurrentFrame, useVideoConfig, spring } from "remotion";
import { SceneData, SceneProvider, VideoData } from "./sync";
import { Grain, Backdrop } from "./atmosphere";
import { C, FONT, SPRINGS, alpha } from "./theme";
import { VIDEOS } from "../videos/registry.generated";

const getVideo = (slug: string) => {
  const v = VIDEOS.find((x) => x.slug === slug);
  if (!v) throw new Error(`Unknown video ${slug}. Run npm run sync.`);
  return v;
};

export type Enter = "cut" | "fade" | "zoom" | "iris" | "slide";
export type SceneComponent = React.FC & { enter?: Enter };
export type SceneModule = SceneComponent;
export type VideoDef = { slug: string; data: VideoData; scenes: Record<number, SceneComponent> };

const Entrance: React.FC<{ enter: Enter; children: React.ReactNode }> = ({ enter, children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (enter === "cut") return <>{children}</>;
  const s = spring({ frame, fps, config: SPRINGS.soft, durationInFrames: 40 });
  if (enter === "fade") {
    // house motion v2: no plain opacity crossfades. "fade" = a colour iris: a violet circle swallows the frame,
    // the new scene grows inside it (18 frames).
    const t = interpolate(frame, [0, 18], [0, 1], { extrapolateRight: "clamp" });
    const r = 2100 * t;
    return (
      <AbsoluteFill style={{ background: C.ink }}>
        <AbsoluteFill style={{ clipPath: `circle(${r}px at 50% 50%)`, background: "#6A1FF0" }} />
        <AbsoluteFill style={{ clipPath: `circle(${Math.max(0, r - (30 + 40 * (1 - t)))}px at 50% 50%)` }}>{children}</AbsoluteFill>
      </AbsoluteFill>
    );
  }
  if (enter === "zoom") {
    return (
      <AbsoluteFill style={{ background: C.ink }}>
        <AbsoluteFill style={{ transform: `scale(${1.25 - 0.25 * s})`, opacity: interpolate(frame, [0, 12], [0, 1], { extrapolateRight: "clamp" }) }}>{children}</AbsoluteFill>
      </AbsoluteFill>
    );
  }
  if (enter === "iris") {
    const r = interpolate(s, [0, 1], [0, 120]);
    return (
      <AbsoluteFill style={{ background: C.ink }}>
        <AbsoluteFill style={{ clipPath: `circle(${r}% at 50% 50%)` }}>{children}</AbsoluteFill>
      </AbsoluteFill>
    );
  }
  // slide
  return (
    <AbsoluteFill style={{ background: C.ink }}>
      <AbsoluteFill style={{ transform: `translateX(${(1 - s) * 100}%)` }}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
};

export const SceneShell: React.FC<{ scene: SceneData; enter?: Enter; children: React.ReactNode }> = ({ scene, enter = "cut", children }) => (
  <SceneProvider scene={scene}>
    <AbsoluteFill style={{ background: C.ink, overflow: "hidden" }}>
      <Entrance enter={enter}>{children}</Entrance>
      <Grain />
    </AbsoluteFill>
  </SceneProvider>
);

/** Shown for scenes that have no animation file yet, so the FULL video always renders end to end. */
export const Placeholder: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Backdrop mood="void" />
      <PlaceholderText frame={frame} />
    </AbsoluteFill>
  );
};
const PlaceholderText: React.FC<{ frame: number }> = ({ frame }) => {
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", fontFamily: FONT.display, color: alpha(C.cream, 0.5), fontSize: 64 }}>
      <div style={{ opacity: 0.6 + 0.4 * Math.sin(frame / 20) }}>scene not animated yet</div>
    </AbsoluteFill>
  );
};

const sceneComp = (v: VideoDef, s: SceneData) => v.scenes[s.id] ?? Placeholder;

/** One scene + its slice of the voiceover. */
export const SceneComposition: React.FC<{ slug: string; id: number }> = ({ slug, id }) => {
  const video = getVideo(slug);
  const s = video.data.scenes.find((x) => x.id === id)!;
  const Comp = sceneComp(video, s) as SceneComponent;
  return (
    <AbsoluteFill>
      <SceneShell scene={s} enter={Comp.enter ?? "cut"}>
        <Comp />
      </SceneShell>
      {video.data.audio && <Html5Audio src={staticFile(video.data.audio)} trimBefore={s.startFrame} trimAfter={s.endFrame} />}
    </AbsoluteFill>
  );
};

/** All scenes back to back + the full voiceover = the finished video. */
export const FullComposition: React.FC<{ slug: string }> = ({ slug }) => {
  const video = getVideo(slug);
  return (
  <AbsoluteFill style={{ background: C.ink }}>
    <Series>
      {video.data.scenes.map((s) => {
        const Comp = sceneComp(video, s) as SceneComponent;
        return (
          <Series.Sequence key={s.id} durationInFrames={s.durationInFrames} name={s.name}>
            <SceneShell scene={s} enter={Comp.enter ?? "cut"}>
              <Comp />
            </SceneShell>
          </Series.Sequence>
        );
      })}
    </Series>
    {video.data.audio && <Html5Audio src={staticFile(video.data.audio)} />}
  </AbsoluteFill>
);
};
