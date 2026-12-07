import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {pop, progress, soft} from '../anim';
import {Backdrop} from '../components/Backdrop';
import {Toast} from '../components/Toast';
import {C, FONT, MONO, PAD} from '../theme';

/** S11 · 40.00–44.00s（2 小节）：真相③ 心理 · 破题。
 *  重拍A f0 吐司落地 / f30 物理原因 / 重拍B f60 「越怕越来」高亮 / f90 收束 */
export const Scene11: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const fall = progress(f, 0, 40);
  const note = soft(f, 30, 20);
  const hl = pop(f, 60, fps, 28);
  const tail = soft(f, 90, 18);

  return (
    <AbsoluteFill style={{fontFamily: FONT}}>
      <Backdrop tone="warm" />

      {/* 左：吐司下落的物理原因 */}
      <div style={{position: 'absolute', left: PAD, top: 168, fontSize: 26, color: C.inkDim, letterSpacing: 2}}>
        有些「倒霉」，其实有物理原因
      </div>
      <div
        style={{
          position: 'absolute',
          left: 210,
          top: 250,
          transform: `translateY(${interpolate(fall, [0, 1], [-230, 0])}px) rotate(${interpolate(fall, [0, 1], [-14, 5])}deg)`,
          filter: 'drop-shadow(0 20px 30px rgba(0,0,0,0.55))',
        }}
      >
        <Toast size={250} jamDown={fall > 0.55} />
      </div>
      <div style={{position: 'absolute', left: 150, top: 512, width: 480, height: 3, background: C.line}} />
      <div
        style={{
          position: 'absolute',
          left: 150,
          top: 540,
          width: 480,
          fontSize: 22,
          lineHeight: 1.7,
          color: C.inkSoft,
          opacity: note,
          transform: `translateY(${(1 - note) * 14}px)`,
        }}
      >
        从餐桌高度掉落，通常只来得及翻半圈；
        <br />
        果酱面本来朝上，落地自然朝下。
      </div>

      {/* 右：注意力筛选 */}
      <div style={{position: 'absolute', left: 790, top: 196, width: 950}}>
        <div
          style={{
            fontSize: 82,
            fontWeight: 800,
            color: C.ink,
            opacity: hl,
            transform: `translateY(${(1 - hl) * 30}px)`,
          }}
        >
          「越怕越来」
        </div>
        <div
          style={{
            fontSize: 40,
            fontWeight: 700,
            color: C.amber,
            opacity: hl,
            marginTop: 6,
            letterSpacing: 1,
          }}
        >
          是注意力筛选，不是命运针对你
        </div>

        <div style={{marginTop: 44, opacity: note}}>
          {[
            '一旦开始担心，你就只统计坏事，顺利的全被过滤掉；',
            '概率说的是「足够多次里」，不是「下一次一定」。',
          ].map((t, i) => (
            <div
              key={i}
              style={{
                display: 'flex',
                gap: 16,
                alignItems: 'flex-start',
                fontSize: 25,
                lineHeight: 1.7,
                color: C.inkSoft,
                marginBottom: 20,
              }}
            >
              <span style={{color: C.teal, fontFamily: MONO}}>0{i + 1}</span>
              <span>{t}</span>
            </div>
          ))}
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          left: PAD,
          right: PAD,
          top: 712,
          height: 2,
          background: `linear-gradient(90deg, ${C.amber}, transparent)`,
          opacity: tail,
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: PAD,
          top: 726,
          fontSize: 23,
          color: C.inkDim,
          opacity: tail,
          letterSpacing: 1,
        }}
      >
        把「感觉」和「概率」分开，墨菲定律就不再神秘
      </div>
    </AbsoluteFill>
  );
};
