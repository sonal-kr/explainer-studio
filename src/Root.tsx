import React from "react";
import { Composition, Folder } from "remotion";
import { FPS, H, W } from "./kit/theme";
import { FullComposition, SceneComposition } from "./kit/video";
import { VIDEOS } from "./videos/registry.generated";
import { KitSheet, CharacterSheet, HeroFrame, CloseUp } from "./showcase/Showcase";
import { GirlOptions } from "./showcase/GirlOptions";
import { StyleMatch } from "./showcase/StyleMatch";
import { MotionDemo } from "./showcase/MotionDemo";
import { RefChair, RefCity, RefRain, RefVillage } from "./showcase/RefMatch";
import { Showreel, SHOWREEL_FRAMES } from "./showcase/Showreel";
import { ThumbBlind40, ThumbBlind40B } from "./showcase/Thumbnails";
import { AV, BH, BW, ChannelAvatar, ChannelAvatarGuides, ChannelBanner, ChannelBannerGuides, LogoOptions } from "./showcase/Banner";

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
      <Composition id="Kit-Girls" component={GirlOptions} durationInFrames={600} fps={FPS} width={W} height={H} />
      <Composition id="Kit-StyleMatch" component={StyleMatch} durationInFrames={120} fps={FPS} width={W} height={H} />
      <Composition id="Kit-MotionDemo" component={MotionDemo} durationInFrames={780} fps={FPS} width={W} height={H} />
      <Composition id="Kit-Ref1" component={RefCity} durationInFrames={120} fps={FPS} width={W} height={H} />
      <Composition id="Kit-Ref2" component={RefVillage} durationInFrames={120} fps={FPS} width={W} height={H} />
      <Composition id="Kit-Ref3" component={RefRain} durationInFrames={120} fps={FPS} width={W} height={H} />
      <Composition id="Kit-Ref4" component={StyleMatch} durationInFrames={120} fps={FPS} width={W} height={H} />
      <Composition id="Kit-Ref5" component={RefChair} durationInFrames={120} fps={FPS} width={W} height={H} />
      <Composition id="Kit-Showreel" component={Showreel} durationInFrames={SHOWREEL_FRAMES} fps={FPS} width={W} height={H} />
      <Composition id="Kit-Characters" component={CharacterSheet} durationInFrames={600} fps={FPS} width={W} height={H} />
    </Folder>
    <Folder name="Channel">
      <Composition id="Channel-Banner" component={ChannelBanner} durationInFrames={30} fps={FPS} width={BW} height={BH} />
      <Composition id="Channel-Avatar" component={ChannelAvatar} durationInFrames={30} fps={FPS} width={AV} height={AV} />
      <Composition id="Channel-Avatar-Guides" component={ChannelAvatarGuides} durationInFrames={30} fps={FPS} width={AV} height={AV} />
      <Composition id="Channel-LogoOptions" component={LogoOptions} durationInFrames={30} fps={FPS} width={1900} height={1260} />
      <Composition id="Channel-Banner-Guides" component={ChannelBannerGuides} durationInFrames={30} fps={FPS} width={BW} height={BH} />
    </Folder>
    <Folder name="Thumbnails">
      <Composition id="blind-40-minutes-THUMB" component={ThumbBlind40} durationInFrames={60} fps={FPS} width={W} height={H} />
      <Composition id="blind-40-minutes-THUMB-B" component={ThumbBlind40B} durationInFrames={60} fps={FPS} width={W} height={H} />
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
