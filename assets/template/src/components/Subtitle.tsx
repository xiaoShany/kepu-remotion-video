import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {pop} from '../anim';
import {C, FONT, MONO, SUBTITLE_Y, PORTRAIT} from '../theme';

/** 中文字幕条：写完整知识点原句，与男声旁白形成声画互补，随重拍切换。
 *
 *  横屏与竖屏是两套完全独立的 JSX：横屏分支逐字保留原实现（不共用样式对象），
 *  避免为竖屏新增的属性（lineHeight / 折行 / 弹性布局）反向影响已验证的横屏成片。 */
export const Subtitle: React.FC<{text: string; index: number; total?: number}> = ({
  text,
  index,
  total = 5,
}) => {
  const f = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const portrait = height > width;
  const p = pop(f, 0, fps, 24);

  // ---------------- 横屏 1920×1080：单行不折行 ----------------
  if (!portrait) {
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
  }

  // ---------------- 竖屏 1080×1920：长句折两行 + 原定字号（用户指定，勿放大） ----------------
  const fontSize = text.length > 26 ? 43 : text.length > 20 ? 47 : 52;
  return (
    <div
      style={{
        position: 'absolute',
        top: PORTRAIT.subY,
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
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          gap: 20,
          maxWidth: PORTRAIT.subMaxW,
          background: 'rgba(6,12,18,0.80)',
          border: `1px solid ${C.line}`,
          borderRadius: 14,
          padding: '22px 34px',
          boxShadow: `0 16px 48px ${C.shadow}`,
        }}
      >
        <div
          style={{
            width: 5,
            alignSelf: 'stretch',
            flex: 'none',
            background: C.amber,
            borderRadius: 3,
          }}
        />
        <span
          style={{
            fontFamily: FONT,
            fontSize,
            fontWeight: 600,
            color: C.ink,
            letterSpacing: 0.6,
            lineHeight: 1.45,
            flex: 1,
            minWidth: 0,
            textWrap: 'balance',
          }}
        >
          {text}
        </span>
        <span
          style={{
            position: 'absolute',
            right: 34,
            bottom: 22,
            fontFamily: MONO,
            fontSize: 17,
            color: C.inkDim,
          }}
        >
          {String(index).padStart(2, '0')}/{String(total).padStart(2, '0')}
        </span>
      </div>
    </div>
  );
};
