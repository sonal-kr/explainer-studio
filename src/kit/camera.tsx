/**
 * Virtual camera with parallax.
 *
 *   <Camera keys={[{ f: 0, x: 0, y: 0, zoom: 1 }, { f: 240, x: 300, y: -50, zoom: 1.6 }]} drift>
 *     <Layer depth={0.2}><Backdrop mood="space" /></Layer>   // far: moves little
 *     <Layer depth={1}> ...main subject... </Layer>             // the focus plane
 *     <Layer depth={1.4}> ...foreground particles... </Layer>   // near: moves more
 *   </Camera>
 *
 * x / y = the world point the camera looks at, relative to the screen centre (px at 1080p).
 * Everything inside <Camera> should sit in a <Layer>. Content outside layers is not moved.
 *
 *   <Place x={960} y={540}> centres its child on a point (world coordinates, 1920x1080 space).
 */
import React, { createContext, useContext } from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { H, W } from "./theme";

export type CamKey = { f: number; x?: number; y?: number; zoom?: number; rot?: number };
type CamState = { x: number; y: number; zoom: number; rot: number };
const CamCtx = createContext<CamState>({ x: 0, y: 0, zoom: 1, rot: 0 });

const sample = (keys: CamKey[], frame: number, prop: "x" | "y" | "zoom" | "rot", def: number) => {
  const ks = keys.filter((k) => k[prop] !== undefined);
  if (ks.length === 0) return def;
  if (ks.length === 1) return ks[0][prop] as number;
  return interpolate(
    frame,
    ks.map((k) => k.f),
    ks.map((k) => k[prop] as number),
    { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) },
  );
};

export const Camera: React.FC<{ keys?: CamKey[]; drift?: boolean; children: React.ReactNode }> = ({
  keys = [{ f: 0 }],
  drift = true,
  children,
}) => {
  const frame = useCurrentFrame();
  // A tiny, slow handheld drift keeps still shots alive. Always on unless drift={false}.
  const dx = drift ? Math.sin(frame / 160) * 6 + Math.sin(frame / 71) * 2 : 0;
  const dy = drift ? Math.cos(frame / 190) * 4 : 0;
  const state: CamState = {
    x: sample(keys, frame, "x", 0) + dx,
    y: sample(keys, frame, "y", 0) + dy,
    zoom: sample(keys, frame, "zoom", 1) * (drift ? 1 + Math.sin(frame / 240) * 0.004 : 1),
    rot: sample(keys, frame, "rot", 0),
  };
  return (
    <CamCtx.Provider value={state}>
      <AbsoluteFill style={{ overflow: "hidden" }}>{children}</AbsoluteFill>
    </CamCtx.Provider>
  );
};

export const useCamera = () => useContext(CamCtx);

export const Layer: React.FC<{ depth?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({
  depth = 1,
  children,
  style,
}) => {
  const c = useContext(CamCtx);
  const z = 1 + (c.zoom - 1) * depth;
  return (
    <AbsoluteFill
      style={{
        transformOrigin: "50% 50%",
        transform: `scale(${z}) rotate(${c.rot * depth}deg) translate(${-c.x * depth}px, ${-c.y * depth}px)`,
        ...style,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

/** Centre a child on (x, y). Optional scale/rotate/opacity. */
export const Place: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  rotate?: number;
  opacity?: number;
  z?: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ x = W / 2, y = H / 2, scale = 1, rotate = 0, opacity = 1, z, children, style }) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      width: 0,
      height: 0,
      opacity,
      zIndex: z,
      transform: `scale(${scale}) rotate(${rotate}deg)`,
      ...style,
    }}
  >
    <div style={{ position: "absolute", transform: "translate(-50%, -50%)" }}>{children}</div>
  </div>
);
