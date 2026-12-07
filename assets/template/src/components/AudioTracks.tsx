import React from 'react';
import {Audio, Sequence, staticFile} from 'remotion';
import {SFX_CUES, type SfxCue} from '../storyboard';

/**
 * 音轨：
 * - 固定 BGM 一首贯穿全片，恒定 120 BPM，不换曲不变速
 * - 每个画面关键动作一条音效，帧号全部来自 storyboard（与 beatmap 对齐）
 */
// 总增益：重拍处 BGM + 2~3 条音效会叠加，留出余量避免削波。
// 'voice' 模式给男声旁白让出中频与总峰值余量（人声与 BGM 同时存在）。
const MIX = {
  music: {sfx: 0.66, bgm: 0.27},
  voice: {sfx: 0.46, bgm: 0.17},
};

export const AudioTracks: React.FC<{
  cues?: SfxCue[];
  mix?: 'music' | 'voice';
}> = ({cues = SFX_CUES, mix = 'music'}) => {
  const g = MIX[mix];
  return (
  <>
    <Audio src={staticFile('audio/bgm.wav')} volume={g.bgm} />
    {cues.map((c, i) => (
      <Sequence
        key={`${c.sfx}-${c.frame}-${i}`}
        from={c.frame}
        durationInFrames={70}
        name={`SFX f${c.frame} ${c.sfx}`}
      >
        <Audio
          src={staticFile(`audio/sfx/${c.sfx}.wav`)}
          volume={c.volume * g.sfx}
        />
      </Sequence>
    ))}
  </>
  );
};
