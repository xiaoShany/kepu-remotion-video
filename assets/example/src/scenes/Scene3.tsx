import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {pop, progress, soft} from '../anim';
import {Backdrop} from '../components/Backdrop';
import {C, FONT, MONO, PAD} from '../theme';

/** S3 · 8.00–12.00s（2 小节）：不是玄学，是概率。
 *  重拍A f0 标题+点阵起 / f30 数字滚动 / 重拍B f60 定格 63.4% / f90 公式小字 */
export const Scene3: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p0 = pop(f, 0, fps, 28);
  const dotsLit = Math.floor(progress(f, 0, 60) * 100); // 整 2 秒持续点亮
  const num = interpolate(progress(f, 30, 30), [0, 1], [1.0, 63.4]);
  const note = soft(f, 90, 18);

  return (
    <AbsoluteFill style={{fontFamily: FONT}}>
      <Backdrop tone="cool" />

      <div
        style={{
          position: 'absolute',
          left: PAD,
          top: 236,
          fontSize: 94,
          fontWeight: 800,
          lineHeight: 1.35,
          color: C.ink,
          opacity: p0,
          transform: `translateY(${(1 - p0) * 32}px)`,
        }}
      >
        <div>它不是玄学，</div>
        <div style={{color: C.amber}}>是概率。</div>
      </div>

      <div
        style={{
          position: 'absolute',
          left: PAD,
          top: 510,
          fontSize: 25,
          lineHeight: 1.8,
          color: C.inkSoft,
          opacity: note,
          transform: `translateY(${(1 - note) * 18}px)`,
        }}
      >
        <div>单次出错概率只有 1%，看起来可以忽略；</div>
        <div>但重复 100 次，至少错一次的概率：</div>
        <div style={{fontFamily: MONO, color: C.teal, fontSize: 28, marginTop: 10}}>
          1 − 0.99¹⁰⁰ ≈ 63.4%
        </div>
      </div>

      {/* 右侧：概率点阵 + 滚动数字 */}
      <div style={{position: 'absolute', right: 170, top: 196}}>
        <div
          style={{
            fontFamily: MONO,
            fontSize: 82,
            fontWeight: 700,
            color: C.amber,
            textAlign: 'right',
            letterSpacing: 2,
          }}
        >
          {num.toFixed(1)}%
        </div>
        <div
          style={{
            fontFamily: MONO,
            fontSize: 18,
            color: C.inkDim,
            textAlign: 'right',
            letterSpacing: 3,
            marginBottom: 22,
          }}
        >
          P(AT LEAST ONE FAILURE)
        </div>
        <div style={{display: 'grid', gridTemplateColumns: 'repeat(10, 22px)', gap: 12}}>
          {Array.from({length: 100}).map((_, i) => (
            <div
              key={i}
              style={{
                width: 22,
                height: 22,
                borderRadius: 5,
                background: i < dotsLit ? C.amber : 'rgba(246,241,231,0.10)',
                boxShadow: i < dotsLit ? `0 0 12px ${C.amber}55` : 'none',
              }}
            />
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};
