"""
科普定义动画 · 男声知性配音合成器（主题无关）

所有主题相关内容外置在 content/：
  content/meta.json  → voice / pitch（音色）
  content/vo.json    → lines[15]（15 段旁白稿，顺序对应 S1..S15）、sample（试听句）

硬约束（改主题也不能变）：
- 每场景 4s = 120 帧，场景切换 100% 落在 120BPM 重拍。
- 每段 VO 起点 = 该场重拍（0/4/8/.../56s），必须 <= 3.65s，
  留 0.35s 呼吸，绝不跨到下一场造成人声叠加。
- 因此 VO 用「同义口语稿」（15~20 字），完整原句留在中文字幕与图形卡片里，
  形成声画互补；语速自适应，最长的段才提速，保持知性从容。

输出：
- public/audio/vo/S01.wav .. S15.wav（44.1kHz / 单声道 / PCM16，无编码器延迟）
- public/audio/vo/manifest.json（逐段文本 / 语速 / 实测时长 / 起点秒）
- out/vo-samples/voice-*.mp3（3 个男声音色对比小样）
"""
from __future__ import annotations

import asyncio
import json
import subprocess
import wave
from pathlib import Path

import edge_tts
import numpy as np

ROOT = Path(__file__).resolve().parent.parent
VO_DIR = ROOT / "public" / "audio" / "vo"
SAMPLE_DIR = ROOT / "out" / "vo-samples"
TMP = ROOT / "out" / "_vo_tmp"
for d in (VO_DIR, SAMPLE_DIR, TMP):
    d.mkdir(parents=True, exist_ok=True)

META = json.loads((ROOT / "content" / "meta.json").read_text(encoding="utf-8"))
VO_CFG = json.loads((ROOT / "content" / "vo.json").read_text(encoding="utf-8"))

# 默认 zh-CN-YunyangNeural = Professional / Reliable（新闻解说质感）→ 最贴「知性男声」
# 备选：YunxiNeural（Lively/Sunshine，偏年轻）、YunjianNeural（Passion，偏澎湃）
VOICE = META.get("voice", "zh-CN-YunyangNeural")
PITCH = META.get("pitch", "-2Hz")
LINES = VO_CFG["lines"]
assert len(LINES) == 15, f"旁白稿需要正好 15 段，当前 {len(LINES)} 段"
SAMPLE_TEXT = VO_CFG.get("sample", LINES[0] + " " + LINES[-1])

RATE_LADDER = ["+0%", "+6%", "+12%", "+18%", "+24%"]
MAX_DURATION = 3.65     # 秒；4s 场景留 0.35s 呼吸
RATE = 44100


def run(cmd: list[str]) -> None:
    subprocess.run(cmd, check=True, capture_output=True)


def trim_and_write(src: Path, dst: Path) -> float:
    """裁掉 TTS 首尾静音，留 20ms head / 70ms tail，并做 4ms 淡入淡出防爆音。"""
    with wave.open(str(src), "rb") as w:
        nch, sw, fr, nframes = w.getnchannels(), w.getsampwidth(), w.getframerate(), w.getnframes()
        raw = w.readframes(nframes)
    a = np.frombuffer(raw, dtype="<i2").astype(np.float32) / 32768.0
    if nch == 2:
        a = a.reshape(-1, 2).mean(axis=1)
    assert fr == RATE and sw == 2, (fr, sw)

    win = int(0.01 * fr)
    blocks = len(a) // win
    rms = np.sqrt(np.mean(a[: blocks * win].reshape(blocks, win) ** 2, axis=1))
    idx = np.where(rms > 10 ** (-45 / 20))[0]
    if len(idx) == 0:
        s, e = 0, len(a)
    else:
        s = max(0, idx[0] * win - int(0.020 * fr))
        e = min(len(a), (idx[-1] + 1) * win + int(0.070 * fr))

    out = a[s:e].copy()
    fade = int(0.004 * fr)
    if len(out) > 2 * fade:
        out[:fade] *= np.linspace(0, 1, fade)
        out[-fade:] *= np.linspace(1, 0, fade)
    pcm = (np.clip(out, -1, 1) * 32767).astype("<i2").tobytes()
    with wave.open(str(dst), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(RATE)
        w.writeframes(pcm)
    return len(out) / RATE


async def synth(text: str, voice: str, rate: str, mp3: Path) -> None:
    await edge_tts.Communicate(text, voice, rate=rate, pitch=PITCH).save(str(mp3))


async def build_line(i: int, text: str) -> dict:
    mp3 = TMP / f"S{i:02d}.mp3"
    raw = TMP / f"S{i:02d}-raw.wav"
    dst = VO_DIR / f"S{i:02d}.wav"

    chosen = None
    for rate in RATE_LADDER:
        await synth(text, VOICE, rate, mp3)
        run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", str(mp3),
             "-ac", "1", "-ar", str(RATE), "-c:a", "pcm_s16le", str(raw)])
        dur = trim_and_write(raw, dst)
        if dur <= MAX_DURATION:
            chosen = (rate, dur)
            break
    if chosen is None:
        chosen = (RATE_LADDER[-1], dur)
        print(f"  !! S{i:02d} 仍超长 {dur:.3f}s，请精简文案")

    rate, dur = chosen
    return {
        "id": i,
        "file": f"audio/vo/S{i:02d}.wav",
        "text": text,
        "chars": len(text),
        "rate": rate,
        "duration": round(dur, 3),
        "startSecond": round((i - 1) * 4.0, 2),
        "startFrame": (i - 1) * 120,
        "endSecond": round((i - 1) * 4.0 + dur, 3),
        "headroom": round(4.0 - dur, 3),
    }


async def samples() -> None:
    for name in ["zh-CN-YunyangNeural", "zh-CN-YunxiNeural", "zh-CN-YunjianNeural"]:
        out = SAMPLE_DIR / f"voice-{name.split('-')[-1]}.mp3"
        await synth(SAMPLE_TEXT, name, "+0%", out)


async def main() -> None:
    print(f"主题: {META['topic']}  主音色: {VOICE}  pitch={PITCH}  单段上限={MAX_DURATION}s")
    print("-" * 74)
    rows = []
    for i, line in enumerate(LINES, 1):
        r = await build_line(i, line)
        rows.append(r)
        print(f"S{i:02d}  {r['chars']:2d}字  rate {r['rate']:>4}  "
              f"{r['duration']:.3f}s  余量 {r['headroom']:.3f}s  | {line}")
    print("-" * 74)

    (VO_DIR / "manifest.json").write_text(
        json.dumps({
            "voice": VOICE,
            "pitch": PITCH,
            "sceneSeconds": 4.0,
            "maxDuration": MAX_DURATION,
            "note": "VO 为同义口语稿；完整原句保留在中文字幕与图形卡片。起点=每场重拍。",
            "lines": rows,
        }, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )

    await samples()
    total = sum(r["duration"] for r in rows)
    print(f"15 段合计 {total:.2f}s / 全片 60.00s，最长 {max(r['duration'] for r in rows):.3f}s")
    print(f"已写出 {VO_DIR}/manifest.json 与 15 个 wav；音色小样在 {SAMPLE_DIR}")
    for f in TMP.glob("*"):
        f.unlink()


if __name__ == "__main__":
    asyncio.run(main())
