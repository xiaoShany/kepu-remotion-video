import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {C} from '../theme';

/** 统一底：墨蓝 + 细网格 + 光晕 + 暗角；warm 用于定义/来源场景 */
export const Backdrop: React.FC<{tone?: 'cool' | 'warm' | 'deep'}> = ({
  tone = 'cool',
}) => {
  const frame = useCurrentFrame();
  const drift = interpolate(frame, [0, 300], [0, 36], {
    extrapolateRight: 'clamp',
  });
  const base = tone === 'warm' ? C.bgWarm : tone === 'deep' ? C.bgDeep : C.bg;
  const glow =
    tone === 'warm' ? 'rgba(245,166,91,0.14)' : 'rgba(111,211,199,0.10)';

  return (
    <AbsoluteFill style={{backgroundColor: base}}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 72% 62% at ${tone === 'warm' ? 68 : 30}% 34%, ${glow} 0%, transparent 72%)`,
          transform: `translateY(${drift * 0.3}px)`,
        }}
      />
      <AbsoluteFill
        style={{
          backgroundImage: `linear-gradient(${C.lineSoft} 1px, transparent 1px), linear-gradient(90deg, ${C.lineSoft} 1px, transparent 1px)`,
          backgroundSize: '80px 80px',
          opacity: 0.55,
        }}
      />
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(ellipse 78% 78% at 50% 50%, transparent 38%, rgba(0,0,0,0.58) 100%)',
        }}
      />
    </AbsoluteFill>
  );
};
