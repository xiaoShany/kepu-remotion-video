import React from 'react';
import {Composition} from 'remotion';
import {MurphyIntro} from './MurphyIntro';
import {MurphyFull} from './MurphyFull';
import {MurphyFullVO} from './MurphyFullVO';
import {INTRO_FRAMES, TOTAL_FRAMES} from './storyboard';
import {FPS, H, W} from './theme';

export const RemotionRoot: React.FC = () => (
  <>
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
  </>
);
