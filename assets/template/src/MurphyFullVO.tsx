import React from 'react';
import {Film} from './Film';
import {SCENES, TOTAL_FRAMES, TOTAL_SCENES} from './storyboard';

/**
 * 60s 配音版：画面、字幕、节拍、音效与 MurphyFull 完全一致，
 * 仅叠加男声知性旁白轨，并把 BGM/SFX 增益压低给人声让路。
 * 原版 MurphyFull 保留不动，两个 composition 可分别渲染对比。
 */
export const MurphyFullVO: React.FC = () => (
  <Film
    scenes={SCENES}
    total={TOTAL_SCENES}
    audioUntil={TOTAL_FRAMES}
    withVO
  />
);
