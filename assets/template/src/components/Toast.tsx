import React from 'react';
import {C} from '../theme';

/**
 * 【内容层 · 必须按主题重写】视觉母题组件
 *
 * 文件名固定为 Toast.tsx、props 固定为 {size?, jamDown?, style?}，
 * 是为了让 15 个场景组件的 import 不用改。内容换成该主题的具象图形
 * （例：墨菲定律 = 果酱吐司，熵增定律 = 逐渐散开的粒子，奥卡姆剃刀 = 剃刀）。
 * jamDown 语义统一为「母题的翻转 / 失败态」，用于表现「出事」的那一瞬。
 */
export const Toast: React.FC<{
  size?: number;
  jamDown?: boolean;
  style?: React.CSSProperties;
}> = ({size = 200, jamDown = false, style}) => (
  <svg width={size} height={size} viewBox="0 0 200 200" style={style}>
    <g transform={jamDown ? 'translate(0,200) scale(1,-1)' : undefined}>
      <circle cx="100" cy="100" r="74" fill="none" stroke={C.lineSoft} strokeWidth="3" />
      <circle cx="100" cy="100" r="58" fill="none" stroke={C.teal} strokeWidth="2" opacity="0.6" />
      <circle cx="100" cy="100" r="26" fill={C.amber} />
      <circle cx="100" cy="100" r="10" fill={C.bg} />
      <path d="M100 8 L100 34 M100 166 L100 192 M8 100 L34 100 M166 100 L192 100"
            stroke={C.amber} strokeWidth="3" strokeLinecap="round" opacity="0.8" />
    </g>
  </svg>
);
