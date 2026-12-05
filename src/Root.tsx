import React from "react";
import { Composition, Folder } from "remotion";
import { FPS, H, W } from "./kit/theme";
import { FullComposition, SceneComposition } from "./kit/video";
import { VIDEOS } from "./videos/registry.generated";
import { KitSheet, CharacterSheet, HeroFrame, CloseUp } from "./showcase/Showcase";

/**
 * Composition ids:
 *   <slug>-S01, <slug>-S02 ...   one scene with its slice of the voiceover (render these to review)
 *   <slug>-FULL                  the whole video (final render)
 *   Kit-Sheet, Kit-Characters    style reference sheets
 */
export const RemotionRoot: React.FC = () => (
  <>
    <Folder name="Kit">
      <Composition id="Kit-Sheet" component={KitSheet} durationInFrames={600} fps={FPS} width={W} height={H} />
      <Composition id="Kit-Hero" component={HeroFrame} durationInFrames={600} fps={FPS} width={W} height={H} />
      <Composition id="Kit-CloseUp" component={CloseUp} durationInFrames={600} fps={FPS} width={W} height={H} />
      <Composition id="Kit-Characters" component={CharacterSheet} durationInFrames={600} fps={FPS} width={W} height={H} />
    </Folder>
    {VIDEOS.map((v) => (
      <Folder key={v.slug} name={v.slug}>
        <Composition id={`${v.slug}-FULL`} component={FullComposition} durationInFrames={v.data.totalFrames} fps={FPS} width={W} height={H} defaultProps={{ slug: v.slug }} />
        {v.data.scenes.map((s) => (
          <Composition
            key={s.id}
            id={`${v.slug}-${s.name}`}
            component={SceneComposition}
            durationInFrames={s.durationInFrames}
            fps={FPS}
            width={W}
            height={H}
            defaultProps={{ slug: v.slug, id: s.id }}
          />
        ))}
      </Folder>
    ))}
  </>
);
