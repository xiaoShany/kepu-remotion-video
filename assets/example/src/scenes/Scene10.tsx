import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {pop, soft} from '../anim';
import {Backdrop} from '../components/Backdrop';
import {C, FONT, MONO, PAD} from '../theme';

const BIASES = [
  {no: '01', name: '确认偏误', desc: '只收集「又应验了」的证据，\n自动忽略反例'},
  {no: '02', name: '选择性记忆', desc: '出事那天记得清清楚楚，\n顺利的九天全忘了'},
  {no: '03', name: '负面偏差', desc: '同等强度下，坏事\n在脑子里的权重更大'},
  {no: '04', name: '可得性启发', desc: '越鲜活、越容易想起，\n越以为它经常发生'},
];

/** S10 · 36.00–40.00s（2 小节）：真相③ 心理 · 大脑在帮你「验证」它。
 *  四张偏差卡落在 f0 / f30 / f60 / f90 四个事件簇，f90 收束小字 */
export const Scene10: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const head = pop(f, 0, fps, 28);
  const tail = soft(f, 90, 18);

  return (
    <AbsoluteFill style={{fontFamily: FONT}}>
      <Backdrop tone="cool" />

      <div
        style={{
          position: 'absolute',
          left: PAD,
          top: 160,
          opacity: head,
          transform: `translateY(${(1 - head) * 24}px)`,
        }}
      >
        <div style={{fontFamily: MONO, fontSize: 22, letterSpacing: 5, color: C.amber, marginBottom: 10}}>
          真相 ③ / 心理
        </div>
        <div style={{fontSize: 60, fontWeight: 800, color: C.ink}}>大脑在帮你「验证」它</div>
      </div>

      {BIASES.map((b, i) => {
        const p = pop(f, [0, 15, 30, 60][i], fps, 30);
        const floatY = Math.sin((f + i * 20) / 30) * 4;
        const left = 160 + (i % 2) * 820;
        const top = 272 + Math.floor(i / 2) * 216;
        return (
          <div
            key={b.no}
            style={{
              position: 'absolute',
              left,
              top,
              width: 780,
              height: 190,
              borderRadius: 16,
              background: C.panel,
              border: `1px solid ${C.line}`,
              boxSizing: 'border-box',
              padding: '24px 30px',
              display: 'flex',
              gap: 26,
              alignItems: 'center',
              opacity: p,
              transform: `translateY(${(1 - p) * 44 + floatY}px) scale(${0.92 + 0.08 * p})`,
              boxShadow: `0 20px 50px ${C.shadow}`,
            }}
          >
            <div
              style={{
                fontFamily: MONO,
                fontSize: 44,
                fontWeight: 800,
                color: C.amber,
                opacity: 0.85,
                width: 78,
              }}
            >
              {b.no}
            </div>
            <div style={{width: 1, height: 120, background: C.line}} />
            <div>
              <div style={{fontSize: 36, fontWeight: 700, color: C.ink, marginBottom: 8}}>{b.name}</div>
              <div style={{fontSize: 22, lineHeight: 1.6, color: C.inkSoft, whiteSpace: 'pre-line'}}>
                {b.desc}
              </div>
            </div>
          </div>
        );
      })}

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
        严格说，墨菲定律是一句格言，不是物理定律 —— <span style={{color: C.inkDim}}>「总是应验」的感觉，是记忆筛选的结果。</span>
      </div>
    </AbsoluteFill>
  );
};
