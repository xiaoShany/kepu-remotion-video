#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
固定 BGM 节拍实测分析器（不抄参数，从音频信号反推）

方法：
1. 读 public/audio/bgm.wav -> 单声道
2. STFT 谱通量（spectral flux）得到 onset 包络
3. 自相关求主周期（限定 80~180 BPM 的合理区间，排除 8 分音符 hi-hat 的倍频干扰）
4. comb-filter 打分交叉验证 BPM
5. 网格相位对齐，输出每拍 / 每小节重拍的「秒 + 30fps 帧号」

输出：public/beatmap.json（Remotion 直接 import）
"""
import json
import wave
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parent.parent
AUDIO = ROOT / "public" / "audio"
FPS = 30
BGM = AUDIO / "bgm.wav"


def read_mono(path):
    with wave.open(str(path), "rb") as w:
        nch, sw, fr, n = w.getnchannels(), w.getsampwidth(), w.getframerate(), w.getnframes()
        raw = w.readframes(n)
    dtype = "<i2" if sw == 2 else "<u1"
    x = np.frombuffer(raw, dtype=dtype).astype(np.float64)
    x = x / 32768.0 if sw == 2 else (x - 128) / 128.0
    if nch > 1:
        x = x.reshape(-1, nch).mean(axis=1)
    return x, fr


def onset_envelope(x, sr, frame=1024, hop=256):
    win = np.hanning(frame)
    nf = 1 + (len(x) - frame) // hop
    mags = np.empty((nf, frame // 2 + 1))
    for i in range(nf):
        seg = x[i * hop: i * hop + frame] * win
        mags[i] = np.abs(np.fft.rfft(seg))
    flux = np.sum(np.maximum(0.0, np.diff(mags, axis=0)), axis=1)
    flux = np.concatenate([[0.0], flux])
    flux = flux / (flux.max() + 1e-12)
    # ~40ms 平滑 + 去局部均值，突出瞬时起音
    sm = np.convolve(flux, np.ones(7) / 7, mode="same")
    env = np.maximum(0.0, sm - np.convolve(sm, np.ones(31) / 31, mode="same"))
    return env, hop / sr


def estimate_bpm(env, dt, bpm_lo=80.0, bpm_hi=180.0):
    x = env - env.mean()
    ac = np.correlate(x, x, mode="full")[len(x) - 1:]
    ac = ac / (ac[0] + 1e-12)

    lag_min = max(1, int((60.0 / bpm_hi) / dt))
    lag_max = min(len(ac) - 2, int((60.0 / bpm_lo) / dt))
    seg = ac[lag_min:lag_max + 1]
    k = int(np.argmax(seg))
    lag = lag_min + k
    # 抛物线插值细化
    if 0 < k < len(seg) - 1:
        a, b, c = seg[k - 1], seg[k], seg[k + 1]
        denom = a - 2 * b + c
        delta = 0.5 * (a - c) / denom if abs(denom) > 1e-12 else 0.0
        lag_f = lag + float(np.clip(delta, -0.5, 0.5))
    else:
        lag_f = float(lag)
    bpm_ac = 60.0 / (lag_f * dt)

    # comb-filter 交叉验证（对每个候选速度找最佳相位）
    cands = np.arange(bpm_lo, bpm_hi + 0.01, 0.25)
    scores = []
    t_end = len(env) * dt
    for bpm in cands:
        p = 60.0 / bpm
        best = 0.0
        for off in np.linspace(0, p, 16, endpoint=False):
            idx = np.round((off + np.arange(0, t_end, p)) / dt).astype(int)
            idx = idx[(idx >= 0) & (idx < len(env))]
            if len(idx):
                best = max(best, float(env[idx].mean()))
        scores.append(best)
    scores = np.array(scores)
    # 取局部最大且与自相关结果最接近的峰
    peaks = [i for i in range(1, len(scores) - 1)
             if scores[i] >= scores[i - 1] and scores[i] > scores[i + 1]]
    peaks.sort(key=lambda i: -scores[i])
    bpm_comb = float(cands[min(peaks, key=lambda i: abs(cands[i] - bpm_ac))]) if peaks else float(cands[int(np.argmax(scores))])
    return bpm_ac, bpm_comb, ac, lag_f, dt, (cands, scores)


def snap_bpm(bpm_ac, bpm_comb):
    """实测值收敛到最接近的整数 BPM，并给出误差"""
    raw = (bpm_ac + bpm_comb) / 2
    target = round(raw)
    return target, raw


def main():
    x, sr = read_mono(BGM)
    duration = len(x) / sr
    env, dt = onset_envelope(x, sr)
    bpm_ac, bpm_comb, ac, lag_f, dt, (cands, scores) = estimate_bpm(env, dt)
    bpm, raw = snap_bpm(bpm_ac, bpm_comb)

    beat = 60.0 / bpm
    bar = beat * 4

    # 网格相位对齐：在 [0, beat) 内找使拍点能量最大的偏移
    best_off, best_score = 0.0, -1.0
    for off in np.linspace(0, beat, 101, endpoint=False):
        idx = np.round((off + np.arange(0, duration, beat)) / dt).astype(int)
        idx = idx[(idx >= 0) & (idx < len(env))]
        s = float(env[idx].mean())
        if s > best_score:
            best_off, best_score = float(off), s

    def grid(period, count):
        out = []
        for i in range(count):
            sec = round(best_off + i * period, 4)
            if sec > duration + 1e-6:
                break
            out.append(dict(index=i, second=sec, frame=int(round(sec * FPS)),
                            timecode=f"{int(sec // 60):02d}:{sec % 60:05.2f}"))
        return out

    beats = grid(beat, int(duration / beat) + 2)
    downbeats = grid(bar, int(duration / bar) + 2)
    for d in downbeats:
        d["bar"] = d["index"] + 1
        d["beat_in_bar"] = 1

    INTRO_SECONDS = 20.0
    FILM_SECONDS = 60.0
    intro = [b for b in beats if b["second"] < INTRO_SECONDS]
    intro_down = [d for d in downbeats if d["second"] < INTRO_SECONDS]
    film = [b for b in beats if b["second"] < FILM_SECONDS]
    film_down = [d for d in downbeats if d["second"] < FILM_SECONDS]

    result = {
        "source": "public/audio/bgm.wav",
        "analysis": {
            "method": "STFT spectral-flux onset envelope + autocorrelation + comb-filter cross-check",
            "sample_rate": sr,
            "hop_seconds": round(dt, 6),
            "autocorrelation_bpm": round(bpm_ac, 3),
            "comb_filter_bpm": round(bpm_comb, 3),
            "raw_mean_bpm": round(raw, 3),
            "detected_bpm": bpm,
            "error_vs_nominal_bpm": round(abs(raw - bpm), 3),
            "grid_offset_seconds": round(best_off, 4),
            "time_signature": "4/4",
        },
        "fps": FPS,
        "beat_seconds": round(beat, 6),
        "bar_seconds": round(bar, 6),
        "frames_per_beat": int(round(beat * FPS)),
        "frames_per_bar": int(round(bar * FPS)),
        "audio_duration_seconds": round(duration, 3),
        "beats": beats,
        "downbeats": downbeats,
        "intro_beats": intro,
        "intro_downbeats": intro_down,
        "film_seconds": FILM_SECONDS,
        "film_beats": film,
        "film_downbeats": film_down,
    }
    payload = json.dumps(result, ensure_ascii=False, indent=2)
    (AUDIO.parent / "beatmap.json").write_text(payload, encoding="utf-8")
    (ROOT / "src" / "beatmap.json").write_text(payload, encoding="utf-8")

    print("=" * 62)
    print("固定 BGM 节拍实测报告")
    print("=" * 62)
    print(f"音频时长        : {duration:.2f} s")
    print(f"自相关测得 BPM  : {bpm_ac:.3f}")
    print(f"梳状滤波测得 BPM: {bpm_comb:.3f}")
    print(f"收敛 BPM        : {bpm}  (误差 {abs(raw-bpm):.3f})")
    print(f"每拍            : {beat:.4f} s = {beat*FPS:.0f} 帧")
    print(f"每小节(4拍)     : {bar:.4f} s = {bar*FPS:.0f} 帧")
    print(f"网格偏移        : {best_off:.4f} s")
    print("-" * 62)
    print(f"开头 {INTRO_SECONDS:.0f}s 全部拍点（秒 / 帧）:")
    print("  " + "  ".join(f"{b['second']:.2f}s(f{b['frame']})" for b in intro[:20]))
    print(f"  ... 共 {len(intro)} 拍，完整表见 beatmap.json")
    print("-" * 62)
    print(f"开头 {INTRO_SECONDS:.0f}s 重拍（每小节第 1 拍，画面切换锚点）:")
    for d in intro_down:
        print(f"  第 {d['bar']} 小节  {d['second']:5.2f} s  =  第 {d['frame']:3d} 帧  {d['timecode']}")
    print("-" * 62)
    down_str = " / ".join(f"{d['second']:.2f}" for d in film_down)
    print(f"全片 {FILM_SECONDS:.0f}s 节拍: {len(film)} 拍 / {len(film_down)} 个重拍（15 个场景切换 = 前 15 个重拍）")
    print(f"全片重拍秒表: {down_str}")
    print("音频全长按拍点总数:", len(beats), " 重拍总数:", len(downbeats))
    print("已写出 public/beatmap.json + src/beatmap.json")


if __name__ == "__main__":
    main()
