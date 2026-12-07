import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {pop, progress, soft} from '../anim';
import {Backdrop} from '../components/Backdrop';
import {C, FONT, MONO, PAD} from '../theme';

/** S6 · 20.00–24.00s（2 小节）：真相① 起源 · 它不是诅咒，是工程师的一句自嘲。
 *  重拍A f0 实验卡 / f30 16 个传感器逐个点亮 / 重拍B f60 全部翻转 / f90 回忆分歧小字 */
export const Scene6: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const title = pop(f, 0, fps, 28);
  const lit = Math.floor(progress(f, 15, 45) * 16); // f15→f60 整 1.5s 持续点亮
  const flip = progress(f, 60, 20);
  const tail = soft(f, 75, 12); // 回忆分歧是重要披露，提前到拍点 f75

  return (
    <AbsoluteFill style={{fontFamily: FONT}}>
      <Backdrop tone="warm" />

      <div
        style={{
          position: 'absolute',
          left: PAD,
          top: 208,
          opacity: title,
          transform: `translateY(${(1 - title) * 30}px)`,
        }}
      >
        <div style={{fontFamily: MONO, fontSize: 22, letterSpacing: 5, color: C.amber, marginBottom: 18}}>
          真相 ① / 起源
        </div>
        <div style={{fontSize: 76, fontWeight: 800, lineHeight: 1.32, color: C.ink}}>
          <div>不是诅咒，</div>
          <div style={{color: C.amber}}>是自嘲。</div>
        </div>
        <div style={{fontSize: 26, color: C.inkSoft, marginTop: 26, lineHeight: 1.75}}>
          1949 · 美国空军 MX981 火箭滑车实验
          <br />
          16 个加速度传感器被全部装反
        </div>
      </div>

      {/* 右侧：16 个传感器，逐一点亮后在重拍B 集体翻转 */}
      <div style={{position: 'absolute', right: 180, top: 200}}>
        <div
          style={{
            fontFamily: MONO,
            fontSize: 19,
            letterSpacing: 3,
            color: C.inkDim,
            textAlign: 'right',
            marginBottom: 18,
          }}
        >
          16 SENSORS / ALL REVERSED
        </div>
        <div style={{display: 'grid', gridTemplateColumns: 'repeat(4, 74px)', gap: 16}}>
          {Array.from({length: 16}).map((_, i) => {
            const on = i < lit;
            const turn = interpolate(flip, [0, 1], [0, 180]);
            const floatY = Math.sin((f + i * 9) / 28) * 3;
            const hot = flip > 0.5;
            return (
              <div
                key={i}
                style={{
                  width: 74,
                  height: 74,
                  borderRadius: 12,
                  background: on ? (hot ? 'rgba(245,166,91,0.20)' : 'rgba(111,211,199,0.16)') : C.panel,
                  border: `2px solid ${on ? (hot ? C.amber : C.teal) : C.line}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transform: `translateY(${floatY}px) rotate(${turn}deg)`,
                  boxShadow: on ? `0 0 22px ${hot ? C.amber : C.teal}44` : 'none',
                }}
              >
                <div
                  style={{
                    width: 26,
                    height: 8,
                    borderRadius: 4,
                    background: on ? (hot ? C.amber : C.teal) : C.line,
                  }}
                />
              </div>
            );
          })}
        </div>
        <div
          style={{
            textAlign: 'right',
            marginTop: 20,
            fontSize: 24,
            color: C.amber,
            opacity: flip,
            letterSpacing: 1,
          }}
        >
          接线方向反了 → 读数全为零
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          left: PAD,
          top: 646,
          opacity: tail,
          transform: `translateY(${(1 - tail) * 14}px)`,
        }}
      >
        <div style={{fontSize: 23, color: C.inkSoft, lineHeight: 1.85}}>
          当事人回忆并不一致，这是流传最广的版本。
          <br />
          <span style={{color: C.inkDim}}>
            主持人 Stapp 在记者会上说：正因为提前把「可能怎么坏」都想过，试验才没出人命。
          </span>
        </div>
      </div>
    </AbsoluteFill>
  );
};
