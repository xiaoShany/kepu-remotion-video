import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {pop, progress, soft} from '../anim';
import {Backdrop} from '../components/Backdrop';
import {Toast} from '../components/Toast';
import {C, FONT, MONO, PAD} from '../theme';

/** S1 · 0.00–4.00s（2 小节）：标题卡。
 *  重拍A f0 面包下落 / f30 逐字标题 / 重拍B f60 副标+橙线 / f90 说明小字 */
export const Scene1: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const drop = pop(f, 0, fps, 42);
  const lineW = progress(f, 60, 26) * 660;
  const floatY = Math.sin(f / 26) * 7; // 持续缓慢漂浮，4s 内画面不静止
  const chars = ['墨', '菲', '定', '律'];

  return (
    <AbsoluteFill style={{fontFamily: FONT}}>
      <Backdrop tone="cool" />

      {/* 下落轨迹 */}
      <div
        style={{
          position: 'absolute',
          right: 428,
          top: 140,
          width: 2,
          height: 190,
          background: `repeating-linear-gradient(180deg, ${C.line} 0 8px, transparent 8px 16px)`,
          opacity: soft(f, 6, 20) * 0.75,
        }}
      />

      {/* 涂了果酱的吐司：慢落 42 帧 + 全程微浮 */}
      <div
        style={{
          position: 'absolute',
          right: 250,
          top: 250,
          transform: `translateY(${interpolate(drop, [0, 1], [-430, 0]) + floatY}px) rotate(${interpolate(drop, [0, 1], [-26, 13])}deg)`,
          filter: 'drop-shadow(0 26px 34px rgba(0,0,0,0.55))',
        }}
      >
        <Toast size={340} />
      </div>
      <div
        style={{
          position: 'absolute',
          right: 190,
          top: 626,
          fontSize: 20,
          letterSpacing: 2,
          color: C.inkDim,
          opacity: soft(f, 60, 20),
        }}
      >
        ↘ 涂了果酱的那一面
      </div>

      {/* 主标题：f30 起逐字弹入，每字错峰 6 帧 */}
      <div style={{position: 'absolute', left: PAD, top: 286, display: 'flex', gap: 16}}>
        {chars.map((ch, i) => {
          const p = pop(f, 30 + i * 6, fps, 30);
          return (
            <span
              key={i}
              style={{
                fontSize: 150,
                fontWeight: 800,
                color: C.ink,
                letterSpacing: 2,
                opacity: p,
                transform: `translateY(${(1 - p) * 90}px) scale(${0.72 + 0.28 * p})`,
                textShadow: '0 10px 42px rgba(0,0,0,0.55)',
              }}
            >
              {ch}
            </span>
          );
        })}
      </div>

      {/* 橙线横扫：重拍B f60 */}
      <div
        style={{
          position: 'absolute',
          left: PAD,
          top: 482,
          width: lineW,
          height: 4,
          borderRadius: 2,
          background: C.amber,
          boxShadow: `0 0 24px ${C.amber}66`,
        }}
      />

      <div style={{position: 'absolute', left: PAD, top: 512, opacity: soft(f, 60, 20)}}>
        <div style={{fontFamily: MONO, fontSize: 30, letterSpacing: 10, color: C.inkSoft}}>
          MURPHY'S LAW
        </div>
      </div>
      <div
        style={{
          position: 'absolute',
          left: PAD,
          top: 578,
          fontSize: 20,
          letterSpacing: 3,
          color: C.inkDim,
          opacity: soft(f, 90, 18),
        }}
      >
        一条被误读了半个多世纪的「倒霉定律」
      </div>
    </AbsoluteFill>
  );
};
