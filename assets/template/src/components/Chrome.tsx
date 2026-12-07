import React from 'react';
import {useCurrentFrame} from 'remotion';
import {soft} from '../anim';
import {C, FONT, MONO, PAD} from '../theme';

/** 每个场景统一的页眉 / 页脚（编号、分节线、全片分段进度） */
export const Chrome: React.FC<{kicker: string; index: number; total?: number}> = ({
  kicker,
  index,
  total = 5,
}) => {
  const f = useCurrentFrame();
  const o = soft(f, 0, 12);
  return (
    <div style={{opacity: o, fontFamily: FONT}}>
      <div
        style={{
          position: 'absolute',
          left: PAD,
          top: 66,
          display: 'flex',
          alignItems: 'baseline',
          gap: 18,
        }}
      >
        <span
          style={{
            fontFamily: MONO,
            fontSize: 22,
            letterSpacing: 5,
            color: C.amber,
            fontWeight: 700,
          }}
        >
          MURPHY'S LAW
        </span>
        <span style={{fontSize: 20, letterSpacing: 3, color: C.inkDim}}>
          / {kicker}
        </span>
      </div>
      <div
        style={{
          position: 'absolute',
          right: PAD,
          top: 66,
          fontFamily: MONO,
          fontSize: 20,
          letterSpacing: 3,
          color: C.inkDim,
        }}
      >
        {String(index).padStart(2, '0')} / {String(total).padStart(2, '0')}
      </div>
      <div
        style={{
          position: 'absolute',
          left: PAD,
          right: PAD,
          top: 118,
          height: 1,
          background: C.line,
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: PAD,
          right: PAD,
          bottom: 54,
          display: 'flex',
          gap: 8,
        }}
      >
        {Array.from({length: total}, (_, i) => i + 1).map((i) => (
          <div
            key={i}
            style={{
              height: 3,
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
