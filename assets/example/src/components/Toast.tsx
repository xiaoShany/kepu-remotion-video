import React, {useId} from 'react';

/** 墨菲定律的视觉母题：涂了果酱的吐司。jamDown=true 表示果酱面朝下落地 */
export const Toast: React.FC<{
  size?: number;
  jamDown?: boolean;
  style?: React.CSSProperties;
}> = ({size = 200, jamDown = false, style}) => {
  const uid = useId().replace(/:/g, '');
  const bread = `bread-${uid}`;
  const jam = `jam-${uid}`;
  return (
    <svg width={size} height={size} viewBox="0 0 200 200" style={style}>
      <defs>
        <linearGradient id={bread} x1="0" y1="0" x2="0.2" y2="1">
          <stop offset="0%" stopColor="#EEC07C" />
          <stop offset="100%" stopColor="#C58A46" />
        </linearGradient>
        <linearGradient id={jam} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFC880" />
          <stop offset="55%" stopColor="#F5A65B" />
          <stop offset="100%" stopColor="#D9702C" />
        </linearGradient>
      </defs>
      <g transform={jamDown ? 'translate(0,200) scale(1,-1)' : undefined}>
        {/* 烤边 */}
        <path
          d="M24 94 C24 40 54 20 100 20 C146 20 176 40 176 94 L176 158 Q176 182 152 182 L48 182 Q24 182 24 158 Z"
          fill="#8E5C2D"
        />
        {/* 面包体 */}
        <path
          d="M31 92 C31 46 58 27 100 27 C142 27 169 46 169 92 L169 156 Q169 175 150 175 L50 175 Q31 175 31 156 Z"
          fill={`url(#${bread})`}
        />
        {/* 果酱 */}
        <path
          d="M45 98 C45 64 66 48 100 48 C134 48 155 64 155 98 L155 149 Q155 161 143 161 L57 161 Q45 161 45 149 Z"
          fill={`url(#${jam})`}
        />
        {/* 果酱高光 */}
        <path
          d="M58 92 C58 70 72 60 96 58 C74 62 62 76 60 100 Z"
          fill="#FFE3B8"
          opacity="0.55"
        />
        {/* 面包气孔 */}
        <circle cx="39" cy="120" r="2.4" fill="#B27C40" opacity="0.7" />
        <circle cx="161" cy="132" r="2" fill="#B27C40" opacity="0.7" />
        <circle cx="44" cy="158" r="1.8" fill="#B27C40" opacity="0.7" />
      </g>
    </svg>
  );
};

/** 落地后摊开的果酱 */
export const JamSplat: React.FC<{width?: number; style?: React.CSSProperties}> = ({
  width = 300,
  style,
}) => (
  <svg width={width} height={width * 0.28} viewBox="0 0 300 84" style={style}>
    <path
      d="M8 60 C26 30 54 24 78 38 C96 12 138 8 158 34 C186 18 226 24 244 44 C266 34 288 44 294 62 C268 78 42 80 8 60 Z"
      fill="#E07B32"
      opacity="0.9"
    />
    <circle cx="34" cy="72" r="6" fill="#E07B32" opacity="0.85" />
    <circle cx="272" cy="70" r="5" fill="#E07B32" opacity="0.85" />
    <circle cx="246" cy="20" r="3.5" fill="#F5A65B" opacity="0.8" />
  </svg>
);
