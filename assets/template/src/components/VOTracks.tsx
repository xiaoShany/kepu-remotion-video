import React from 'react';
import {Audio, Sequence, staticFile} from 'remotion';
import {type Scene} from '../storyboard';

/**
 * 男声知性旁白轨（配音版专用）
 *
 * - 每段文件 = public/audio/vo/S01.wav .. S15.wav，由 tools/make_vo.py 生成
 * - Sequence 起点 = SCENES[i].from（每场重拍，0 / 4 / 8 ... 56s）
 * - 每段实测 <= 3.65s，尾部留 0.35s 呼吸，绝不跨场造成人声叠加
 * - 原中文字幕完整保留：旁白是同义口语稿，字幕/图形承载完整原句与数字
 * - 换音色：改 tools/make_vo.py 的 VOICE，重跑脚本后重渲染即可，画面不动
 */
const VO_VOLUME = 0.78;

export const VOTracks: React.FC<{scenes: Scene[]}> = ({scenes}) => (
  <>
    {scenes.map((s) => (
      <Sequence
        key={`VO-S${s.id}`}
        from={s.from}
        durationInFrames={s.duration}
        name={`VO S${s.id} @ ${s.downbeatSecond}s`}
      >
        <Audio
          src={staticFile(`audio/vo/S${String(s.id).padStart(2, '0')}.wav`)}
          volume={VO_VOLUME}
        />
      </Sequence>
    ))}
  </>
);
