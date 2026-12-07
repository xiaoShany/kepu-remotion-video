# 场景组件实现规范

15 个 `src/scenes/SceneN.tsx` 是唯一需要逐主题手写视觉的部分。`init_project.mjs` 会生成占位版，Agent 按本文件重写。

## 1. 最小可抄骨架

```tsx
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, FONT, MONO, PAD} from '../theme';
import {pop, soft, progress} from '../anim';
import {Toast} from '../components/Toast';

export const Scene6: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();

  // 4 个事件簇：重拍A / 拍3 / 重拍B / 拍7
  const title = pop(f, 0, fps, 30);
  const sub   = soft(f, 30, 20);
  const key   = pop(f, 60, fps, 30);
  const tail  = soft(f, 90, 20);          // 收束文字若要完整阅读，改到 60
  const float = Math.sin(f / 30) * 3;    // 持续运动，4s 不发呆

  return (
    <AbsoluteFill style={{fontFamily: FONT}}>
      <div style={{
        position: 'absolute', left: PAD, top: 210,
        opacity: title, transform: `translateY(${(1 - title) * 30 + float}px)`,
        fontSize: 76, fontWeight: 800, color: C.ink,
      }}>
        真相一：这不是诅咒
      </div>
      <div style={{position: 'absolute', left: PAD, top: 330, opacity: sub,
                   fontSize: 32, color: C.amber}}>
        是工程师的一句自嘲
      </div>
      {/* 核心图形区：y 380–780，不要侵入字幕区 y>=838 */}
      <div style={{position: 'absolute', left: PAD, top: 400, opacity: key}}>
        <Toast size={300} jamDown />
      </div>
      <div style={{position: 'absolute', left: PAD, top: 740, opacity: tail,
                   fontSize: 23, color: C.inkDim}}>
        回忆并不一致，这是流传最广的版本
      </div>
    </AbsoluteFill>
  );
};
```

**不要**在场景组件里画页眉、进度条、字幕条——`Film.tsx` 已统一挂 `Chrome` / `Subtitle`。**不要**给 `AbsoluteFill` 设 `backgroundColor`，会盖住 `Backdrop` 网格底。

## 2. 事件簇与逐条 delay 的对应铁律

画面里「逐条出现」的元素用 **`[0, 15, 30, 60][i]`** 作为 delay：前三条逐拍（15 帧间隔），第四条落在重拍B。音效帧号必须等于 `场景 from + delay`，否则会差整整 1 秒。

```tsx
const DELAYS = [0, 15, 30, 60];
{items.map((it, i) => {
  const p = pop(f, DELAYS[i], fps, 30);
  return <Card key={i} item={it} p={p} />;
})}
```

对应 `storyboard.ts`：
```ts
[from + 0,  'clave', ... '① 第一条'],
[from + 15, 'clave', ... '② 第二条'],
[from + 30, 'clave', ... '③ 第三条'],
[from + 60, 'clave', ... '④ 第四条'],  // 重拍B
```

若某场只有 2~3 条，用 `[0, 30, 60]`。绝对不要用 `i * 30` 配 15 帧间隔的音效。

## 3. 常用图形片段（按内容类型选）

| 内容 | 做法 |
|---|---|
| 定义 / 核心句 | 76px 米白粗标题 + 琥珀橙关键词 `<span>` 高亮，配 `soft` 依次点亮 |
| 数值表 / 累积概率 | `MONO` 40px 数字 + `progress(f, delay, 40)` 驱动的条形宽度 + 点阵逐个点亮 |
| 历史时间轴 | 横向 5 个节点，`left = PAD + i * 336`，圆点 + 年份（`MONO` 40px）+ 说明；用 `harp_gliss` 配展开 |
| 四张卡片 | 2×2 网格，每卡 `C.panel` 底 + 1px `C.line` 边框 + 16px 圆角，逐条 `pop` |
| 三误读划掉 | 每行文字 + `progress` 驱动的琥珀橙删除线宽度，`woodblock` 配划掉 |
| 四招清单 | 竖排 4 行，每行 `✓` 用 `progress(f, delay+12, 18)` 逐个打勾，`clave` + `tick` |
| 公式 | 用 DOM 文本 + `<sup>`，不要生成图片；`1 − (1 − p)ⁿ` 这类符号在 `FONT` 下可读 |
| 母题回扣 | 片头 / 破题 / 结语各放一次 `Toast`，结语做缓慢旋转或光带收束 |

布局禁区：`y >= 838` 是字幕条，`y < 120` 是页眉；核心图形集中在 `y 200–780`，左右留 `PAD = 120`。

## 4. 视觉母题 `Toast.tsx`

文件名与 props **固定**：`{size?: number; jamDown?: boolean; style?: React.CSSProperties}`，因为 15 个场景组件都 import 它。换主题只改 SVG 内容：

- 选一个能一眼联想到该主题的**具象物**（墨菲定律=果酱吐司；熵增=逐渐散开的粒子；奥卡姆剃刀=剃刀；幸存者偏差=弹孔分布图）。
- `jamDown` 统一表示「母题的翻转 / 失败态」，用于表现「出事」的那一瞬（吐司面朝下、粒子失控、刀刃反转）。
- 用 `useId()` 给 `<linearGradient>` / `<clipPath>` 生成唯一 id，避免同帧多个实例串色。
- 只用 `C.*` 色值，不硬编码。

## 5. 持续运动（必做）

4s 场景如果所有动画在前 1s 结束，后 3s 会「发呆」。至少加一种低频持续运动：

```tsx
const floatY = Math.sin((f + i * 18) / 30) * 3;      // 元素缓慢漂浮
const breathe = 1 + Math.sin(f / 24) * 0.012;        // 核心句 1.2% 呼吸缩放
const dotLit = progress(f, 0, 120);                  // 点阵整 2s 持续点亮
const light = (f % 60) / 60;                         // 光带随小节循环扫过
```

## 6. 布局验收要点

- 抽帧检查 `f = from + 100`（各场末段）时所有文字都已出现、无溢出、无缺字。
- 长字幕会自动收字号，但标题不要用超过 12 个汉字。
- 中文字体在本地渲染依赖系统字体栈；`FONT` 已含 Microsoft YaHei / PingFang SC / Noto Sans CJK SC 兜底。
- 生成中文小字必须验证成品图实际分辨率；SVG 若用于独立文件要显式写 `width` / `height`，否则浏览器按 300×150 解析。
