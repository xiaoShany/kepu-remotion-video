# kepu-remotion-video

> 给一个科普定义，一步到位产出「同款」60 秒知识科普视频 —— 横屏 1920×1080 或竖屏 1080×1920，任选其一。

这是一个 **Agent Skill** —— 把一次完整实测验证过的视频生产流程固化成可复用规范，交给 AI Agent 执行。它不是 npm 包：把它放进 Agent 的 skills 目录，然后在对话里说一句「**用同款视频做一期熵增定律，要竖屏**」即可加载。

产出物包含：配音成片 MP4、节拍与音效对照表 HTML、跨全片 15 帧验收拼图。

| 横屏成片抽帧（墨菲定律） | 竖屏成片抽帧（蝴蝶效应，15 场） |
|---|---|
| ![横屏预览](docs/preview.png) | ![竖屏预览](docs/preview-portrait.jpg) |

## 成片规格

| 项 | 值 |
|---|---|
| 工具链 | Remotion 4.0.548 + React 18 + TypeScript |
| 尺寸 / 帧率 | **横屏 1920×1080**（16:9）或 **竖屏 1080×1920**（9:16）· 30fps · 由 `--orient` 决定，只渲染选中的那一版 |
| 结构 | 15 场景 × 120 帧 = **1800 帧 / 60.011s**（每场景 4s） |
| 音乐 | 固定 BGM 一首，120 BPM，全片不换曲不变速 |
| 对齐 | 场景切换 100% 落重拍（0/4/8…56s）；每场 4 个事件簇 `+0 / +30 / +60 / +90` 帧 |
| 音效 | 约 128 条 / 22 类乐器，每个关键动作一条，同帧最多 3 条 |
| 人声 | 男声知性（Edge-TTS `zh-CN-YunyangNeural`, pitch -2Hz），15 段旁白 |
| 字幕 | 全片中文字幕，停留 4s |
| 混音 | -16 LUFS / 真峰 -1.3dBFS，无削波 |
| 交付 | 配音 MP4 + 节拍音效对照表 HTML + 15 帧验收拼图 |

## 双画幅：横屏 / 竖屏

`init_project.mjs --orient landscape|portrait|both` 决定默认渲染画幅（默认 `landscape`）。`both` 也只默认跑横屏，需要竖屏时手动执行 `render:vo:portrait` —— **生成时明确指定画幅，不会白渲两版**。工程里始终注册 4 个 composition（横竖 × 无配音/配音），`Film` 按 `height > width` 切换版式，`meta.orientation` 记录所选画幅，`check_gate.mjs` 校验「声明的画幅」与「render 脚本指向的 composition」一致。

竖屏不裁边、不拉伸：16:9 画面完整等比缩进画面窗口（占竖屏高度 31.6%，这是几何上限），空出的上下空间由页眉 / 字幕 / 底部海报区构成信息卡。场景组件**一律按 1920×1080 写一次**，横竖共用。

竖屏字号分两层，各管各的、互不影响（用户实片核验后定的基线）：

| 层 | 处理 |
|---|---|
| 画面窗口**内**（中间动画区） | `src/portraitStageCss.ts` 的分档 CSS 只作用于 `.portraitStage`，把场景内 ≤54px 小字按原字号放大（20px→32px、30px→44px、36px→49px、54px→59px），>60px 的标题保持原值以免撑破构图；末尾 `text-wrap: balance` 消除定宽列放大后折行的末行孤字。**横屏不注入这段 CSS** |
| 画面窗口**外**（页眉 / 字幕 / 底部海报） | 按 1080×1920 全屏坐标重排，但**保持原定字号**：字幕 43/47/52、页眉 26/23/23、底部期号 42 / 品牌 21、进度条 4px、`PORTRAIT.subMaxW = 964` |

实测横屏成片与改动后重渲静帧 **SHA256 逐字节一致，零回归**。若某场是信息密集图表、放大后仍不可读，可在该场景用 `useVideoConfig()` 判断 `height > width` 写竖屏原生布局，并在 `storyboard.ts` 标 `portraitNative: true` 跳过缩放容器。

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
node scripts/init_project.mjs --topic "熵增定律" --out ./my-project --orient landscape
#                                                     ↑ 或 portrait（发小红书/抖音）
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

`--with-example` 可载入「墨菲定律」完整参考实现当 few-shot。`--orient portrait` 会把默认 `render:vo` / `render` / `still` 改写为竖屏 composition，输出名仍复用 `film-60s-vo.mp4` 以便 `finalize:vo` 直接收尾。Python 需带 `numpy` 与 `edge-tts`；另需 Node 22、ffmpeg、`npx remotion browser ensure`。长编码请放后台运行、`--concurrency=2`，作业目录放在剩余空间充足的盘；C 盘空间不足会导致进程被 SIGTERM，且**不要改 `TMP/TEMP`**（Chrome 会连接超时）。

## 门禁：防止风格漂移

`check_gate.mjs` 是硬闸，任一不过直接拒绝渲染：占位符清零、旁白正好 15 段且全中文、场景起点全是 120 的倍数、音效同帧 ≤3 条、`TOTAL_FRAMES === 1800`、交付产物齐全；另有两条画幅校验：`meta.orientation` 必须与 render 脚本指向的 composition 一致，竖屏工程必须带 `src/portraitStageCss.ts`（画面窗口内小字放大层）。

## 验收链

- `tsc --noEmit` + `check_sync.mjs`：15 场 / 1800 帧 / 128 音效 / 22 音色 / BGM 覆盖全片
- 跨全片抽 15 帧拼图，逐场景核对中文字幕与布局
- `verify_vo.py`：**两版 1800 帧 framemd5 逐帧哈希完全一致**（硬证明只换音轨）+ 语音带 300–3400Hz 能量检测 **15/15 场**说话窗显著抬升、场尾回落
- 响度 -16 LUFS / 真峰 -1.3dBFS / 48kHz / 60.011s
- 竖屏版：1080×1920 / 1800 帧 / 60.011s，15 场拼图字幕零越界、动画区小字零溢出；横屏静帧与改前基线 **SHA256 逐字节一致**（零回归）

所有实测踩坑（3s 破坏对齐、逐拍卡片与音效差 1s、TTS 首尾静音与数字读错、loudnorm 把采样率抬到 96kHz、AAC 重编码把时长撑到 60.100s、Edge 旧无头模式失效、竖屏裁边导致标题贴边、横竖共用 Subtitle 样式污染横屏、`text-wrap: balance` 在 flex 子项上不生效等）集中在 [references/pitfalls.md](references/pitfalls.md)。

## 参考实现

`assets/example/` 是「墨菲定律」完整参考实现：内容层（起源真相 1949 / MX981 / 16 个传感器装反、数学本质 1 − (1−p)ⁿ、心理机制确认偏误 / 选择性记忆 / 负面偏差 / 可得性启发、工程与日常用法）加上完整的 `Root` / `Film` / `Chrome` / `Subtitle` 竖屏版式组件，`--with-example` 生成后可 `tsc` 直接编译通过。史实与数值均经多源交叉核验，来源有分歧处在画面里显式标注。

## 已知限制

- 换主题时 15 个场景组件的**视觉图形**仍需按新知识点重写。skill 提供骨架、规范与完整范例，但无法凭空生成图形 —— 这是「同款」里唯一必须由模型或人工创作的部分。
- 旁白不逐字念字幕（原因见上）。若坚持逐字念，只能二选一：提速到 +25%~+40%（知性感下降），或改 8s/场景（全片 120s，重拍对齐不变）。
- 竖屏为「完整不裁」方案，16:9 画面在 9:16 画布里最多占 31.6% 高度。动画区小字靠 `portraitStageCss.ts` 放大已可读，但若要让图表铺满竖屏，只能逐场写 `portraitNative` 原生布局，成本更高。

## 目录

```
kepu-remotion-video/
├── SKILL.md                  # Agent 入口：7 步 SOP、参数、资源索引
├── README.md
├── LICENSE
├── scripts/
│   ├── init_project.mjs      # 一句话建工程（15 场占位 + 128 条基线音效 + --orient 画幅）
│   └── check_gate.mjs        # 交付前硬门禁（含画幅一致性 / 竖屏放大层检查）
├── references/
│   ├── spec.md               # 不可变规格 / 双画幅规则 / 色板 / 混音增益
│   ├── content-design.md     # 15 场结构 / 史实核验 / 文案规则 / brand·pitch·orientation
│   ├── scene-components.md   # 组件骨架 / 事件簇 / 母题替换 / 竖屏写法
│   └── pitfalls.md           # 全部实测踩坑与修法（含竖屏字号与画幅）
├── assets/
│   ├── template/             # 主题无关的 Remotion 骨架 + 全部脚本
│   │   └── src/portraitStageCss.ts   # 仅竖屏注入：动画区小字分档放大 + 均衡断行
│   └── example/              # 墨菲定律完整内容层（few-shot 范例，含 Root / Film / 竖屏版式）
└── docs/
    ├── preview.png           # 横屏成片抽帧
    └── preview-portrait.jpg  # 竖屏 15 场验收拼图
```

## 协议

MIT — 见 [LICENSE](LICENSE)。
