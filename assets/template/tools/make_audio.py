#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
科普定义动画 · 固定 BGM 与乐器音效合成器（主题无关，固定随机种子，确定性生成）

设计约束：
- 全片只用这一首 BGM，BPM 恒定、不换曲、不变速、可无缝循环。
- 4/4 拍，重拍（downbeat）= 每小节第 1 拍，配最强低音鼓 + 定音鼓。
- 30fps 下 120BPM => 1 拍 = 15 帧，1 小节 = 60 帧，全部整帧对齐。
- 所有音色均为程序化合成的乐器/拟音，无外部素材、无版权问题。

输出：public/audio/bgm.wav + public/audio/sfx/*.wav + public/audio/audio-manifest.json
"""
import json
import math
import wave
from pathlib import Path

import numpy as np

# ---------------------------------------------------------------- 全局参数
SR = 44100
BPM = 120.0
BEAT = 60.0 / BPM            # 0.5 s / 拍
BAR = BEAT * 4               # 2.0 s / 小节
BARS = 64                    # 64 小节 = 128 s，16 个 4 小节和弦循环（覆盖片头 + 正片）
DURATION = BAR * BARS

ROOT = Path(__file__).resolve().parent.parent
AUDIO = ROOT / "public" / "audio"
SFX_DIR = AUDIO / "sfx"
AUDIO.mkdir(parents=True, exist_ok=True)
SFX_DIR.mkdir(parents=True, exist_ok=True)

RNG = np.random.default_rng(20261207)


# ---------------------------------------------------------------- 基础工具
def t_array(dur):
    return np.arange(int(dur * SR)) / SR


def adsr(n, attack, decay, sustain=0.0, release=None, s_level=0.3):
    """线性 ADSR（简化版，attack/decay/release 单位为秒）"""
    a = max(1, int(attack * SR))
    d = max(1, int(decay * SR))
    r = max(1, int((release if release is not None else decay) * SR))
    env = np.zeros(n)
    seg = min(a, n)
    env[:seg] = np.linspace(0, 1, seg)
    if a < n:
        seg = min(d, n - a)
        env[a:a + seg] = np.linspace(1, s_level, seg)
        if a + d < n:
            seg = min(r, n - a - d)
            env[a + d:a + d + seg] = np.linspace(s_level, 0, seg)
    return env


def exp_env(n, decay, attack=0.002):
    t = np.arange(n) / SR
    e = np.exp(-t / decay)
    a = max(1, int(attack * SR))
    if a > 1:
        e[:a] *= np.linspace(0, 1, a)
    return e


def norm(x, peak=0.9):
    m = np.max(np.abs(x)) if len(x) else 0
    return x / m * peak if m > 0 else x


def stereo(x, width=0.0):
    """轻微立体声展宽：右声道加一点延时/电平差"""
    if width == 0:
        return np.column_stack([x, x])
    shift = int(0.006 * SR)
    right = np.concatenate([np.zeros(shift), x[:-shift]]) if shift else x
    return np.column_stack([x, right * (1 - width * 0.12)])


def write_wav(path, data, sr=SR):
    data = np.clip(data, -1.0, 1.0)
    pcm = (data * 32767.0).astype("<i2")
    with wave.open(str(path), "wb") as w:
        w.setnchannels(1 if data.ndim == 1 else data.shape[1])
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes(pcm.tobytes())


# ---------------------------------------------------------------- 乐器音色
def kick(dur=0.42, f0=155.0, f1=46.0, decay=0.30, drive=1.0):
    """低音鼓：频率下扫 + 指数衰减，重拍主音色"""
    t = t_array(dur)
    f = f1 + (f0 - f1) * np.exp(-t / 0.028)
    phase = 2 * np.pi * np.cumsum(f) / SR
    body = np.sin(phase) * np.exp(-t / decay)
    click = RNG.normal(0, 1, len(t)) * np.exp(-t / 0.004) * 0.06
    return norm((body + click) * drive, 0.95)


def snare(dur=0.24, tone=185.0, decay=0.13):
    """军鼓：噪声 + 鼓皮基音"""
    t = t_array(dur)
    noise = RNG.normal(0, 1, len(t))
    # 一阶高通近似
    noise = noise - np.concatenate([[0.0], 0.85 * noise[:-1]])
    body = np.sin(2 * np.pi * tone * t) * np.exp(-t / 0.055) * 0.45
    return norm(noise * np.exp(-t / decay) * 0.55 + body, 0.7)


def hat(dur=0.075, decay=0.022, level=0.16):
    """踩镲：短促高通噪声"""
    t = t_array(dur)
    n = RNG.normal(0, 1, len(t))
    n = n - np.concatenate([[0.0], 0.92 * n[:-1]])
    return norm(n * np.exp(-t / decay) * level, level)


def marimba(freq, dur=0.55, decay=0.22, level=0.75):
    """马林巴/木琴：基频 + 4 倍泛音 + 木质敲击噪声（文字逐字 / 图标出场）"""
    t = t_array(dur)
    e = exp_env(len(t), decay, attack=0.001)
    sig = np.sin(2 * np.pi * freq * t) * 1.0
    sig += np.sin(2 * np.pi * freq * 4 * t) * 0.28 * np.exp(-t / (decay * 0.4))
    sig += np.sin(2 * np.pi * freq * 9.2 * t) * 0.08 * np.exp(-t / 0.02)
    knock = RNG.normal(0, 1, len(t)) * np.exp(-t / 0.006) * 0.12
    return norm((sig * e + knock) * level, level)


def pizzicato(freq, dur=0.32, level=0.65):
    """拨弦：三角波 + 快速衰减 + 轻微音高滑动（关键词高亮）"""
    t = t_array(dur)
    f = freq * (1 + 0.012 * np.exp(-t / 0.02))
    phase = 2 * np.pi * np.cumsum(f) / SR
    tri = 2 / np.pi * np.arcsin(np.sin(phase))
    e = exp_env(len(t), 0.10, attack=0.001)
    bright = np.sin(2 * np.pi * freq * 3 * t) * 0.18 * np.exp(-t / 0.03)
    return norm((tri * e + bright) * level, level)


def glock(freq, dur=1.3, level=0.5):
    """钟琴 / 钢片琴：纯正弦 + 高倍泛音，长尾（小字附注、点亮）"""
    t = t_array(dur)
    e = exp_env(len(t), 0.42, attack=0.002)
    sig = np.sin(2 * np.pi * freq * t)
    sig += np.sin(2 * np.pi * freq * 2.76 * t) * 0.30 * np.exp(-t / 0.18)
    sig += np.sin(2 * np.pi * freq * 5.4 * t) * 0.12 * np.exp(-t / 0.09)
    return norm(sig * e * level, level)


def timpani(freq=98.0, dur=0.85, level=0.85):
    """定音鼓：低频带轻微音高下坠（核心定义句落地）"""
    t = t_array(dur)
    f = freq * (1 + 0.10 * np.exp(-t / 0.05))
    phase = 2 * np.pi * np.cumsum(f) / SR
    sig = np.sin(phase) * 0.8 + np.sin(2 * np.pi * f * 1.5 * t) * 0.2
    return norm(sig * np.exp(-t / 0.34) * level, level)


def woodblock(freq=760.0, dur=0.16, level=0.6):
    """木梆 / 木鱼：极短方波簇 + 噪声（面包落地「啪」）"""
    t = t_array(dur)
    sig = np.sign(np.sin(2 * np.pi * freq * t)) * 0.25
    sig += np.sin(2 * np.pi * freq * 1.62 * t) * 0.5
    sig += RNG.normal(0, 1, len(t)) * 0.14
    return norm(sig * np.exp(-t / 0.035) * level, level)


def shaker(dur=0.20, level=0.4, decay=0.055):
    """沙锤：带包络的高通噪声（线条扫过）"""
    t = t_array(dur)
    n = RNG.normal(0, 1, len(t))
    n = n - np.concatenate([[0.0], 0.88 * n[:-1]])
    e = adsr(len(t), 0.012, decay, release=0.08)
    return norm(n * e * level, level)


def whoosh(dur=0.62, level=0.42):
    """气声 whoosh：噪声 + 扫频带通感（场景转场）"""
    t = t_array(dur)
    n = RNG.normal(0, 1, len(t))
    # 简易带通：低通累加 + 去直流，中心频率随时间上扫
    lp = np.cumsum(n) / SR
    lp = lp - np.convolve(lp, np.ones(64) / 64, mode="same")
    sweep = np.sin(2 * np.pi * (240 + 900 * t / dur) * t)
    e = np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 1.6
    return norm((lp * 900 + n * 0.25 + sweep * 0.12) * e * level, level)


def sub_drop(dur=0.9, level=0.55):
    """低频下坠：面包从桌面滑落（画面下落动势）"""
    t = t_array(dur)
    f = 210 * np.exp(-t / 0.30) + 32
    phase = 2 * np.pi * np.cumsum(f) / SR
    e = np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 0.7
    return norm(np.sin(phase) * e * level, level)


def piano_chord(freqs, dur=1.6, level=0.5):
    """钢琴柱式和弦：基频 + 谐波，柔和起音（来源 / 年代卡）"""
    t = t_array(dur)
    out = np.zeros(len(t))
    for f in freqs:
        e = exp_env(len(t), 0.62, attack=0.006)
        out += (np.sin(2 * np.pi * f * t)
                + 0.30 * np.sin(2 * np.pi * f * 2 * t)
                + 0.12 * np.sin(2 * np.pi * f * 3 * t)) * e
    return norm(out * level, level)


def arp_up(freqs, step=0.09, dur=1.1, level=0.5):
    """上行琶音（钢片琴）：预告 / 钩子"""
    total = np.zeros(int(dur * SR))
    for i, f in enumerate(freqs):
        s = int(i * step * SR)
        note = glock(f, dur=dur - i * step, level=1.0)
        e = min(len(note), len(total) - s)
        if e > 0:
            total[s:s + e] += note[:e] * (0.9 ** i)
    return norm(total * level, level)


def tick(dur=0.075, level=0.35, freq=1450.0):
    """细点击：数字跳动 / 进度推进"""
    t = t_array(dur)
    sig = np.sin(2 * np.pi * freq * t) + RNG.normal(0, 1, len(t)) * 0.4
    return norm(sig * np.exp(-t / 0.012) * level, level)


def riser(dur=1.0, level=0.32):
    """上升铺垫：噪声 + 上行音阶（转场前蓄力）"""
    t = t_array(dur)
    n = RNG.normal(0, 1, len(t))
    f = 180 + 620 * (t / dur) ** 2
    tone = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.18
    e = (t / dur) ** 2
    return norm((n * 0.5 + tone) * e * level, level)


def bell_low(freq=196.0, dur=2.2, level=0.55):
    """低音管钟：金属泛音簇 + 长衰减（章节真相揭晓、庄重落定）"""
    t = t_array(dur)
    e = exp_env(len(t), 0.85, attack=0.004)
    sig = np.zeros(len(t))
    for mult, amp in [(1.0, 1.0), (2.0, 0.42), (2.76, 0.26),
                      (4.07, 0.16), (5.43, 0.09)]:
        sig += (np.sin(2 * np.pi * freq * mult * t) * amp
                * np.exp(-t / (0.85 / (1 + 0.35 * mult))))
    strike = RNG.normal(0, 1, len(t)) * np.exp(-t / 0.008) * 0.08
    return norm((sig * e + strike) * level, level)


def harp_gliss(step=0.045, dur=1.6, level=0.5):
    """竖琴刮奏：快速上行拨弦串（历史时间轴展开、片尾升华）"""
    freqs = [261.63, 293.66, 329.63, 392.00, 440.00, 523.25,
             587.33, 659.25, 783.99, 880.00, 1046.50]
    total = np.zeros(int(dur * SR))
    for i, f in enumerate(freqs):
        s = int(i * step * SR)
        note = pizzicato(f, dur=0.45, level=0.55)
        e = min(len(note), len(total) - s)
        if e > 0:
            total[s:s + e] += note[:e] * (0.92 ** i)
    return norm(total * level, level)


def clave(dur=0.09, freq=2100.0, level=0.5):
    """响棒：极短清亮木质点击（清单逐项打勾、要点逐条出现）"""
    t = t_array(dur)
    sig = (np.sin(2 * np.pi * freq * t)
           + 0.4 * np.sin(2 * np.pi * freq * 1.53 * t)
           + RNG.normal(0, 1, len(t)) * 0.25)
    return norm(sig * np.exp(-t / 0.016) * level, level)


def cymbal_swell(dur=1.8, level=0.4):
    """镲片渐强：反向噪声包络 + 高频闪烁（全片收束）"""
    t = t_array(dur)
    n = RNG.normal(0, 1, len(t))
    n = n - np.concatenate([[0.0], 0.86 * n[:-1]])
    e = (t / dur) ** 2.2
    shimmer = np.sin(2 * np.pi * np.cumsum(3200 + 1800 * t / dur) / SR) * 0.06
    return norm((n * 0.7 + shimmer) * e * level, level)


def add_at(buf, sig, at, gain=1.0):
    s = int(at * SR)
    e = min(len(sig), len(buf) - s)
    if e > 0 and s >= 0:
        buf[s:s + e] += sig[:e] * gain


# ---------------------------------------------------------------- BGM 编曲
# | C | Am | F | G |  4 小节循环，每小节 2s
PROG = [
    dict(name="C",  chord=[261.63, 329.63, 392.00], bass=130.81, arp=[523.25, 659.25, 783.99, 659.25]),
    dict(name="Am", chord=[220.00, 261.63, 329.63], bass=110.00, arp=[440.00, 523.25, 659.25, 523.25]),
    dict(name="F",  chord=[174.61, 220.00, 261.63], bass=87.31,  arp=[349.23, 440.00, 523.25, 440.00]),
    dict(name="G",  chord=[196.00, 246.94, 293.66], bass=98.00,  arp=[392.00, 493.88, 587.33, 493.88]),
]


def build_bgm():
    n = int(DURATION * SR)
    L = np.zeros(n)
    R = np.zeros(n)

    # 预生成复用音色
    k_strong = kick(0.42, 158, 46, 0.30, 1.0)
    k_soft = kick(0.32, 140, 52, 0.24, 0.62)
    sn = snare()
    hh = hat(level=0.13)
    hh_soft = hat(level=0.065)
    sh = shaker(level=0.22)

    for bar in range(BARS):
        c = PROG[bar % 4]
        t0 = bar * BAR

        # --- 低音鼓：重拍(第1拍)最重，第3拍稍弱 ---
        add_at(L, k_strong, t0, 0.92)
        add_at(R, k_strong, t0, 0.88)
        add_at(L, k_soft, t0 + 2 * BEAT, 0.80)
        add_at(R, k_soft, t0 + 2 * BEAT, 0.76)

        # --- 军鼓：第 2、4 拍 ---
        for b in (1, 3):
            add_at(L, sn, t0 + b * BEAT, 0.55)
            add_at(R, sn, t0 + b * BEAT, 0.58)

        # --- 踩镲：8 分音符，反拍略轻 ---
        for i in range(8):
            add_at(L, hh if i % 2 == 0 else hh_soft, t0 + i * BEAT / 2, 0.55)
            add_at(R, hh if i % 2 == 0 else hh_soft, t0 + i * BEAT / 2 + 0.004, 0.50)

        # --- 贝斯：每拍根音 ---
        for b in range(4):
            bf = c["bass"]
            seg = bass_note(bf, BEAT * 0.78)
            add_at(L, seg, t0 + b * BEAT, 0.42)
            add_at(R, seg, t0 + b * BEAT, 0.40)

        # --- 铺底 Pad：整小节和弦，慢起音 ---
        pad = pad_chord(c["chord"], BAR * 0.98)
        add_at(L, pad, t0, 0.16)
        add_at(R, pad, t0 + 0.008, 0.16)

        # --- 琶音 / Pluck：8 分音符律动 ---
        for i in range(8):
            f = c["arp"][i % 4]
            pl = marimba(f, dur=0.30, decay=0.10, level=0.20)
            add_at(L, pl, t0 + i * BEAT / 2, 0.55 if i % 2 == 0 else 0.34)
            add_at(R, pl, t0 + i * BEAT / 2 + 0.006, 0.50 if i % 2 == 0 else 0.30)

        # --- 每 4 小节循环末尾一次沙锤 fill ---
        if bar % 4 == 3:
            for i in range(3):
                add_at(L, sh, t0 + 3 * BEAT + i * BEAT / 6, 0.42 - i * 0.08)
                add_at(R, sh, t0 + 3 * BEAT + i * BEAT / 6 + 0.005, 0.40 - i * 0.08)

    out = np.column_stack([L, R])
    # 轻微柔化限幅，避免叠加削波
    out = np.tanh(out * 1.15) / np.tanh(1.15) * 0.88
    write_wav(AUDIO / "bgm.wav", out)
    return DURATION


def bass_note(freq, dur):
    t = t_array(dur)
    e = exp_env(len(t), 0.16, attack=0.004)
    sig = np.sin(2 * np.pi * freq * t) + 0.22 * np.sin(2 * np.pi * freq * 2 * t)
    return norm(sig * e, 0.9)


def pad_chord(freqs, dur):
    t = t_array(dur)
    out = np.zeros(len(t))
    for k, f in enumerate(freqs):
        det = 1 + (k - 1) * 0.0016
        out += (np.sin(2 * np.pi * f * det * t)
                + 0.18 * np.sin(2 * np.pi * f * det * 2 * t))
    e = adsr(len(t), 0.22, 0.35, release=0.45, s_level=0.72)
    return norm(out * e, 0.9)


# ---------------------------------------------------------------- 音效库
def build_sfx():
    items = {}

    def put(name, sig, desc, instrument):
        write_wav(SFX_DIR / f"{name}.wav", norm(sig, 0.9))
        items[name] = dict(
            file=f"audio/sfx/{name}.wav",
            instrument=instrument,
            usage=desc,
            duration=round(len(sig) / SR, 3),
        )

    # 场景落定 / 转场
    put("kick_deep", kick(0.50, 165, 44, 0.34, 1.0), "重拍落定、场景切换的锚点", "低音鼓 / Kick")
    put("timpani_hit", timpani(98.0, 0.95, 0.9), "核心定义句砸下", "定音鼓 / Timpani")
    put("whoosh", whoosh(0.62, 0.55), "横向扫线、场景转场", "气声 / Whoosh")
    put("shaker", shaker(0.22, 0.55), "分割线展开、细线扫过", "沙锤 / Shaker")
    put("riser", riser(1.0, 0.42), "转场前蓄力", "弦乐渐强 / Riser")

    # 文字出场（逐字）
    put("marimba_c5", marimba(523.25, 0.55, 0.24, 0.8), "标题第 1 字", "马林巴 C5")
    put("marimba_e5", marimba(659.25, 0.55, 0.24, 0.8), "标题第 2 字", "马林巴 E5")
    put("marimba_g5", marimba(783.99, 0.55, 0.24, 0.8), "标题第 3 字", "马林巴 G5")
    put("marimba_a5", marimba(880.00, 0.55, 0.24, 0.8), "标题第 4 字", "马林巴 A5")
    put("marimba_low", marimba(392.00, 0.50, 0.20, 0.75), "图标 / 要点出现", "马林巴 G4")

    # 关键词高亮
    put("pizz_low", pizzicato(440.00, 0.34, 0.7), "关键词高亮（一）", "拨弦 / Pizzicato A4")
    put("pizz_high", pizzicato(659.25, 0.34, 0.7), "关键词高亮（二）", "拨弦 / Pizzicato E5")

    # 小字、附注、数字
    put("glock", glock(1046.50, 1.25, 0.55), "英文副标 / 小字注释点亮", "钟琴 / Glockenspiel C6")
    put("tick", tick(0.075, 0.42), "数字跳动、进度推进", "木鱼点击 / Tick")
    put("arp_up", arp_up([523.25, 659.25, 783.99, 1046.50], 0.085, 1.15, 0.55),
        "片尾钩子 / 下集预告", "钢片琴上行琶音")

    # 拟音
    put("woodblock", woodblock(760.0, 0.18, 0.7), "面包落地「啪」", "木梆 / Woodblock")
    put("sub_drop", sub_drop(0.9, 0.62), "物体下落动势", "低频下坠 / Sub Drop")
    put("piano_chord", piano_chord([261.63, 329.63, 392.00], 1.7, 0.55),
        "年代 / 来源卡", "钢琴柱式和弦")

    # 正片新增：章节揭晓 / 时间轴 / 清单打勾 / 全片收束
    put("bell_low", bell_low(196.0, 2.2, 0.6), "章节真相揭晓、庄重落定", "低音管钟 / Tubular Bell")
    put("harp_gliss", harp_gliss(0.045, 1.6, 0.55), "历史时间轴展开、片尾升华", "竖琴刮奏 / Harp Glissando")
    put("clave", clave(0.09, 2100.0, 0.55), "清单逐项打勾、要点逐条出现", "响棒 / Clave")
    put("cymbal_swell", cymbal_swell(1.8, 0.42), "全片收束、终章定格", "镲片渐强 / Cymbal Swell")

    return items


def main():
    dur = build_bgm()
    sfx = build_sfx()
    manifest = {
        "bpm": BPM,
        "beat_seconds": BEAT,
        "bar_seconds": BAR,
        "time_signature": "4/4",
        "bgm": {
            "file": "audio/bgm.wav",
            "duration_seconds": dur,
            "bars": BARS,
            "loop": True,
            "note": "全片固定使用这一首，恒定 120 BPM，不换曲不变速",
        },
        "sfx": sfx,
    }
    (AUDIO / "audio-manifest.json").write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    print(f"BGM: {dur:.1f}s @ {BPM:.0f} BPM, {BARS} bars, {len(sfx)} sfx")
    for k, v in sfx.items():
        print(f"  {k:16s} {v['duration']:5.3f}s  {v['instrument']}")


if __name__ == "__main__":
    main()
