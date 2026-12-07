import React from 'react';
import {Film} from './Film';
import {SCENES, TOTAL_FRAMES, TOTAL_SCENES} from './storyboard';

/** 60s 完整成片：片头 5 场 + 正片 9 场 + 结语 1 场，共 15 场 / 1800 帧 */
export const MurphyFull: React.FC = () => (
  <Film scenes={SCENES} total={TOTAL_SCENES} audioUntil={TOTAL_FRAMES} />
);
