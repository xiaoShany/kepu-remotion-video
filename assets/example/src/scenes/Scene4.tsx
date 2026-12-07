import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {pop, soft} from '../anim';
import {Backdrop} from '../components/Backdrop';
import {Toast} from '../components/Toast';
import {C, FONT, MONO} from '../theme';

const Icon: React.FC<{kind: string}> = ({kind}) => {
  if (kind === 'toast') return <Toast size={120} />;
  if (kind === 'queue')
    return (
      <svg width="120" height="120" viewBox="0 0 120 120">
        {[26, 56, 86].map((y, i) => (
          <g key={y}>
            <rect x="10" y={y} width="88" height="9" rx="4.5" fill={i === 1 ? C.amber : C.inkDim} opacity={i === 1 ? 1 : 0.45} />
            <circle cx="108" cy={y + 4.5} r="5" fill={i === 1 ? C.amber : C.inkDim} opacity={i === 1 ? 1 : 0.45} />
          </g>
        ))}
      </svg>
    );
  return (
    <svg width="120" height="120" viewBox="0 0 120 120">
      <circle cx="52" cy="50" r="30" fill="none" stroke={C.inkSoft} strokeWidth="9" opacity="0.8" />
      <line x1="74" y1="72" x2="104" y2="102" stroke={C.amber} strokeWidth="11" strokeLinecap="round" />
      <circle cx="52" cy="50" r="7" fill={C.amber} />
    </svg>
  );
};

const CARDS = [
  {no: '01', title: '面包', lines: ['涂果酱那面', '总是先着地'], icon: 'toast'},
  {no: '02', title: '排队', lines: ['隔壁那一队', '永远动得更快'], icon: 'queue'},
  {no: '03', title: '找东西', lines: ['翻遍全屋', '它就在原地'], icon: 'search'},
];

/** S4 · 12.00–16.00s（2 小节）：三张生活卡片落在 f0 / f30 / f60（重拍B），f90 收束 */
export const Scene4: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const tail = soft(f, 90, 18);

  return (
    <AbsoluteFill style={{fontFamily: FONT}}>
      <Backdrop tone="cool" />

      <div style={{position: 'absolute', left: 160, top: 178, fontSize: 30, letterSpacing: 4, color: C.inkDim}}>
        你一定遇到过
      </div>

      {CARDS.map((c, i) => {
        const p = pop(f, i * 30, fps, 30);
        const floatY = Math.sin((f + i * 22) / 30) * 4;
        return (
          <div
            key={c.no}
            style={{
              position: 'absolute',
              left: 160 + i * 560,
              top: 250,
              width: 500,
              height: 400,
              borderRadius: 20,
              background: C.panel,
              border: `1px solid ${C.line}`,
              boxSizing: 'border-box',
              padding: 34,
              opacity: p,
              transform: `translateY(${(1 - p) * 60 + floatY}px) scale(${0.88 + 0.12 * p})`,
              boxShadow: `0 22px 60px ${C.shadow}`,
            }}
          >
            <div style={{fontFamily: MONO, fontSize: 20, letterSpacing: 4, color: C.amber}}>
              {c.no}
            </div>
            <div style={{height: 130, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
              <Icon kind={c.icon} />
            </div>
            <div style={{fontSize: 40, fontWeight: 700, color: C.ink, marginBottom: 10}}>
              {c.title}
            </div>
            <div style={{fontSize: 25, lineHeight: 1.5, color: C.inkSoft}}>
              {c.lines[0]}
              <br />
              {c.lines[1]}
            </div>
          </div>
        );
      })}

      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 690,
          textAlign: 'center',
          fontSize: 29,
          letterSpacing: 2,
          color: C.inkSoft,
          opacity: tail,
          transform: `translateY(${(1 - tail) * 16}px)`,
        }}
      >
        不是运气差，只是你只记住了「刚好倒霉」的那几次
      </div>
    </AbsoluteFill>
  );
};
