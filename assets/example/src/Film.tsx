import React from 'react';
import {AbsoluteFill, Sequence, useVideoConfig} from 'remotion';
import {AudioTracks} from './components/AudioTracks';
import {VOTracks} from './components/VOTracks';
import {Backdrop} from './components/Backdrop';
import {Chrome} from './components/Chrome';
import {Subtitle} from './components/Subtitle';
import {Scene1} from './scenes/Scene1';
import {Scene2} from './scenes/Scene2';
import {Scene3} from './scenes/Scene3';
import {Scene4} from './scenes/Scene4';
import {Scene5} from './scenes/Scene5';
import {Scene6} from './scenes/Scene6';
import {Scene7} from './scenes/Scene7';
import {Scene8} from './scenes/Scene8';
import {Scene9} from './scenes/Scene9';
import {Scene10} from './scenes/Scene10';
import {Scene11} from './scenes/Scene11';
import {Scene12} from './scenes/Scene12';
import {Scene13} from './scenes/Scene13';
import {Scene14} from './scenes/Scene14';
import {Scene15} from './scenes/Scene15';
import {SFX_CUES, type Scene} from './storyboard';
import {C, FONT, MONO, PORTRAIT} from './theme';
import META from '../content/meta.json';
import {PORTRAIT_STAGE_CSS} from './portraitStageCss';

const SCENE_COMPONENTS: React.FC[] = [
  Scene1, Scene2, Scene3, Scene4, Scene5,
  Scene6, Scene7, Scene8, Scene9, Scene10,
  Scene11, Scene12, Scene13, Scene14, Scene15,
];

/**
 * 全片总装（v3 完整版）
 * - 每个 Sequence 起点 = beatmap 的一个重拍，每场景 2 小节 = 4s = 120 帧
 * - 同一组件同时服务 20s 片头对比版（前 5 场）与 60s 完整版（全 15 场）
 * - 音频按 audioUntil 截断点过滤，避免对比版读到正片音效
 * - 画幅由 composition 尺寸决定：宽>高 = 横屏 1920×1080，高>宽 = 竖屏 1080×1920
 * - 竖屏默认把横屏画面等比缩进「画面窗口」；某场标了 portraitNative: true 时
 *   跳过缩放容器，由该场景组件自己按 1080×1920 排版（画面可占更大比例，
 *   但内容需避开 PORTRAIT.subY 以下的字幕区）
 * - 后续要续做：只往 SCENES 追加场景、在 SCENE_COMPONENTS 补组件、延长 TOTAL_FRAMES
 */
export const Film: React.FC<{
  scenes: Scene[];
  total: number;
  audioUntil: number;
  withVO?: boolean;
}> = ({scenes, total, audioUntil, withVO = false}) => {
  const {width, height} = useVideoConfig();
  const portrait = height > width;
  const scale = width / PORTRAIT.cropW;
  const stageH = PORTRAIT.srcH * scale;

  return (
    <AbsoluteFill style={{backgroundColor: C.bg}}>
      {/* 竖屏：全屏底纹铺满上下留白区，避免大片纯色 */}
      {portrait ? <Backdrop tone="deep" /> : null}
      {/* 竖屏：只放大画面窗口内的场景小字；横屏不注入 */}
      {portrait ? <style>{PORTRAIT_STAGE_CSS}</style> : null}
      <AudioTracks
        cues={SFX_CUES.filter((c) => c.frame < audioUntil)}
        mix={withVO ? 'voice' : 'music'}
      />
      {withVO ? <VOTracks scenes={scenes} /> : null}
      {scenes.map((s) => {
        const SceneComp = SCENE_COMPONENTS[s.id - 1];
        const native = Boolean(s.portraitNative);
        return (
          <Sequence
            key={s.id}
            from={s.from}
            durationInFrames={s.duration}
            name={`S${s.id} · ${s.kicker}`}
          >
            {portrait ? (
              <>
                {native ? (
                  /* 场景自带竖屏排版，直接铺满 1080×1920 */
                  <SceneComp />
                ) : (
                  /* 默认：横屏画面完整等比缩放进画面窗口 */
                  <div className="portraitStage"
                    style={{
                      position: 'absolute',
                      left: 0,
                      top: PORTRAIT.stageY,
                      width,
                      height: stageH,
                      overflow: 'hidden',
                    }}
                  >
                    <div
                      style={{
                        position: 'absolute',
                        left: -(PORTRAIT.cropX * scale),
                        top: 0,
                        width: 1920,
                        height: PORTRAIT.srcH,
                        transform: `scale(${scale})`,
                        transformOrigin: 'top left',
                      }}
                    >
                      <SceneComp />
                    </div>
                  </div>
                )}

                {/* 底部海报区：期号 + 品牌，把下段留白收成完整收尾 */}
                <div
                  style={{
                    position: 'absolute',
                    left: 0,
                    right: 0,
                    bottom: 300,
                    textAlign: 'center',
                    fontFamily: FONT,
                  }}
                >
                  <div
                    style={{
                      fontFamily: MONO,
                      fontSize: 42,
                      letterSpacing: 9,
                      color: C.amber,
                      opacity: 0.6,
                    }}
                  >
                    {String(s.id).padStart(2, '0')} / {String(total).padStart(2, '0')}
                  </div>
                  <div style={{width: 54, height: 2, background: C.line, margin: '20px auto'}} />
                  <div
                    style={{
                      fontFamily: MONO,
                      fontSize: 21,
                      letterSpacing: 8,
                      color: C.inkDim,
                      opacity: 0.55,
                    }}
                  >
                    {META.brand}
                  </div>
                </div>

                <Chrome kicker={s.kicker} index={s.id} total={total} />
                <Subtitle text={s.subtitle} index={s.id} total={total} />
              </>
            ) : (
              <>
                <SceneComp />
                <Chrome kicker={s.kicker} index={s.id} total={total} />
                <Subtitle text={s.subtitle} index={s.id} total={total} />
              </>
            )}
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
