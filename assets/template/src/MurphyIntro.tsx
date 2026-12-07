import React from 'react';
import {Film} from './Film';
import {INTRO_FRAMES, SCENES} from './storyboard';

/**
 * 20s 片头对比版（风格确认稿，保留供对照）
 * 与完整版共用同一套场景组件、节拍网格与音色；只截取前 5 场、页脚显示 5 段。
 */
export const MurphyIntro: React.FC = () => (
  <Film scenes={SCENES.slice(0, 5)} total={5} audioUntil={INTRO_FRAMES} />
);

export const INTRO_DURATION = INTRO_FRAMES;
