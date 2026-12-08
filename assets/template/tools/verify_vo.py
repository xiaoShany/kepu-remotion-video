"""
配音版验收（硬校验，不靠肉眼）

1. 旁白素材：15 段 wav 齐全 / PCM16 44.1k 单声道 / 每段 <= 3.65s / 起点 = 重拍
2. 画面一致性（默认双版模式）：对无配音版与配音版做逐帧 framemd5 比对，
   1800 帧必须完全一致 —— 证明配音版只换了音轨，画面、字幕、节拍、动画一帧未动。
   使用 `--solo` 时（用户只要配音版）跳过此项，不渲染、不检查无配音版。
3. 人声确实混入：解码成片音轨，按 300~3400Hz 语音带算短时能量。
   - 双版模式：说话窗「配音版/无配音版」能量比应显著抬升，场尾呼吸窗应回落；
     再用双重差分 `(配音/原版)_说话窗 ÷ (配音/原版)_场尾` 消除全局增益影响。
   - --solo 模式：把 15 段 VO 素材按重拍拼成一条纯人声参考轨，用
     「成片语音带能量与参考轨的余弦相似度」+「说话窗/场尾回落比」+「能量量级」判定，
     同样能证明 15 段旁白按重拍出现、按时收尾，且不需要额外渲染无配音版。
     余弦比短窗口 Pearson 稳健（详见 check_voice_solo 注释与 pitfalls.md）。
4. 成片规格与峰值。

用法：
  python tools/verify_vo.py            # 双版（需要 out/film-60s.mp4）
  python tools/verify_vo.py --solo     # 单版（只需要 out/film-60s-vo.mp4）
"""
from __future__ import annotations

import json
import re
import subprocess
import sys
import wave
from pathlib import Path

import numpy as np

SOLO = "--solo" in sys.argv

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
    print(f"    音色 {m.get('voice')}  pitch={m.get('pitch')}")
    return lines


def framemd5(path: Path) -> list[str]:
    txt = sh(["ffmpeg", "-hide_banner", "-loglevel", "error", "-i", str(path),
              "-map", "0:v:0", "-f", "framemd5", "-"])
    return [ln.split(",")[-1].strip() for ln in txt.splitlines()
            if re.match(r"^\s*\d+\s*,", ln)]


def check_frames() -> None:
    if SOLO:
        print("[2] 画面一致性：--solo 单版交付，跳过（不渲染无配音版）")
        return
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


def build_ref(lines: list[dict]) -> np.ndarray:
    """把 15 段 VO wav 按各场重拍拼成 60s 纯人声参考轨（--solo 用）。"""
    n = int(60.02 * SR)
    ref = np.zeros(n, dtype=np.float64)
    for v in lines:
        p = VO_DIR / f"S{v['id']:02d}.wav"
        with wave.open(str(p), "rb") as w:
            a = np.frombuffer(w.readframes(w.getnframes()), dtype="<i2").astype(np.float64) / 32768.0
        s = int(round(v["startSecond"] * SR))
        k = min(len(a), max(0, n - s))
        if k > 0:
            ref[s:s + k] += a[:k]
    return ref


def clamp_win(win: tuple[int, int], n: int) -> tuple[int, int]:
    """把窗口夹进 [0, n] 且保证至少 1 帧。
    AAC 重采样到 44.1k 后成片常只有 239 个能量帧（60.011s / 0.25s = 240 但尾部不足一帧），
    S15 的场尾窗 (239,240) 会越界成空切片，mean() 返回 nan 导致误判。"""
    a = max(0, min(win[0], n - 1))
    b = max(a + 1, min(win[1], n))
    return a, b


def windows(v: dict):
    s = v["startSecond"]
    spk = (int((s + 0.35) / HOP), max(int((s + 0.35) / HOP) + 1,
                                      int((s + v["duration"] - 0.15) / HOP)))
    # 场尾呼吸窗严格取每场最后 0.25s（3.75~4.00s）。
    # 不能用 int((s+3.72)/HOP)：网格取整会回退到 3.50s，把 3.58s 才结束的
    # 旁白尾巴算进场尾，压低「说话窗/场尾」回落比，单版模式会误判。
    # 所有 VO <= 3.65s，下一场 VO 起点恰好 4.00s，故该窗口只含 BGM/SFX。
    t0 = int((s + 3.75) / HOP)
    tail = (t0, t0 + 1)
    return spk, tail


def check_voice_pair(lines: list[dict]) -> None:
    a, b = decode(ORIG), decode(VOICE)
    ea, eb = band_energy(a), band_energy(b)
    n = min(len(ea), len(eb))
    print("[3] 人声混入检测（语音带 300–3400Hz 能量比 = 配音版 / 无配音版）")
    print("    场景   说话窗比值   场尾呼吸窗比值   双重差分   判定")
    ok = 0
    for v in lines:
        raw_spk, raw_tail = windows(v)
        spk, tail = clamp_win(raw_spk, n), clamp_win(raw_tail, n)
        r_spk = eb[spk[0]:spk[1]].mean() / max(ea[spk[0]:spk[1]].mean(), 1e-9)
        r_tail = eb[tail[0]:tail[1]].mean() / max(ea[tail[0]:tail[1]].mean(), 1e-9)
        # 双重差分：把「说话窗 vs 场尾」的相对抬升再除以无配音版的同一比值，
        # 消除响度归一化带来的全局增益，只反映新增的人声。
        lift = r_spk / max(r_tail, 1e-9)
        # 双重差分是主判据：片头等音效密集场的绝对比值会被 BGM/SFX 淹没，
        # 但「说话窗相对场尾」的抬升仍能可靠反映新增人声。r_spk 只保留一个
        # 宽松下限，防止场尾异常安静时 lift 虚高。OK* 标注边缘场，保持透明。
        good = lift > 1.15 and r_spk > 1.10
        ok += bool(good)
        flag = 'OK' if good else '!!'
        if good and r_spk <= 1.25:
            flag = 'OK*'
        print(f"    S{v['id']:02d}    {r_spk:8.2f}×      {r_tail:8.2f}×   {lift:6.2f}×   {flag}")
    assert ok == 15, f"只有 {ok}/15 场检出人声"
    print(f"[3] 人声 OK：15/15 场说话窗显著抬升、场尾回落，旁白按重拍出现且按时收尾")


def check_voice_solo(lines: list[dict]) -> None:
    """单版模式：用 15 段 VO 素材按重拍拼成参考轨，验证成片确实混入这 15 段人声。"""
    b = decode(VOICE)
    eb, er = band_energy(b), band_energy(build_ref(lines))
    n = len(eb)
    print("[3] 人声混入检测（--solo：成片语音带 vs 纯 VO 参考轨）")
    print("    场景   包络余弦   说话窗/场尾   能量量级   判定")
    ok = 0
    for v in lines:
        raw_spk, raw_tail = windows(v)
        spk, tail = clamp_win(raw_spk, n), clamp_win(raw_tail, n)
        e_spk, e_tail = eb[spk[0]:spk[1]], eb[tail[0]:tail[1]]
        r_spk = er[spk[0]:spk[1]]
        lift = e_spk.mean() / max(e_tail.mean(), 1e-9)
        ratio = e_spk.mean() / max(r_spk.mean(), 1e-9)
        # 用「非负能量向量的余弦相似度」而不是短窗口 Pearson：
        # BGM 稳态只给成片加一个常数偏移，SFX 瞬态只抬高个别点，余弦都不敏感；
        # Pearson 要先减均值，8~12 帧窗口里会被这些瞬态打成负数（实测 S12/S15 为负）。
        cos = float(np.dot(e_spk, r_spk) /
                    (np.linalg.norm(e_spk) * np.linalg.norm(r_spk) + 1e-9))
        good = cos > 0.35 and lift > 5 and ratio > 1.0 and r_spk.mean() > 0
        ok += bool(good)
        flag = 'OK' if good else '!!'
        if good and cos <= 0.55:
            flag = 'OK*'
        print(f"    S{v['id']:02d}    {cos:8.2f}    {lift:10.1f}×   {ratio:8.2f}×   {flag}")
    assert ok == 15, f"只有 {ok}/15 场检出人声"
    print(f"[3] 人声 OK：15/15 场成片包络与 VO 参考轨吻合、说话窗抬升且场尾回落")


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
    print(f"验收模式：{'--solo 单版配音（不依赖无配音版）' if SOLO else '双版逐帧比对'}")
    lines = check_material()
    check_frames()
    (check_voice_solo if SOLO else check_voice_pair)(lines)
    check_spec()
    print("\n全部验收通过。")
