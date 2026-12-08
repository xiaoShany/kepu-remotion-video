---
name: kepu-remotion-video
description: 把一个科普定义或概念名一步到位生成同款 Remotion 知识科普视频（横屏 1920×1080 或竖屏 1080×1920 / 30fps / 60s / 15 场景 / 120BPM 重拍对齐 / 男声知性配音 + 全中文字幕 / 每个关键动作配契合画面的乐器音效）。当用户给出「墨菲定律」「熵增定律」「奥卡姆剃刀」这类概念并要求做科普视频、知识讲解动画，或要求「按上次那个模板/风格再做一期」「做个同款视频」时，应加载本技能。也适用于需要竖屏版发小红书/抖音、实测固定音乐的 BPM 与重拍秒表、把重点文字出场和场景切换对齐拍点、为逐动作配乐器音效、以及产出节拍与音效对照表的 Remotion 工程任务。
agent_created: true
---

# 科普定义 → 同款 Remotion 视频

## 目标

接收一句科普定义或概念名，产出一部与参考片**规格完全一致**的 60s 知识科普视频，并附节拍/分镜/音效对照表。默认**一步到位直出完整配音版**，不插入「先做 10s 确认风格」环节；仅当用户明确说「先做开头看看」「先确认风格」时，才渲染 `MurphyIntro`（20s 片头）并等待确认。

先完整阅读 `references/spec.md` 的「不可变规格」与「不可改 / 可改清单」，再开始任何文件操作。

## 固定产物（换主题也不变）

| 项 | 值 |
|---|---|
| 尺寸 / 帧率 | 横屏 **1920×1080** 或竖屏 **1080×1920** · 30fps · 由 `--orient` 决定 |
| 结构 | 15 场景 × 120 帧 = **1800 帧 / 60.011s** |
| 节奏 | 固定 BGM 一首，120 BPM；场景切换 100% 落重拍（0/4/8…56s） |
| 场景内 | 4 个事件簇 `f+0 / f+30 / f+60 / f+90` |
| 音效 | 约 128 条、22 类乐器，**同帧最多 3 条** |
| 人声 | 男声知性（默认 `zh-CN-YunyangNeural`, pitch -2Hz），15 段旁白 |
| 字幕 | 全片中文字幕，停留 4s；无配音之外的任何人声 |
| 响度 | -16 LUFS / TP -1.5dBFS，真峰约 -1.3dBFS 无削波 |
| 交付 | 配音版 MP4 + 节拍与音效对照表 HTML + 验收拼图 |

关键约束：**4s 场景的旁白窗口只有 3.65s**，因此旁白用同义口语稿（15~20 字），完整原句、数字与术语留在中文字幕和图形卡片里，形成声画互补。禁止为「逐字念字幕」把语速提到 +25% 以上（会失去知性气质）；用户若坚持，需明确告知代价或改用 8s/场景（全片 120s）。

## 工作流（7 步）

### 步骤 1 · 解析主题并核验事实

按 `references/content-design.md` §1 回答「定义 / 机制 / 误解 / 用法」四问，映射成 4 个真相章节。用 WebSearch 做至少 2 个独立来源的交叉核验，年份、人名、实验、数值逐项确认；来源有分歧时准备在画面里显式标注。所有概率与数值用 Python 现场精算，不手抄。把结果整理成 `content/facts.json` 的三元组。

### 步骤 2 · 初始化工程

运行本技能目录下的初始化器（用户级 skill 默认位于 `~/.workbuddy/skills/kepu-remotion-video/`）：

```bash
node <skill-dir>/scripts/init_project.mjs --topic "主题名" --out "<工作区>/视频项目/主题名" --orient portrait
```

`--orient` 决定默认渲染画幅，**只渲染指定的那一版**，另一版不参与编码（不额外耗时、不占磁盘）：

| 值 | 用途 | 效果 |
|---|---|---|
| `landscape`（默认） | B 站 / YouTube / 课程 | `npm run render:vo` 出 1920×1080 |
| `portrait` | 小红书 / 抖音 / 视频号 | `npm run render:vo` 直接出 1080×1920，命令与文件名不变 |
| `both` | 两个平台都要 | 默认仍走横屏，需要时手动跑 `render:portrait` / `render:vo:portrait` |

工程里始终注册 4 个 composition（横竖 × 无配音/配音），画幅由 composition 尺寸决定，`Film` 内部按 `height > width` 切换版式。`meta.orientation` 记录所选画幅，`check_gate.mjs` 会校验「声明的画幅」与「render 脚本指向的 composition」一致，防止渲染错画幅。

该命令复制 `assets/template/` 的通用层，并生成带 `【待填】` 的内容层：15 场占位分镜、按 4 事件簇自动排好的 128 条音效、15 个占位场景组件、3 个 `content/*.json`。

需要参考完整实现时，另建一份只读范例工程：`node <skill-dir>/scripts/init_project.mjs --topic "墨菲定律" --out /tmp/kepu-example --with-example`，然后阅读其 `src/storyboard.ts`、`src/scenes/`、`content/`。**不要把范例内容直接当新主题交付**。

### 步骤 3 · 填写内容层

改写 `content/meta.json`（主题、副标、母题、4 个真相名、主线概述）、`content/vo.json`（正好 15 段，全中文，见 §4 规则）、`content/facts.json`、`src/storyboard.ts`（15 场 `subtitle` / `brief` / 每条音效的 `action`）。音效帧号必须等于画面元素出现的帧号。规则见 `references/content-design.md` §3–§4。

### 步骤 4 · 重写视觉层

按 `references/scene-components.md` 逐个重写 `src/scenes/Scene1.tsx` … `Scene15.tsx`，并把 `src/components/Toast.tsx` 换成该主题的具象母题（文件名与 props 固定）。遵守 4 事件簇、delay `[0,15,30,60]`、`y 200–780` 图形区、持续运动、以及「不自己画页眉/字幕条」。

场景一律按 1920×1080 坐标写，竖屏渲染时 `Film` 会自动把它等比缩进画面窗口（占竖屏 31.6%，这是 16:9 进 9:16 的几何上限），**场景组件无需改动**。

竖屏字号分两层，各管各的、互不影响（用户核验后定的基线，勿再互换）：

- **画面窗口内（中间动画区）**：`src/portraitStageCss.ts` 的一组分档 CSS 只作用于 `.portraitStage`，把场景内 ≤54px 的小字按原字号平滑放大（20px→32px、30px→44px、54px→59px，竖屏实际显示约 18→33px），大于 60px 的标题/大字保持原值以免撑破构图。横屏不注入这段 CSS，逐字零回归。改倍率只改这一个文件，场景组件照常按横屏习惯写 `fontSize: 20`；文件末尾还有一条 `text-wrap: balance`，用来消除定宽列内文字放大后折行产生的末行孤字。
- **画面窗口外（页眉 / 字幕 / 底部海报区）**：按 `1080×1920` 全屏坐标重排，但**保持原定字号**（字幕 43/47/52、页眉 26/23/23、底部期号 42 / 品牌 21、进度条 4px、`PORTRAIT.subMaxW = 964`），不要放大——用户明确核验过这层保持原大小。

若某场是信息密集的图表、放大后仍不可读，可在该场景内用 `useVideoConfig()` 判断 `height > width` 写竖屏专属布局，并在 `storyboard.ts` 里给该场加 `portraitNative: true`——`Film` 会跳过缩放容器，由该场景自己按 1080×1920 排版（内容需避开 `PORTRAIT.subY` 以下的字幕区）。

### 步骤 5 · 生成音频与节拍数据

```bash
cd "<工程目录>"
npm install
<PY> tools/make_audio.py        # 固定种子确定性合成 BGM + 22 类音效
<PY> tools/analyze_beats.py     # 实测 BPM / 重拍秒表 -> public/beatmap.json + src/beatmap.json
<PY> tools/make_vo.py           # 15 段旁白 + 3 个音色小样 -> public/audio/vo/
```

`<PY>` 使用带 `numpy` 与 `edge-tts` 的隔离 Python 环境；若不存在，用托管 Python 建 venv 并 `pip install numpy edge-tts`。检查 `make_vo.py` 输出：每段必须 ≤ 3.65s、无 `!!` 超长警告。环境另需 Node 22、ffmpeg、`npx remotion browser ensure`（不要给 Edge 传 `--browser-executable`）。

### 步骤 6 · 门禁、编译与渲染

```bash
node <skill-dir>/scripts/check_gate.mjs --out "<工程目录>"     # 占位符清零 + 结构自洽，失败即停
cd "<工程目录>"
node tools/check_sync.mjs
node tools/export_table.mjs
npx tsc --noEmit
npm run render:vo        # 1800 帧，后台运行，约 5~6 分钟
npm run finalize:vo      # loudnorm -16 LUFS，必须含 -ar 48000 -t 60.011
```

可选：`npm run render` 出无配音版用于逐帧哈希对比；`npm run render:intro` 出 20s 片头对比版。长编码放 D 盘并以后台任务运行，避免 C 盘空间不足导致 `SIGTERM`。

**用户明确说「不需要无配音版」时**：不跑 `npm run render`，步骤 7 改用 `verify_vo.py --solo` + `check_gate.mjs --final --vo-only`，省掉一整轮 5~6 分钟渲染。此时逐帧哈希比对不适用，改由 VO 参考轨的相关性证明人声按重拍混入。

### 步骤 7 · 验收与交付

```bash
<PY> tools/verify_vo.py                                   # 双版：逐帧哈希 + 语音带能量硬校验
<PY> tools/verify_vo.py --solo                            # 单版：VO 参考轨 + 语音带能量硬校验
node <skill-dir>/scripts/check_gate.mjs --out "<工程目录>" --final [--vo-only]
ffmpeg ... select + tile ...                              # 跨全片抽 15 帧做验收拼图
```

双版模式 `verify_vo.py` 必须报「两版 1800 帧 framemd5 完全一致」与「15/15 场检出人声」；`--solo` 模式必须报「15/15 场成片包络与 VO 参考轨吻合」。把 `out/film-60s-vo.mp4` 按主题重命名后连同 `out/节拍与音效对照表.html`、验收拼图一起交付；用 `present_files` 打开。所有踩坑与修法集中在 `references/pitfalls.md`，遇到异常先查该文件。

## 参数与开关

| 参数 | 默认 | 说明 |
|---|---|---|
| `--topic` | 必需 | 科普定义 / 概念名，写入 `content/meta.json` 与对照表标题 |
| `--out` | 必需 | 新工程目录；已存在时需加 `--force` |
| `--orient` | `landscape` | 画幅：`landscape` 1920×1080 / `portrait` 1080×1920 / `both`。会改写 `npm run render:vo` 指向的 composition，只编码选中的那一版 |
| `--with-example` | 关 | 载入墨菲定律完整参考实现，用于验证或阅读范例 |
| `meta.voice` | `zh-CN-YunyangNeural` | 换男声音色只改这里并重跑 `make_vo.py`；备选 `YunxiNeural`（年轻）、`YunjianNeural`（澎湃） |
| `meta.pitch` | `-2Hz` | 略压低更沉稳；用户说「音调增强 / 更明亮 / 更清亮」时改成正值（推荐 `+8Hz`，跨度明显但不发尖），改完只需重跑 `make_vo.py` 并重渲染，**画面一帧不用改** |
| `--vo-only`（门禁） | 关 | 用户只要配音版时，`check_gate.mjs --final` 加 `--vo-only`，跳过 `out/film-60s.mp4` 检查 |
| `--solo`（验收） | 关 | `verify_vo.py --solo` 用 15 段 VO 素材拼参考轨做单版人声硬校验，无需渲染无配音版 |

## 资源索引

| 路径 | 用途 | 何时读 |
|---|---|---|
| `references/spec.md` | 不可变规格、色板、节奏铁律、混音增益、不可改清单 | 步骤 1 之前必读 |
| `references/content-design.md` | 15 场结构、史实核验、字幕/旁白规则、墨菲定律完整范例 | 步骤 1、3 |
| `references/scene-components.md` | 组件骨架、事件簇 delay、图形片段、母题替换 | 步骤 4 |
| `references/pitfalls.md` | 全部实测踩坑与修法（渲染 / 同步 / 混音 / 归一化 / 验收） | 出错时、步骤 6–7 |
| `scripts/init_project.mjs` | 复制通用层 + 生成占位内容层 + 128 条基线音效 | 步骤 2 |
| `scripts/check_gate.mjs` | 占位符清零、分镜/音效自洽、交付产物门禁 | 步骤 6、7 |
| `assets/template/` | 主题无关的 Remotion 工程骨架与全部脚本 | 由初始化器复制，不要手改 |
| `assets/example/` | 墨菲定律完整内容层（15 场分镜 / 15 场景组件 / 3 个 JSON） | 需要 few-shot 参考时读 |
