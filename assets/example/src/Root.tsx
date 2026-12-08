import React from 'react';
import {Composition} from 'remotion';
import {MurphyIntro} from './MurphyIntro';
import {MurphyFull} from './MurphyFull';
import {MurphyFullVO} from './MurphyFullVO';
import {INTRO_FRAMES, TOTAL_FRAMES} from './storyboard';
import {FPS, H, W, PORTRAIT} from './theme';

/**
 * 每个主题注册 4 个 composition：横屏 / 竖屏 × 无配音 / 配音。
 * 组件完全复用，画幅由 width×height 决定（Film 内部按 height>width 切版式）。
 * 渲染时只指定要的那一个，另一个不会被执行，不产生额外耗时。
 *
 *   横屏 1920×1080 —— B 站 / YouTube / 课程
 *   竖屏 1080×1920 —— 小红书 / 抖音 / 视频号
 */
export const RemotionRoot: React.FC = () => (
  <>
    {/* ---- 横屏 16:9 ---- */}
    <Composition
      id="MurphyFull"
      component={MurphyFull}
      durationInFrames={TOTAL_FRAMES}
      fps={FPS}
      width={W}
      height={H}
    />
    <Composition
      id="MurphyFullVO"
      component={MurphyFullVO}
      durationInFrames={TOTAL_FRAMES}
      fps={FPS}
      width={W}
      height={H}
    />
    <Composition
      id="MurphyIntro"
      component={MurphyIntro}
      durationInFrames={INTRO_FRAMES}
      fps={FPS}
      width={W}
      height={H}
    />

    {/* ---- 竖屏 9:16 ---- */}
    <Composition
      id="MurphyFullPortrait"
      component={MurphyFull}
      durationInFrames={TOTAL_FRAMES}
      fps={FPS}
      width={PORTRAIT.w}
      height={PORTRAIT.h}
    />
    <Composition
      id="MurphyFullVOPortrait"
      component={MurphyFullVO}
      durationInFrames={TOTAL_FRAMES}
      fps={FPS}
      width={PORTRAIT.w}
      height={PORTRAIT.h}
    />
  </>
);
