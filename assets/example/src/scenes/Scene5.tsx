import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {pop, progress, soft} from '../anim';
import {Backdrop} from '../components/Backdrop';
import {C, FONT, MONO, PAD} from '../theme';

/** S5 · 16.00–20.00s（2 小节）：1949 来源卡 + 章节进度 + 片头收束钩子。
 *  重拍A f0 年代卡 / f30 原文 / 重拍B f60 章节条 / f90 光带与钩子 */
export const Scene5: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const year = pop(f, 0, fps, 32);
  const quote = soft(f, 30, 20);
  const chapters = progress(f, 60, 24);
  const beam = progress(f, 90, 26);
  const next = soft(f, 90, 20);

  return (
    <AbsoluteFill style={{fontFamily: FONT}}>
      <Backdrop tone="deep" />

      <div
        style={{
          position: 'absolute',
          left: PAD,
          top: 212,
          fontFamily: MONO,
          fontSize: 210,
          fontWeight: 800,
          lineHeight: 1,
          letterSpacing: -6,
          color: C.amber,
          opacity: year,
          transform: `translateY(${(1 - year) * 46}px) scale(${0.86 + 0.14 * year})`,
          textShadow: `0 0 60px ${C.amber}44`,
        }}
      >
        1949
      </div>

      <div
        style={{
          position: 'absolute',
          left: 720,
          top: 226,
          borderLeft: `3px solid ${C.amber}`,
          paddingLeft: 40,
          opacity: year,
        }}
      >
        <div style={{fontSize: 54, fontWeight: 700, color: C.ink}}>爱德华·墨菲</div>
        <div style={{fontFamily: MONO, fontSize: 22, letterSpacing: 2, color: C.inkDim, marginTop: 8}}>
          EDWARD A. MURPHY JR.
        </div>
        <div style={{width: 420, height: 1, background: C.line, margin: '26px 0'}} />
        <div style={{fontSize: 30, color: C.inkSoft, lineHeight: 1.7}}>
          美国空军 MX981 火箭滑车实验
          <br />
          传感器被全部装反，他由此说出那句话
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          left: PAD,
          top: 500,
          width: 1500,
          fontFamily: MONO,
          fontSize: 21,
          lineHeight: 1.7,
          fontStyle: 'italic',
          color: C.inkDim,
          opacity: quote,
        }}
      >
        "If there are two or more ways to do something, and one of them can result
        <br />
        in a catastrophe, then someone will do it."
      </div>

      {/* 章节进度：重拍B f60 */}
      <div style={{position: 'absolute', left: PAD, top: 632, display: 'flex', gap: 16}}>
        {['01 起源', '02 数学', '03 心理', '04 用法'].map((t, i) => (
          <div
            key={t}
            style={{
              padding: '12px 26px',
              borderRadius: 8,
              border: `1px solid ${i === 0 ? C.amber : C.line}`,
              background: i === 0 ? 'rgba(245,166,91,0.14)' : 'transparent',
              fontFamily: MONO,
              fontSize: 20,
              letterSpacing: 2,
              color: i === 0 ? C.amber : C.inkDim,
              opacity: chapters > i / 4 ? 1 : 0.25,
              transform: `translateY(${(1 - Math.min(1, chapters * 4 - i)) * 12}px)`,
            }}
          >
            {t}
          </div>
        ))}
      </div>

      {/* 上行光带 + 下集钩子：f90 */}
      <div
        style={{
          position: 'absolute',
          left: PAD,
          top: 742,
          width: 1680 * beam,
          height: 3,
          background: `linear-gradient(90deg, ${C.amber}, ${C.teal})`,
          boxShadow: `0 0 20px ${C.amber}77`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          right: PAD,
          top: 766,
          fontSize: 24,
          letterSpacing: 4,
          color: C.amber,
          opacity: next,
        }}
      >
        NEXT / 4 个真相 →
      </div>
    </AbsoluteFill>
  );
};
