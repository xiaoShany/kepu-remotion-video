import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {pop, soft} from '../anim';
import {Backdrop} from '../components/Backdrop';
import {C, FONT, MONO, PAD} from '../theme';

const Icon: React.FC<{kind: number}> = ({kind}) => (
  <svg width="86" height="86" viewBox="0 0 86 86">
    {kind === 0 && (
      <>
        <rect x="12" y="26" width="42" height="34" rx="7" fill="none" stroke={C.amber} strokeWidth="5" />
        <path d="M54 36 L74 36 M54 50 L74 50" stroke={C.amber} strokeWidth="6" strokeLinecap="round" />
        <circle cx="26" cy="43" r="5" fill={C.amber} />
      </>
    )}
    {kind === 1 && (
      <>
        <rect x="10" y="26" width="30" height="34" rx="6" fill="rgba(245,166,91,0.18)" stroke={C.amber} strokeWidth="4" />
        <rect x="46" y="26" width="30" height="34" rx="6" fill="rgba(245,166,91,0.18)" stroke={C.amber} strokeWidth="4" />
        <path d="M40 43 L46 43" stroke={C.amber} strokeWidth="4" />
      </>
    )}
    {kind === 2 && (
      <>
        <rect x="18" y="14" width="50" height="60" rx="6" fill="none" stroke={C.amber} strokeWidth="4" />
        <path d="M29 32 L36 39 L48 26" stroke={C.amber} strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M29 52 L36 59 L48 46" stroke={C.amber} strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round" opacity="0.6" />
      </>
    )}
    {kind === 3 && (
      <>
        <circle cx="38" cy="38" r="22" fill="none" stroke={C.amber} strokeWidth="5" />
        <path d="M54 54 L72 72" stroke={C.amber} strokeWidth="7" strokeLinecap="round" />
        <path d="M38 27 L38 40 L48 45" stroke={C.amber} strokeWidth="4" fill="none" strokeLinecap="round" />
      </>
    )}
  </svg>
);

const METHODS = [
  {no: '01', name: '防呆', en: 'POKA-YOKE', desc: '让错误在物理上\n装不进去：不对称插头、唯一接口'},
  {no: '02', name: '冗余', en: 'REDUNDANCY', desc: '关键环节准备双份\n单点故障不再致命'},
  {no: '03', name: '检查清单', en: 'CHECKLIST', desc: '把记忆交给纸面\n逐项确认，不靠脑子'},
  {no: '04', name: '事前验尸', en: 'PRE-MORTEM', desc: '先假设已经失败\n再倒推可能的原因'},
];

/** S13 · 48.00–52.00s（2 小节）：真相④ 用法 · 工程四招。
 *  四张卡落在 f0 / f30 / f60 / f90，f90 附 1935 检查清单史实注释 */
export const Scene13: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const head = pop(f, 0, fps, 26);
  const tail = soft(f, 90, 18);

  return (
    <AbsoluteFill style={{fontFamily: FONT}}>
      <Backdrop tone="deep" />

      <div
        style={{
          position: 'absolute',
          left: PAD,
          top: 152,
          opacity: head,
          transform: `translateY(${(1 - head) * 22}px)`,
        }}
      >
        <div style={{fontFamily: MONO, fontSize: 22, letterSpacing: 5, color: C.amber, marginBottom: 8}}>
          真相 ④ / 工程四招
        </div>
        <div style={{fontSize: 56, fontWeight: 800, color: C.ink}}>不靠「小心」，靠设计</div>
      </div>

      {METHODS.map((m, i) => {
        const p = pop(f, [0, 15, 30, 60][i], fps, 30);
        const floatY = Math.sin((f + i * 18) / 30) * 4;
        return (
          <div
            key={m.no}
            style={{
              position: 'absolute',
              left: 144 + i * 414,
              top: 268,
              width: 390,
              height: 372,
              borderRadius: 18,
              background: C.panel,
              border: `1px solid ${C.line}`,
              boxSizing: 'border-box',
              padding: 28,
              opacity: p,
              transform: `translateY(${(1 - p) * 50 + floatY}px) scale(${0.9 + 0.1 * p})`,
              boxShadow: `0 22px 56px ${C.shadow}`,
            }}
          >
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
              <span style={{fontFamily: MONO, fontSize: 26, fontWeight: 700, color: C.amber}}>{m.no}</span>
              <span style={{fontFamily: MONO, fontSize: 13, letterSpacing: 2, color: C.inkDim}}>{m.en}</span>
            </div>
            <div style={{height: 100, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
              <Icon kind={i} />
            </div>
            <div style={{fontSize: 36, fontWeight: 700, color: C.ink, marginBottom: 12}}>{m.name}</div>
            <div style={{fontSize: 21, lineHeight: 1.65, color: C.inkSoft, whiteSpace: 'pre-line'}}>{m.desc}</div>
          </div>
        );
      })}

      <div
        style={{
          position: 'absolute',
          left: PAD,
          top: 686,
          opacity: tail,
          transform: `translateY(${(1 - tail) * 12}px)`,
          fontSize: 22,
          color: C.inkDim,
          letterSpacing: 1,
        }}
      >
        史实注脚：1935 年波音 Model 299 因起飞前忘记解除控制面锁而坠毁，试飞员由此编出第一批飞行检查清单。
      </div>
    </AbsoluteFill>
  );
};
