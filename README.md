# kepu-remotion-video

> 给一个科普定义，一步到位产出「同款」60 秒知识科普视频。

这是一个 **Agent Skill** —— 把一次完整实测验证过的视频生产流程固化成可复用规范，交给 AI Agent 执行。它不是 npm 包：把它放进 Agent 的 skills 目录，然后在对话里说一句「**用同款视频做一期熵增定律**」即可加载。

产出物包含：配音成片 MP4、节拍与音效对照表 HTML、跨全片 15 帧验收拼图。

![墨菲定律成片抽帧（片头 5 场）](docs/preview.png)

## 成片规格

| 项 | 值 |
|---|---|
| 工具链 | Remotion 4.0.548 + React 18 + TypeScript |
| 尺寸 / 帧率 | 1920×1080 · 30fps · 16:9 |
| 结构 | 15 场景 × 120 帧 = **1800 帧 / 60.011s**（每场景 4s） |
| 音乐 | 固定 BGM 一首，120 BPM，全片不换曲不变速 |
| 对齐 | 场景切换 100% 落重拍（0/4/8…56s）；每场 4 个事件簇 `+0 / +30 / +60 / +90` 帧 |
| 音效 | 约 128 条 / 22 类乐器，每个关键动作一条，同帧最多 3 条 |
| 人声 | 男声知性（Edge-TTS `zh-CN-YunyangNeural`, pitch -2Hz），15 段旁白 |
| 字幕 | 全片中文字幕，停留 4s |
| 混音 | -16 LUFS / 真峰 -1.3dBFS，无削波 |
| 交付 | 配音 MP4 + 节拍音效对照表 HTML + 15 帧验收拼图 |

## 核心机制：一张节拍网格

固定 BGM 由 `make_audio.py` 用固定随机种子确定性合成（128s / 64 小节 / 恒定速度 / 可无缝循环 / 免版权），**全片只此一首、不换曲不变速**。`analyze_beats.py` 再用「谱通量 onset 包络 + 自相关 + 梳状滤波」从音频信号**实测** BPM 与重拍秒表，生成 `beatmap.json`，而不是直接抄参数。

30fps + 120BPM ⇒ 1 小节 = 2s = 60 帧，1 拍 = 15 帧。于是：

- 15 个场景起点 = 帧 `0 / 120 / … / 1680`，100% 落在重拍；
- 每场 4 个事件簇 `+0 / +30 / +60 / +90`，逐条画面元素按 15 帧错峰；
- 音效帧号**严格等于**画面元素出现的帧号。

### 为什么是 4s 而不是 3s

| 方案 | 每拍帧数 | 切换点 | 结论 |
|---|---|---|---|
| 3s / 场景 | 22.5 帧（非整帧） | 交替落进弱拍 | 破坏重拍对齐 |
| **4s / 场景（2 小节）** | **15 帧整** | **100% 重拍** | 采用 |

## 声画互补（一个刻意的设计）

4s 场景的旁白窗口只有 3.65s。实测「云扬」念 27 字的完整字幕，`-8%` 需 5.81s、即使 `+40%` 仍需 3.84s —— 逐字念会把「知性」变成快嘴。因此旁白用 15~20 字的同义口语稿，完整原句、数字与术语留在中文字幕和图形卡片里：**耳朵听主线，眼睛读细节**。

## 三层解耦

| 层 | 路径 | 换主题时 |
|---|---|---|
| 通用层 | `assets/template/` | 直接复制，一行不改 |
| 内容层 | `content/*.json`、`src/storyboard.ts`、`src/scenes/Scene1..15.tsx`、`src/components/Toast.tsx` | 按主题重写 |
| 编排层 | `scripts/init_project.mjs`、`scripts/check_gate.mjs` | 自动执行 |

仓库只有约 100KB 文本，**不带任何音频二进制**：固定种子可确定性重生成 BGM 与 22 类音效，每次结果完全一致。

## 快速开始

### 作为 Agent Skill（推荐）

```bash
git clone https://github.com/xiaoShany/kepu-remotion-video.git \
  ~/.workbuddy/skills/kepu-remotion-video
```

之后在对话里给出概念名即可。完整 7 步工作流见 [SKILL.md](SKILL.md)。

### 手动建工程

```bash
node scripts/init_project.mjs --topic "熵增定律" --out ./my-project
cd my-project
npm install
python tools/make_audio.py       # BGM + 22 类音效
python tools/analyze_beats.py    # 实测 BPM -> beatmap.json
python tools/make_vo.py          # 15 段男声旁白
node <skill-dir>/scripts/check_gate.mjs --out .   # 占位符清零前拒绝渲染
npx tsc --noEmit
npm run render:vo
npm run finalize:vo
```

`--with-example` 可载入「墨菲定律」完整参考实现当 few-shot。Python 需带 `numpy` 与 `edge-tts`；另需 Node 22、ffmpeg、`npx remotion browser ensure`。长编码请放后台运行并把作业目录放在剩余空间充足的盘，C 盘空间不足会导致进程被 SIGTERM。

## 门禁：防止风格漂移

`check_gate.mjs` 是硬闸，任一不过直接拒绝渲染：占位符清零、旁白正好 15 段且全中文、场景起点全是 120 的倍数、音效同帧 ≤3 条、`TOTAL_FRAMES === 1800`、交付产物齐全。

## 验收链

- `tsc --noEmit` + `check_sync.mjs`：15 场 / 1800 帧 / 128 音效 / 22 音色 / BGM 覆盖全片
- 跨全片抽 15 帧拼图，逐场景核对中文字幕与布局
- `verify_vo.py`：**两版 1800 帧 framemd5 逐帧哈希完全一致**（硬证明只换音轨）+ 语音带 300–3400Hz 能量检测 **15/15 场**说话窗显著抬升、场尾回落
- 响度 -16 LUFS / 真峰 -1.3dBFS / 48kHz / 60.011s

所有实测踩坑（3s 破坏对齐、逐拍卡片与音效差 1s、TTS 首尾静音与数字读错、loudnorm 把采样率抬到 96kHz、AAC 重编码把时长撑到 60.100s、Edge 旧无头模式失效等）集中在 [references/pitfalls.md](references/pitfalls.md)。

## 参考实现

`assets/example/` 是「墨菲定律」完整内容层：起源真相（1949 / MX981 / 16 个传感器装反）、数学本质（1 − (1−p)ⁿ 与反推单次失败率）、心理机制（确认偏误 / 选择性记忆 / 负面偏差 / 可得性启发）、工程与日常用法。史实与数值均经多源交叉核验，来源有分歧处在画面里显式标注。

## 已知限制

- 换主题时 15 个场景组件的**视觉图形**仍需按新知识点重写。skill 提供骨架、规范与完整范例，但无法凭空生成图形 —— 这是「同款」里唯一必须由模型或人工创作的部分。
- 旁白不逐字念字幕（原因见上）。若坚持逐字念，只能二选一：提速到 +25%~+40%（知性感下降），或改 8s/场景（全片 120s，重拍对齐不变）。

## 目录

```
kepu-remotion-video/
├── SKILL.md                  # Agent 入口：7 步 SOP、参数、资源索引
├── README.md
├── LICENSE
├── scripts/
│   ├── init_project.mjs      # 一句话建工程（15 场占位 + 128 条基线音效）
│   └── check_gate.mjs        # 交付前硬门禁
├── references/
│   ├── spec.md               # 不可变规格 / 色板 / 混音增益
│   ├── content-design.md     # 15 场结构 / 史实核验 / 文案规则
│   ├── scene-components.md   # 组件骨架 / 事件簇 / 母题替换
│   └── pitfalls.md           # 全部实测踩坑与修法
├── assets/
│   ├── template/             # 主题无关的 Remotion 工程骨架 + 全部脚本
│   └── example/              # 墨菲定律完整内容层（few-shot 范例）
└── docs/preview.png
```

## 协议

MIT — 见 [LICENSE](LICENSE)。
