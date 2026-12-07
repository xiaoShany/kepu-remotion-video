import {interpolate, spring} from 'remotion';

/** 弹性入场：所有动效都从 beatmap 的整拍帧起算 */
export const pop = (frame: number, delay: number, fps: number, duration = 30) =>
  spring({
    frame: Math.max(0, frame - delay),
    fps,
    config: {damping: 15, stiffness: 105, mass: 0.85},
    durationInFrames: duration,
  });

/** 柔和淡入（用于小字、副标） */
export const soft = (frame: number, delay: number, duration = 20) =>
  interpolate(Math.max(0, frame - delay), [0, duration], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

/** 线性进度（0→1） */
export const progress = (frame: number, delay: number, duration: number) =>
  interpolate(Math.max(0, frame - delay), [0, duration], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

/** 场景收尾统一淡出，避免硬切 */
export const sceneOut = (frame: number, duration: number, tail = 8) =>
  interpolate(frame, [duration - tail, duration], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
