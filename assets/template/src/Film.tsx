import React from 'react';
import {AbsoluteFill, Sequence} from 'remotion';
import {AudioTracks} from './components/AudioTracks';
import {VOTracks} from './components/VOTracks';
import {Chrome} from './components/Chrome';
import {Subtitle} from './components/Subtitle';
import {Scene1} from './scenes/Scene1';
import {Scene2} from './scenes/Scene2';
import {Scene3} from './scenes/Scene3';
import {Scene4} from './scenes/Scene4';
import {Scene5} from './scenes/Scene5';
import {Scene6} from './scenes/Scene6';
import {Scene7} from './scenes/Scene7';
import {Scene8} from './scenes/Scene8';
import {Scene9} from './scenes/Scene9';
import {Scene10} from './scenes/Scene10';
import {Scene11} from './scenes/Scene11';
import {Scene12} from './scenes/Scene12';
import {Scene13} from './scenes/Scene13';
import {Scene14} from './scenes/Scene14';
import {Scene15} from './scenes/Scene15';
import {SFX_CUES, type Scene} from './storyboard';
import {C} from './theme';

const SCENE_COMPONENTS: React.FC[] = [
  Scene1, Scene2, Scene3, Scene4, Scene5,
  Scene6, Scene7, Scene8, Scene9, Scene10,
  Scene11, Scene12, Scene13, Scene14, Scene15,
];

/**
 * 全片总装（v3 完整版）
 * - 每个 Sequence 起点 = beatmap 的一个重拍，每场景 2 小节 = 4s = 120 帧
 * - 同一组件同时服务 20s 片头对比版（前 5 场）与 60s 完整版（全 15 场）
 * - 音频按 audioUntil 截断点过滤，避免对比版读到正片音效
 * - 后续要续做：只往 SCENES 追加场景、在 SCENE_COMPONENTS 补组件、延长 TOTAL_FRAMES
 */
export const Film: React.FC<{
  scenes: Scene[];
  total: number;
  audioUntil: number;
  withVO?: boolean;
}> = ({scenes, total, audioUntil, withVO = false}) => (
  <AbsoluteFill style={{backgroundColor: C.bg}}>
    <AudioTracks
      cues={SFX_CUES.filter((c) => c.frame < audioUntil)}
      mix={withVO ? 'voice' : 'music'}
    />
    {withVO ? <VOTracks scenes={scenes} /> : null}
    {scenes.map((s) => {
      const SceneComp = SCENE_COMPONENTS[s.id - 1];
      return (
        <Sequence
          key={s.id}
          from={s.from}
          durationInFrames={s.duration}
          name={`S${s.id} · ${s.kicker}`}
        >
          <SceneComp />
          <Chrome kicker={s.kicker} index={s.id} total={total} />
          <Subtitle text={s.subtitle} index={s.id} total={total} />
        </Sequence>
      );
    })}
  </AbsoluteFill>
);
