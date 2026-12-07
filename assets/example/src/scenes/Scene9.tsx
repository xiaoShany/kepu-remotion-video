import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {pop, soft} from '../anim';
import {Backdrop} from '../components/Backdrop';
import {C, FONT, MONO, PAD} from '../theme';

const CASES = [
  {p: '1%', out: '63.4%', note: '几乎必中'},
  {p: '0.1%', out: '9.5%', note: '仍有风险'},
  {p: '0.01%', out: '≈1.0%', note: '才压到 1%'},
];

/** S9 · 32.00–36.00s（2 小节）：真相② 数学 · 反推单次失败率。
 *  重拍A f0 结论砸下 / f30 三档对比 / 重拍B f60 1/10000 定格 / f90 引出工程章节 */
export const Scene9: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const head = pop(f, 0, fps, 26);
  const big = pop(f, 60, fps, 30);
  const tail = soft(f, 90, 18);
  const breathe = 1 + Math.sin(f / 34) * 0.012;

  return (
    <AbsoluteFill style={{fontFamily: FONT}}>
      <Backdrop tone="deep" />

      <div
        style={{
          position: 'absolute',
          left: PAD,
          top: 170,
          opacity: head,
          transform: `translateY(${(1 - head) * 24}px)`,
        }}
      >
        <div style={{fontFamily: MONO, fontSize: 22, letterSpacing: 5, color: C.amber, marginBottom: 10}}>
          真相 ② / 反推
        </div>
        <div style={{fontSize: 56, fontWeight: 800, color: C.ink}}>别练运气，去降低单次失败率</div>
      </div>

      {/* 三档对比 */}
      <div style={{position: 'absolute', left: PAD, top: 300, display: 'flex', gap: 24}}>
        {CASES.map((c, i) => {
          const p = pop(f, 30 + i * 10, fps, 28);
          const hot = i === 2;
          return (
            <div
              key={c.p}
              style={{
                width: 330,
                height: 176,
                borderRadius: 16,
                background: C.panel,
                border: `1px solid ${hot ? C.amber : C.line}`,
                boxSizing: 'border-box',
                padding: 26,
                opacity: p,
                transform: `translateY(${(1 - p) * 40}px)`,
              }}
            >
              <div style={{fontFamily: MONO, fontSize: 19, letterSpacing: 2, color: C.inkDim}}>单次 p = {c.p}</div>
              <div
                style={{
                  fontFamily: MONO,
                  fontSize: 44,
                  fontWeight: 700,
                  color: hot ? C.amber : C.ink,
                  marginTop: 10,
                }}
              >
                {c.out}
              </div>
              <div style={{fontSize: 20, color: C.inkSoft, marginTop: 6}}>{c.note} · n=100 次</div>
            </div>
          );
        })}
      </div>

      {/* 中央结论：重拍B 定格 */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 520,
          textAlign: 'center',
          opacity: big,
          transform: `scale(${interpolate(big, [0, 1], [0.82, 1]) * breathe})`,
        }}
      >
        <div style={{fontFamily: MONO, fontSize: 24, letterSpacing: 6, color: C.inkDim, marginBottom: 10}}>
          单次风险上限
        </div>
        <div
          style={{
            fontFamily: MONO,
            fontSize: 128,
            fontWeight: 800,
            color: C.amber,
            letterSpacing: -2,
            textShadow: `0 0 70px ${C.amber}44`,
          }}
        >
          1 / 10000
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 720,
          textAlign: 'center',
          opacity: tail,
          transform: `translateY(${(1 - tail) * 14}px)`,
          fontSize: 25,
          color: C.inkSoft,
          letterSpacing: 2,
        }}
      >
        所以工程上不靠「小心一点」，而是让错误根本发生不了 <span style={{color: C.amber}}>→ 四个招式</span>
      </div>
    </AbsoluteFill>
  );
};
