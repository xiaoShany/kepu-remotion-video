import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {pop, progress, soft} from '../anim';
import {Backdrop} from '../components/Backdrop';
import {Toast} from '../components/Toast';
import {C, FONT, MONO, PAD} from '../theme';

/** S15 · 56.00–60.00s（2 小节）：结语 · 收束。
 *  重拍A f0 终章定格 / f30 核心句 / 重拍B f60 光带 + 竖琴 / f90 片尾卡与镲片收束 */
export const Scene15: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const l1 = pop(f, 0, fps, 28);
  const l2 = pop(f, 30, fps, 30);
  const beam = progress(f, 60, 30);
  const tail = soft(f, 60, 18); // 结语两行落重拍B，留 2s 完整阅读
  const floatY = Math.sin(f / 28) * 8;

  return (
    <AbsoluteFill style={{fontFamily: FONT}}>
      <Backdrop tone="warm" />

      <div
        style={{
          position: 'absolute',
          left: PAD,
          top: 150,
          fontFamily: MONO,
          fontSize: 21,
          letterSpacing: 6,
          color: C.inkDim,
          opacity: l1,
        }}
      >
        MURPHY'S LAW / 1949 → 2026
      </div>

      <div style={{position: 'absolute', left: PAD, top: 226}}>
        <div
          style={{
            fontSize: 82,
            fontWeight: 800,
            color: C.ink,
            lineHeight: 1.36,
            opacity: l1,
            transform: `translateY(${(1 - l1) * 30}px)`,
          }}
        >
          别赌它不会发生，
        </div>
        <div
          style={{
            fontSize: 82,
            fontWeight: 800,
            color: C.amber,
            lineHeight: 1.36,
            opacity: l2,
            transform: `translateY(${(1 - l2) * 30}px)`,
            textShadow: `0 0 60px ${C.amber}33`,
          }}
        >
          假设它会，然后设防。
        </div>
      </div>

      {/* 果酱吐司母题回扣 */}
      <div
        style={{
          position: 'absolute',
          right: 210,
          top: 250,
          transform: `translateY(${floatY}px) rotate(${Math.sin(f / 40) * 5}deg)`,
          filter: 'drop-shadow(0 24px 36px rgba(0,0,0,0.55))',
          opacity: l2,
        }}
      >
        <Toast size={230} />
      </div>

      {/* 重拍B：上行光带 */}
      <div
        style={{
          position: 'absolute',
          left: PAD,
          top: 604,
          width: 1680 * beam,
          height: 4,
          borderRadius: 2,
          background: `linear-gradient(90deg, ${C.amber}, ${C.teal})`,
          boxShadow: `0 0 26px ${C.amber}77`,
        }}
      />

      <div
        style={{
          position: 'absolute',
          left: PAD,
          top: 640,
          fontSize: 30,
          color: C.inkSoft,
          opacity: tail,
          transform: `translateY(${(1 - tail) * 14}px)`,
          letterSpacing: 1,
        }}
      >
        墨菲定律真正的价值，不是预言不幸，
      </div>
      <div
        style={{
          position: 'absolute',
          left: PAD,
          top: 686,
          fontSize: 30,
          fontWeight: 700,
          color: C.ink,
          opacity: tail,
          letterSpacing: 1,
        }}
      >
        而是把「对失败的假设」提前写进设计里。
      </div>

      <div
        style={{
          position: 'absolute',
          right: PAD,
          top: 748,
          fontFamily: MONO,
          fontSize: 18,
          letterSpacing: 4,
          color: C.inkDim,
          opacity: tail,
        }}
      >
        END / 无配音 · 全中文字幕 · 120 BPM
      </div>
    </AbsoluteFill>
  );
};
