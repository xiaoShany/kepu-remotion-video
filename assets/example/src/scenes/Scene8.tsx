import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {pop, progress, soft} from '../anim';
import {Backdrop} from '../components/Backdrop';
import {C, FONT, MONO, PAD} from '../theme';

const ROWS = [
  {n: '100', p: '63.4%', w: 0.634},
  {n: '300', p: '95.1%', w: 0.951},
  {n: '500', p: '99.3%', w: 0.993},
  {n: '1000', p: '99.9957%', w: 0.999957},
];

/** S8 · 28.00–32.00s（2 小节）：真相② 数学 · 变量不是概率大小，是重复次数。
 *  重拍A f0 标题 / f30 公式 / 重拍B f60 四行数值 / f90 收束小字 */
export const Scene8: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const head = pop(f, 0, fps, 28);
  const formula = soft(f, 30, 20);
  const tail = soft(f, 90, 18);

  return (
    <AbsoluteFill style={{fontFamily: FONT}}>
      <Backdrop tone="cool" />

      <div
        style={{
          position: 'absolute',
          left: PAD,
          top: 196,
          opacity: head,
          transform: `translateY(${(1 - head) * 28}px)`,
        }}
      >
        <div style={{fontFamily: MONO, fontSize: 22, letterSpacing: 5, color: C.amber, marginBottom: 14}}>
          真相 ② / 数学
        </div>
        <div style={{fontSize: 66, fontWeight: 800, lineHeight: 1.32, color: C.ink}}>
          <div>变量不是概率，</div>
          <div style={{color: C.amber}}>是次数。</div>
        </div>
        <div
          style={{
            fontFamily: MONO,
            fontSize: 32,
            color: C.teal,
            marginTop: 34,
            letterSpacing: 1,
            opacity: formula,
            transform: `translateY(${(1 - formula) * 14}px)`,
          }}
        >
          P(至少 1 次) = 1 − (1 − p)ⁿ
        </div>
        <div style={{fontSize: 22, color: C.inkDim, marginTop: 18, opacity: formula}}>
          单次 p = 1%，每次独立；n 是重复次数
        </div>
      </div>

      {/* 右侧：累积概率四行 + 条形 */}
      <div style={{position: 'absolute', right: 160, top: 190, width: 820}}>
        <div
          style={{
            fontFamily: MONO,
            fontSize: 19,
            letterSpacing: 3,
            color: C.inkDim,
            textAlign: 'right',
            marginBottom: 22,
          }}
        >
          n 次重复 → 至少错一次的概率
        </div>
        {ROWS.map((r, i) => {
          const delay = [0, 15, 30, 60][i];
          const p = pop(f, delay, fps, 28);
          const bar = progress(f, delay, 40) * r.w * 480;
          return (
            <div
              key={r.n}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 20,
                marginBottom: 26,
                opacity: p,
                transform: `translateX(${(1 - p) * 40}px)`,
              }}
            >
              <div style={{fontFamily: MONO, fontSize: 28, color: C.inkSoft, width: 92, textAlign: 'right'}}>
                n={r.n}
              </div>
              <div style={{width: 480, height: 14, borderRadius: 7, background: C.lineSoft, overflow: 'hidden'}}>
                <div
                  style={{
                    width: Math.max(6, bar),
                    height: 14,
                    borderRadius: 7,
                    background: i === 3 ? C.amber : C.teal,
                    boxShadow: `0 0 18px ${i === 3 ? C.amber : C.teal}66`,
                  }}
                />
              </div>
              <div
                style={{
                  fontFamily: MONO,
                  fontSize: 30,
                  fontWeight: 700,
                  color: i === 3 ? C.amber : C.ink,
                  width: 190,
                  textAlign: 'right',
                }}
              >
                {r.p}
              </div>
            </div>
          );
        })}
      </div>

      <div
        style={{
          position: 'absolute',
          left: PAD,
          top: 690,
          opacity: tail,
          transform: `translateY(${(1 - tail) * 14}px)`,
          fontSize: 24,
          color: C.inkSoft,
          letterSpacing: 1,
        }}
      >
        单次 1% 看着很小，重复 1000 次几乎必然中招 —— <span style={{color: C.inkDim}}>概率没变大，是机会变多了。</span>
      </div>
    </AbsoluteFill>
  );
};
