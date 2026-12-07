import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {pop, progress, soft} from '../anim';
import {Backdrop} from '../components/Backdrop';
import {C, FONT, MONO, PAD} from '../theme';

const ACTIONS = [
  {title: '备份', desc: '重要文件留两份，其中一份不在本机'},
  {title: '留缓冲', desc: '赶时间的事，多留 20% 的余量'},
  {title: '双提醒', desc: '关键节点设两个彼此独立的提醒'},
  {title: 'Plan B', desc: '动手前先想好「真出问题了怎么办」'},
];

/** S14 · 52.00–56.00s（2 小节）：真相④ 用法 · 日常四招。
 *  四行清单落在 f0 / f30 / f60 / f90，每行带勾选动画，f90 收束转场 */
export const Scene14: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const head = pop(f, 0, fps, 26);
  const tail = soft(f, 90, 18);

  return (
    <AbsoluteFill style={{fontFamily: FONT}}>
      <Backdrop tone="cool" />

      <div
        style={{
          position: 'absolute',
          left: PAD,
          top: 158,
          opacity: head,
          transform: `translateY(${(1 - head) * 22}px)`,
        }}
      >
        <div style={{fontFamily: MONO, fontSize: 22, letterSpacing: 5, color: C.amber, marginBottom: 10}}>
          真相 ④ / 日常四招
        </div>
        <div style={{fontSize: 56, fontWeight: 800, color: C.ink}}>
          把「一定会出错」翻译成 <span style={{color: C.amber}}>四个动作</span>
        </div>
      </div>

      {ACTIONS.map((a, i) => {
        const delay = [0, 15, 30, 60][i];
        const p = pop(f, delay, fps, 28);
        const check = progress(f, delay + 12, 18);
        const top = 290 + i * 108;
        return (
          <div
            key={a.title}
            style={{
              position: 'absolute',
              left: PAD,
              top,
              width: 1560,
              height: 92,
              borderRadius: 12,
              background: C.panel,
              border: `1px solid ${C.line}`,
              boxSizing: 'border-box',
              padding: '0 30px',
              display: 'flex',
              alignItems: 'center',
              gap: 26,
              opacity: p,
              transform: `translateX(${(1 - p) * -40}px)`,
            }}
          >
            <div
              style={{
                width: 38,
                height: 38,
                borderRadius: 9,
                border: `2px solid ${check > 0.5 ? C.amber : C.line}`,
                background: check > 0.5 ? 'rgba(245,166,91,0.16)' : 'transparent',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <svg width="24" height="24" viewBox="0 0 24 24">
                <path
                  d="M4 12 L10 18 L20 5"
                  stroke={C.amber}
                  strokeWidth="3.5"
                  fill="none"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeDasharray="30"
                  strokeDashoffset={30 * (1 - check)}
                />
              </svg>
            </div>
            <span style={{fontFamily: MONO, fontSize: 20, color: C.inkDim, width: 44}}>0{i + 1}</span>
            <span style={{fontSize: 34, fontWeight: 700, color: C.ink, width: 170}}>{a.title}</span>
            <span style={{width: 1, height: 44, background: C.line}} />
            <span style={{fontSize: 25, color: C.inkSoft}}>{a.desc}</span>
          </div>
        );
      })}

      <div
        style={{
          position: 'absolute',
          left: PAD,
          top: 728,
          fontSize: 23,
          color: C.inkDim,
          opacity: tail,
          letterSpacing: 1,
        }}
      >
        它们不减少「会不会出错」的概率，只降低「出错了会多糟」的代价
      </div>
    </AbsoluteFill>
  );
};
