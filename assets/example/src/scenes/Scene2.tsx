import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {pop, progress, soft} from '../anim';
import {Backdrop} from '../components/Backdrop';
import {JamSplat, Toast} from '../components/Toast';
import {C, FONT, MONO, PAD} from '../theme';

/** S2 · 4.00–8.00s（2 小节）：核心定义 + 两处关键词高亮 + 果酱面落地。
 *  重拍A f0 定义 / f30 高亮① / 重拍B f60 高亮②+落地 / f90 署名 */
export const Scene2: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p0 = pop(f, 0, fps, 28);
  const hl1 = progress(f, 30, 20);
  const hl2 = progress(f, 60, 20);

  const fall = progress(f, 40, 20); // f40→f60，落地命中重拍B 的木梆
  const jam = soft(f, 60, 16);
  const breathe = 1 + Math.sin(f / 34) * 0.012; // 定义句极缓呼吸，避免 4s 死板

  const Hl: React.FC<{children: React.ReactNode; width: number}> = ({children, width}) => (
    <span style={{position: 'relative', color: C.amber, whiteSpace: 'nowrap'}}>
      {children}
      <span
        style={{
          position: 'absolute',
          left: 0,
          bottom: -8,
          height: 6,
          width: `${width * 100}%`,
          borderRadius: 3,
          background: C.amber,
          boxShadow: `0 0 18px ${C.amber}88`,
        }}
      />
    </span>
  );

  return (
    <AbsoluteFill style={{fontFamily: FONT}}>
      <Backdrop tone="warm" />

      <div
        style={{
          position: 'absolute',
          left: 72,
          top: 150,
          fontSize: 320,
          lineHeight: 1,
          color: C.amber,
          opacity: 0.10,
          fontWeight: 800,
        }}
      >
        “
      </div>

      <div
        style={{
          position: 'absolute',
          left: PAD,
          top: 250,
          fontSize: 86,
          fontWeight: 700,
          lineHeight: 1.62,
          color: C.ink,
          opacity: p0,
          transform: `translateY(${(1 - p0) * 34}px) scale(${breathe})`,
        }}
      >
        <div>
          凡是 <Hl width={hl1}>可能出错</Hl> 的事，
        </div>
        <div>
          就 <Hl width={hl2}>一定会</Hl> 出错。
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          left: PAD,
          top: 570,
          fontFamily: MONO,
          fontSize: 21,
          letterSpacing: 2,
          color: C.inkDim,
          opacity: soft(f, 90, 18),
        }}
      >
        — EDWARD A. MURPHY, 1949
      </div>

      {/* 果酱面朝下落地 */}
      <div
        style={{
          position: 'absolute',
          right: 200,
          top: 470,
          transform: `translateY(${interpolate(fall, [0, 1], [-300, 0])}px) rotate(${interpolate(fall, [0, 1], [-16, 6])}deg)`,
          filter: 'drop-shadow(0 18px 26px rgba(0,0,0,0.6))',
        }}
      >
        <Toast size={240} jamDown={fall > 0.55} />
      </div>
      <div
        style={{
          position: 'absolute',
          right: 178,
          top: 682,
          opacity: jam,
          transform: `scaleX(${0.3 + jam * 0.7})`,
        }}
      >
        <JamSplat width={290} />
      </div>
    </AbsoluteFill>
  );
};
