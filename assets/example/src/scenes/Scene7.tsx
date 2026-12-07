import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {pop, progress, soft} from '../anim';
import {Backdrop} from '../components/Backdrop';
import {C, FONT, MONO, PAD} from '../theme';

const NODES = [
  {year: '1866', who: '德摩根', line: '试验次数够多，任何\n可能发生的事都会发生'},
  {year: '1877', who: '霍尔特', line: '工程师对学会说：海上\n能出错的迟早会出错'},
  {year: '1908', who: '马斯克林', line: '魔术师写下「一切可能\n出错的都会出错」'},
  {year: '1949', who: 'MX981', line: '墨菲的名字被贴到\n这句话上'},
  {year: '1952', who: '首次印刷', line: 'Anne Roe 的书里第一次\n出现这个名称'},
];

/** S7 · 24.00–28.00s（2 小节）：真相① 起源 · 类似的念头更早就有。
 *  重拍A f0 时间轴展开 / f30 早期节点 / 重拍B f60 1949 节点 / f90 注释小字 */
export const Scene7: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const head = pop(f, 0, fps, 28);
  const lineW = progress(f, 0, 60) * 1600; // 整 2s 持续展开，画面不静止
  const tail = soft(f, 90, 18);

  return (
    <AbsoluteFill style={{fontFamily: FONT}}>
      <Backdrop tone="cool" />

      <div
        style={{
          position: 'absolute',
          left: PAD,
          top: 176,
          opacity: head,
          transform: `translateY(${(1 - head) * 26}px)`,
        }}
      >
        <div style={{fontFamily: MONO, fontSize: 22, letterSpacing: 5, color: C.amber, marginBottom: 12}}>
          真相 ① / 更早
        </div>
        <div style={{fontSize: 66, fontWeight: 800, color: C.ink}}>
          念头比名字，早了 <span style={{color: C.amber}}>80 多年</span>
        </div>
      </div>

      {/* 时间轴主线 */}
      <div
        style={{
          position: 'absolute',
          left: PAD + 20,
          top: 404,
          width: lineW,
          height: 3,
          borderRadius: 2,
          background: `linear-gradient(90deg, ${C.teal}, ${C.amber})`,
          boxShadow: `0 0 20px ${C.amber}55`,
        }}
      />

      {NODES.map((n, i) => {
        const p = pop(f, [0, 15, 30, 45, 60][i], fps, 30);
        const floatY = Math.sin((f + i * 18) / 30) * 3;
        const isKey = i === 3;
        return (
          <React.Fragment key={n.year}>
            <div
              style={{
                position: 'absolute',
                left: PAD + 20 + i * 336,
                top: 395,
                width: 18,
                height: 18,
                borderRadius: 9,
                background: isKey ? C.amber : C.teal,
                boxShadow: `0 0 18px ${isKey ? C.amber : C.teal}88`,
                border: `3px solid ${C.bg}`,
                opacity: p,
                transform: `scale(${p})`,
              }}
            />
            <div
              style={{
                position: 'absolute',
                left: PAD + i * 336,
                top: 440,
                width: 312,
                opacity: p,
                transform: `translateY(${(1 - p) * 26 + floatY}px)`,
              }}
            >
              <div
                style={{
                  fontFamily: MONO,
                  fontSize: 40,
                  fontWeight: 700,
                  color: isKey ? C.amber : C.ink,
                  letterSpacing: 1,
                }}
              >
                {n.year}
              </div>
              <div style={{fontSize: 25, fontWeight: 700, color: C.inkSoft, marginTop: 4, marginBottom: 12}}>
                {n.who}
              </div>
              <div style={{fontSize: 20, lineHeight: 1.62, color: C.inkDim, whiteSpace: 'pre-line'}}>
                {n.line}
              </div>
            </div>
          </React.Fragment>
        );
      })}

      <div
        style={{
          position: 'absolute',
          left: PAD,
          top: 700,
          opacity: tail,
          transform: `translateY(${(1 - tail) * 14}px)`,
          fontSize: 23,
          color: C.inkSoft,
          letterSpacing: 1,
        }}
      >
        1970 年代被编成畅销小册子后，它才真正风靡全球 —— <span style={{color: C.inkDim}}>1949 只是命名，不是发明。</span>
      </div>
    </AbsoluteFill>
  );
};
