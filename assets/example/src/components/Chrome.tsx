import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {soft} from '../anim';
import {C, FONT, MONO, PAD, PORTRAIT} from '../theme';
import META from '../../content/meta.json';

/** 每个场景统一的页眉 / 页脚（编号、分节线、全片分段进度）
 *  横屏按 1920×1080 原版式；竖屏按 PORTRAIT 参数重排到 1080×1920 的全屏坐标。 */
export const Chrome: React.FC<{kicker: string; index: number; total?: number}> = ({
  kicker,
  index,
  total = 5,
}) => {
  const f = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const portrait = height > width;
  const o = soft(f, 0, 12);

  const pad = portrait ? PORTRAIT.padX : PAD;
  const headY = portrait ? PORTRAIT.brandY : 66;
  const ruleY = portrait ? PORTRAIT.ruleY : 118;
  const brandSize = portrait ? 26 : 22;
  const kickSize = portrait ? 23 : 20;
  const idxSize = portrait ? 23 : 20;
  const barBottom = portrait ? PORTRAIT.barBottom : 54;
  const barH = portrait ? 4 : 3;
  const barGap = portrait ? 6 : 8;

  return (
    <div style={{opacity: o, fontFamily: FONT}}>
      <div
        style={{
          position: 'absolute',
          left: pad,
          top: headY,
          display: 'flex',
          alignItems: 'baseline',
          gap: portrait ? 14 : 18,
        }}
      >
        <span
          style={{
            fontFamily: MONO,
            fontSize: brandSize,
            letterSpacing: portrait ? 3 : 5,
            color: C.amber,
            fontWeight: 700,
          }}
        >
          {META.brand}
        </span>
        <span style={{fontSize: kickSize, letterSpacing: portrait ? 2 : 3, color: C.inkDim}}>
          / {kicker}
        </span>
      </div>
      {/* 竖屏：底部海报区已有大期号，右上编号冗余且会挤到长分节标题，故隐藏；
          横屏保留原版式，逐字不动 */}
      {portrait ? null : (
        <div
          style={{
            position: 'absolute',
            right: pad,
            top: headY,
            fontFamily: MONO,
            fontSize: idxSize,
            letterSpacing: 3,
            color: C.inkDim,
          }}
        >
          {String(index).padStart(2, '0')} / {String(total).padStart(2, '0')}
        </div>
      )}
      <div
        style={{
          position: 'absolute',
          left: pad,
          right: pad,
          top: ruleY,
          height: 1,
          background: C.line,
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: pad,
          right: pad,
          bottom: barBottom,
          display: 'flex',
          gap: barGap,
        }}
      >
        {Array.from({length: total}, (_, i) => i + 1).map((i) => (
          <div
            key={i}
            style={{
              height: barH,
              flex: 1,
              borderRadius: 2,
              background: i <= index ? C.amber : C.lineSoft,
            }}
          />
        ))}
      </div>
    </div>
  );
};
