"""
配音版验收（硬校验，不靠肉眼）

1. 旁白素材：15 段 wav 齐全 / PCM16 44.1k 单声道 / 每段 <= 3.65s / 起点 = 重拍
2. 画面一致性：对无配音版与配音版做逐帧 framemd5 比对，1800 帧必须完全一致
   —— 证明配音版只换了音轨，画面、字幕、节拍、动画一帧未动
3. 人声确实混入：解码两版音轨，按 300~3400Hz 语音带算短时能量。
   每场「说话窗」配音版能量应显著高于无配音版；「场尾呼吸窗」人声已结束，
   比值应明显回落。二者同时成立才能证明 15 段旁白按重拍出现、按时收尾。
4. 成片规格与峰值。
"""
from __future__ import annotations

import json
import re
import subprocess
import wave
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "out"
VO_DIR = ROOT / "public" / "audio" / "vo"
ORIG = OUT / "film-60s.mp4"
VOICE = OUT / "film-60s-vo.mp4"
SR = 44100
HOP = 0.25          # 短时帧步长（秒）
BAND = (300, 3400)  # 语音主要能量带


def sh(cmd: list[str]) -> str:
    # ffmpeg 的诊断信息（volumedetect）走 stderr，统一合并回来
    return subprocess.run(cmd, check=True, text=True,
                          stdout=subprocess.PIPE,
                          stderr=subprocess.STDOUT).stdout


def check_material() -> list[dict]:
    m = json.loads((VO_DIR / "manifest.json").read_text(encoding="utf-8"))
    lines = m["lines"]
    assert len(lines) == 15, f"旁白段数 {len(lines)} != 15"
    for v in lines:
        p = VO_DIR / f"S{v['id']:02d}.wav"
        assert p.exists(), f"缺文件 {p}"
        with wave.open(str(p), "rb") as w:
            assert w.getnchannels() == 1 and w.getframerate() == SR and w.getsampwidth() == 2, \
                f"S{v['id']:02d} 格式错误 {w.getparams()}"
            dur = w.getnframes() / SR
        assert abs(dur - v["duration"]) < 0.02, f"S{v['id']:02d} 时长不符 {dur} vs {v['duration']}"
        assert v["duration"] <= 3.65, f"S{v['id']:02d} 超长 {v['duration']}"
        assert v["startFrame"] == (v["id"] - 1) * 120 and v["startFrame"] % 60 == 0, \
            f"S{v['id']:02d} 起点不在重拍"
    print(f"[1] 旁白素材 OK：15 段 / PCM16 44.1k 单声道 / 最长 {max(v['duration'] for v in lines):.3f}s <= 3.65s / 起点全落重拍")
    return lines


def framemd5(path: Path) -> list[str]:
    txt = sh(["ffmpeg", "-hide_banner", "-loglevel", "error", "-i", str(path),
              "-map", "0:v:0", "-f", "framemd5", "-"])
    return [ln.split(",")[-1].strip() for ln in txt.splitlines()
            if re.match(r"^\s*\d+\s*,", ln)]


def check_frames() -> None:
    a, b = framemd5(ORIG), framemd5(VOICE)
    assert len(a) == len(b) == 1800, f"帧数不一致 {len(a)} / {len(b)}"
    diff = [i for i, (x, y) in enumerate(zip(a, b)) if x != y]
    assert not diff, f"有 {len(diff)} 帧画面不同，首个 f{diff[0]}"
    print(f"[2] 画面一致性 OK：两版 1800 帧 framemd5 逐帧完全相同（仅音轨不同）")


def decode(path: Path) -> np.ndarray:
    raw = subprocess.run(
        ["ffmpeg", "-hide_banner", "-loglevel", "error", "-i", str(path),
         "-vn", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
        check=True, capture_output=True,
    ).stdout
    return np.frombuffer(raw, dtype="<f4").astype(np.float64)


def band_energy(x: np.ndarray) -> np.ndarray:
    win = int(HOP * SR)
    n = len(x) // win
    frames = x[: n * win].reshape(n, win) * np.hanning(win)
    sp = np.fft.rfft(frames, axis=1)
    freqs = np.fft.rfftfreq(win, 1 / SR)
    sel = (freqs >= BAND[0]) & (freqs <= BAND[1])
    return np.sum(np.abs(sp[:, sel]) ** 2, axis=1)


def check_voice(lines: list[dict]) -> None:
    a, b = decode(ORIG), decode(VOICE)
    ea, eb = band_energy(a), band_energy(b)
    print("[3] 人声混入检测（语音带 300–3400Hz 能量比 = 配音版 / 无配音版）")
    print("    场景   说话窗比值   场尾呼吸窗比值   双重差分   判定")
    ok = 0
    for v in lines:
        s = v["startSecond"]
        spk = (int((s + 0.35) / HOP), int((s + v["duration"] - 0.15) / HOP))
        tail = (int((s + 3.72) / HOP), int((s + 3.98) / HOP))
        r_spk = eb[spk[0]:spk[1]].mean() / max(ea[spk[0]:spk[1]].mean(), 1e-9)
        r_tail = eb[tail[0]:tail[1]].mean() / max(ea[tail[0]:tail[1]].mean(), 1e-9)
        # 双重差分：把「说话窗 vs 场尾」的相对抬升再除以无配音版的同一比值，
        # 消除响度归一化带来的全局增益，只反映新增的人声。
        lift = r_spk / max(r_tail, 1e-9)
        good = r_spk > 1.25 and lift > 1.15
        ok += bool(good)
        print(f"    S{v['id']:02d}    {r_spk:8.2f}×      {r_tail:8.2f}×   {lift:6.2f}×   {'OK' if good else '!!'}")
    assert ok == 15, f"只有 {ok}/15 场检出人声"
    print(f"[3] 人声 OK：15/15 场说话窗显著抬升、场尾回落，旁白按重拍出现且按时收尾")


def check_spec() -> None:
    txt = sh(["ffprobe", "-v", "error", "-show_entries",
              "stream=codec_type,codec_name,width,height,r_frame_rate,nb_frames,sample_rate,channels",
              "-show_entries", "format=duration,size", "-of", "default=noprint_wrappers=1",
              str(VOICE)])
    print("[4] 成片规格：\n    " + txt.strip().replace("\n", "\n    "))
    assert "sample_rate=48000" in txt, "音轨采样率应为 48kHz（loudnorm 默认会抬到 96k）"
    assert "nb_frames=1800" in txt and "duration=60.011" in txt, "时长/帧数不精确"
    det = sh(["ffmpeg", "-hide_banner", "-i", str(VOICE), "-af", "volumedetect",
              "-f", "null", "-"])
    mean = re.search(r"mean_volume: ([-\d.]+) dB", det)
    peak = re.search(r"max_volume: ([-\d.]+) dB", det)
    assert mean and peak
    print(f"[4] 音量：mean {mean.group(1)} dB / peak {peak.group(1)} dB")
    assert float(peak.group(1)) <= -0.3, "峰值接近 0dB，有削波风险"


if __name__ == "__main__":
    lines = check_material()
    check_frames()
    check_voice(lines)
    check_spec()
    print("\n全部验收通过。")
