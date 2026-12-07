import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {pop, progress, soft} from '../anim';
import {Backdrop} from '../components/Backdrop';
import {C, FONT, MONO, PAD} from '../theme';

const MYTHS = [
  '宇宙在针对我，倒霉是命中注定',
  '概率论被推翻了，小概率必然发生',
  '反正一定会出错，那就躺平吧',
];

/** S12 · 44.00–48.00s（2 小节）：真相④ 用法 · 先破三个误读。
 *  重拍A f0 三条砸下 / f30 划① / 重拍B f60 划② / f90 划③ + 正解卡落定 */
export const Scene12: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const head = pop(f, 0, fps, 26);
  const answer = pop(f, 60, fps, 24); // 正解卡落重拍B，留 2s 完整阅读

  return (
    <AbsoluteFill style={{fontFamily: FONT}}>
      <Backdrop tone="cool" />

      <div
        style={{
          position: 'absolute',
          left: PAD,
          top: 158,
          opacity: head,
          transform: `translateY(${(1 - head) * 24}px)`,
        }}
      >
        <div style={{fontFamily: MONO, fontSize: 22, letterSpacing: 5, color: C.amber, marginBottom: 10}}>
          真相 ④ / 破误读
        </div>
        <div style={{fontSize: 58, fontWeight: 800, color: C.ink}}>它最常被误读成的三句话</div>
      </div>

      {MYTHS.map((m, i) => {
        const p = pop(f, 0, fps, 26);
        const strike = progress(f, 30 + i * 30, 22);
        const top = 290 + i * 116;
        return (
          <div
            key={m}
            style={{
              position: 'absolute',
              left: PAD,
              top,
              width: 1500,
              display: 'flex',
              alignItems: 'center',
              gap: 26,
              opacity: p * (strike > 0.6 ? 0.55 : 1),
            }}
          >
            <div
              style={{
                fontFamily: MONO,
                fontSize: 38,
                color: C.amber,
                width: 46,
                textAlign: 'center',
                opacity: 0.9,
              }}
            >
              ✗
            </div>
            <div style={{position: 'relative', fontSize: 40, fontWeight: 600, color: C.inkSoft}}>
              {m}
              <div
                style={{
                  position: 'absolute',
                  left: 0,
                  top: '52%',
                  height: 4,
                  width: `${strike * 100}%`,
                  borderRadius: 2,
                  background: C.amber,
                  boxShadow: `0 0 16px ${C.amber}77`,
                }}
              />
            </div>
          </div>
        );
      })}

      {/* 正解卡：f90 落定 */}
      <div
        style={{
          position: 'absolute',
          left: PAD,
          top: 654,
          width: 1680,
          height: 132,
          borderRadius: 16,
          background: 'rgba(245,166,91,0.10)',
          border: `2px solid ${C.amber}`,
          boxSizing: 'border-box',
          padding: '22px 34px',
          opacity: answer,
          transform: `translateY(${(1 - answer) * 28}px)`,
          display: 'flex',
          alignItems: 'center',
          gap: 30,
        }}
      >
        <div style={{fontFamily: MONO, fontSize: 20, letterSpacing: 4, color: C.amber}}>正解</div>
        <div style={{width: 2, height: 74, background: C.line}} />
        <div>
          <div style={{fontSize: 34, fontWeight: 700, color: C.ink}}>它的真实身份：一条工程安全启发式</div>
          <div style={{fontSize: 21, color: C.inkSoft, marginTop: 6}}>
            不预测「会不会出事」，而是提醒你「先假设它会，然后提前设防」
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
