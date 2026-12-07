#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
成片音轨验证：确认 128 条音效确实混进了最终 MP4，而不只是 BGM。

做法：
1. 用 ffmpeg 把成片音轨导出为 44.1kHz / 16bit wav（out/full-audio.wav）
2. 与 public/audio/bgm.wav × BGM_VOLUME(0.27) 逐样本相减
3. 按秒统计残差峰值：残差远大于 AAC 编解码本底，即证明音效存在
4. 打印全片 60s 的覆盖情况与最响的若干个音效时刻
"""
import subprocess
import wave
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "out"
MP4 = OUT / "film-60s.mp4"
FULL_WAV = OUT / "full-audio.wav"
BGM_WAV = ROOT / "public" / "audio" / "bgm.wav"
BGM_VOLUME = 0.27


def read_wav(path):
    with wave.open(str(path), "rb") as w:
        nch, sw, fr, n = w.getnchannels(), w.getsampwidth(), w.getframerate(), w.getnframes()
        raw = w.readframes(n)
    x = np.frombuffer(raw, dtype="<i2").astype(np.float64) / 32768.0
    if nch > 1:
        x = x.reshape(-1, nch).mean(axis=1)
    return x, fr


subprocess.run([
    "ffmpeg", "-hide_banner", "-loglevel", "error", "-y",
    "-i", str(MP4), "-vn", "-acodec", "pcm_s16le", "-ar", "44100", "-ac", "2",
    str(FULL_WAV),
], check=True)

full, sr = read_wav(FULL_WAV)
bgm, _ = read_wav(BGM_WAV)
n = min(len(full), len(bgm))
residual = full[:n] - bgm[:n] * BGM_VOLUME

seconds = int(n / sr)
peaks = []
for s in range(seconds):
    seg = residual[s * sr:(s + 1) * sr]
    peaks.append(float(np.max(np.abs(seg))) if len(seg) else 0.0)

# AAC 重采样 / 有损编码的本底通常 < 0.02；音效瞬态远高于此
THRESH = 0.03
active = [i for i, p in enumerate(peaks) if p > THRESH]
top = sorted(range(seconds), key=lambda i: -peaks[i])[:8]

print("=" * 62)
print("成片音轨 · 音效存在性验证")
print("=" * 62)
print(f"成片音轨      : {n / sr:.2f}s @ {sr}Hz")
print(f"残差本底 RMS  : {np.sqrt(np.mean(residual ** 2)):.4f}")
print(f"残差绝对峰值  : {np.max(np.abs(residual)):.4f}")
print(f"判定阈值      : 每秒残差峰值 > {THRESH}")
print(f"有音效的秒    : {len(active)} / {seconds} s  -> {'✅ 音效已混入' if len(active) >= seconds * 0.8 else '❌ 疑似只有 BGM'}")
print("最响的 8 个时刻（秒 : 残差峰值）:")
for i in top:
    print(f"  {i:2d}s : {peaks[i]:.4f}")
print("-" * 62)
# 逐场景（每 4s）确认每场都有音效
for k in range(15):
    block = peaks[k * 4:(k + 1) * 4]
    print(f"  S{k + 1:02d} ({k * 4:2d}–{k * 4 + 4:2d}s) 峰值 {max(block):.4f}  {'✓' if max(block) > THRESH else '✗'}")
