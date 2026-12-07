/**
 * 唯一动画时钟 —— 数据来自 tools/analyze_beats.py 对 public/audio/bgm.wav 的实测
 * 实测：自相关 120.015 BPM / 梳状滤波 120.000 BPM -> 120 BPM（误差 0.008）
 * 30fps 下：1 拍 = 0.5s = 15 帧，1 小节(4拍) = 2s = 60 帧，网格偏移 0
 */
import data from './beatmap.json';

export const BPM: number = data.analysis.detected_bpm;
export const BEAT_SEC: number = data.beat_seconds;
export const BAR_SEC: number = data.bar_seconds;
export const FRAMES_PER_BEAT: number = data.frames_per_beat;
export const FRAMES_PER_BAR: number = data.frames_per_bar;
export const FPS: number = data.fps;

/** 全片每拍的帧号 */
export const BEATS: number[] = data.beats.map((b) => b.frame);
/** 全片每个重拍（每小节第 1 拍）的帧号 = 场景切换锚点 */
export const DOWNBEATS: number[] = data.downbeats.map((d) => d.frame);

export const s2f = (sec: number) => Math.round(sec * FPS);
export const f2s = (frame: number) => frame / FPS;
export const beat = (n: number) => n * FRAMES_PER_BEAT;
export const bar = (n: number) => n * FRAMES_PER_BAR;
export const barOf = (frame: number) => Math.floor(frame / FRAMES_PER_BAR) + 1;
export const beatInBar = (frame: number) =>
  (frame % FRAMES_PER_BAR) / FRAMES_PER_BEAT + 1;
