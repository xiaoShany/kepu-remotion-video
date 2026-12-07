import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {pop} from '../anim';
import {C, FONT, MONO, SUBTITLE_Y} from '../theme';

/** 中文字幕条：写完整知识点原句，与男声旁白形成声画互补，随重拍切换 */
export const Subtitle: React.FC<{text: string; index: number; total?: number}> = ({
  text,
  index,
  total = 5,
}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = pop(f, 0, fps, 24);
  // 长句自动收字号，保证 1920 宽内单行不溢出
  const fontSize = text.length > 30 ? 34 : text.length > 26 ? 38 : 43;
  return (
    <div
      style={{
        position: 'absolute',
        top: SUBTITLE_Y,
        left: 0,
        right: 0,
        display: 'flex',
        justifyContent: 'center',
        opacity: p,
        transform: `translateY(${(1 - p) * 20}px)`,
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 26,
          background: 'rgba(6,12,18,0.80)',
          border: `1px solid ${C.line}`,
          borderRadius: 14,
          padding: '18px 38px',
          boxShadow: `0 16px 48px ${C.shadow}`,
        }}
      >
        <div style={{width: 5, height: 46, background: C.amber, borderRadius: 3}} />
        <span
          style={{
            fontFamily: FONT,
            fontSize,
            fontWeight: 600,
            color: C.ink,
            letterSpacing: 1.2,
            whiteSpace: 'nowrap',
          }}
        >
          {text}
        </span>
        <span
          style={{
            fontFamily: MONO,
            fontSize: 16,
            color: C.inkDim,
            marginLeft: 10,
          }}
        >
          {String(index).padStart(2, '0')}/{String(total).padStart(2, '0')}
        </span>
      </div>
    </div>
  );
};
