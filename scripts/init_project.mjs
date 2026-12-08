#!/usr/bin/env node
/**
 * 科普定义动画 · 工程初始化器
 *
 * 用法：
 *   node init_project.mjs --topic "熵增定律" --out "D:/.../视频项目/熵增定律"
 *   node init_project.mjs --topic "墨菲定律" --out /tmp/demo --with-example
 *   node init_project.mjs --topic "熵增定律" --out ... --orient portrait
 *
 * 画幅（--orient，默认 landscape）：
 *   landscape —— 只有横屏 1920×1080 参与渲染（B 站 / YouTube / 课程）
 *   portrait  —— 只有竖屏 1080×1920 参与渲染（小红书 / 抖音 / 视频号）
 *   both      —— 两套 npm 脚本都保留，默认仍走横屏，需要时手动渲染另一版
 *   工程里始终注册 4 个 composition，但 render 脚本只指向选定的那个，
 *   另一版不会被编码，不产生额外耗时与磁盘占用。
 *
 * 行为：
 *  1. 复制 assets/template/ 的通用层（主题无关的组件、总装、全部脚本）
 *  2. 生成内容层：content/*.json、src/storyboard.ts、src/scenes/Scene1..15.tsx
 *     - 默认：全部带【待填】占位，门禁 check_gate.mjs 会拒绝渲染，防止漏改
 *     - --with-example：复制 assets/example/ 的墨菲定律完整参考实现（可直接跑通全片）
 *  3. 建好 public/、out/ 目录并打印下一步命令
 *
 * 固定不变：15 场 × 120 帧 = 1800 帧 / 60s、128 条音效、4 事件簇、120BPM 重拍网格。
 */
import {cp, mkdir, readFile, writeFile, access} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SKILL = path.resolve(HERE, '..');
const TEMPLATE = path.join(SKILL, 'assets', 'template');
const EXAMPLE = path.join(SKILL, 'assets', 'example');

const argv = process.argv.slice(2);
const arg = (k, def) => {
  const i = argv.indexOf(k);
  return i >= 0 && argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : def;
};
const flag = (k) => argv.includes(k);

const TOPIC = arg('--topic', '');
const OUT = arg('--out', '');
const WITH_EXAMPLE = flag('--with-example');
const FORCE = flag('--force');
const ORIENT = arg('--orient', 'landscape');

if (!TOPIC || !OUT) {
  console.error('用法: node init_project.mjs --topic "科普定义" --out "<工程目录>" [--with-example] [--force] [--orient landscape|portrait|both]');
  process.exit(1);
}
if (!['landscape', 'portrait', 'both'].includes(ORIENT)) {
  console.error(`--orient 只能是 landscape / portrait / both，收到: ${ORIENT}`);
  process.exit(1);
}
const ROOT = path.resolve(OUT);

const exists = async (p) => {
  try { await access(p); return true; } catch { return false; }
};
if (await exists(ROOT)) {
  if (!FORCE) {
    console.error(`目标目录已存在: ${ROOT}\n如需覆盖请加 --force`);
    process.exit(1);
  }
}

// ---------------------------------------------------------------- 场景规格
// 15 场固定结构：片头 5 场 + 4 个真相 × 2 场 + 破误读 1 + 四招 1 + 结语 1
const ROLES = [
  ['片头',   '01 / 知识科普',   '钩子',       '【待填】反直觉现象开场 · 主标题逐字入场 · 母题首次出现'],
  ['片头',   '02 / 一句话定义', '定义',       '【待填】核心定义砸下 · 两处关键词依次高亮 · 署名/出处'],
  ['片头',   '03 / 拆掉误解',   '破误解',     '【待填】破除最常见误解 · 公式或机制示意 · 数值滚动'],
  ['片头',   '04 / 生活现场',   '生活例子',   '【待填】三张生活卡片依次弹入 · 收束点出关键机制'],
  ['片头',   '05 / 从哪来的',   '起源',       '【待填】年代 / 人物来源卡 · 章节进度 · 预告四真相'],
  ['真相①', '06 / 真相①上',   '真相①上',   '【待填】第一个真相的上半：流行说法错在哪'],
  ['真相①', '07 / 真相①下',   '真相①下',   '【待填】第一个真相的下半：历史时间轴 / 更早的源头'],
  ['真相②', '08 / 真相②上',   '真相②上',   '【待填】第二个真相的上半：数学或物理机制'],
  ['真相②', '09 / 真相②下',   '真相②下',   '【待填】第二个真相的下半：反推 / 边界条件'],
  ['真相③', '10 / 真相③上',   '真相③上',   '【待填】第三个真相的上半：认知或心理机制四卡'],
  ['真相③', '11 / 真相③下',   '真相③下',   '【待填】第三个真相的下半：破题，把感觉和事实分开'],
  ['真相④', '12 / 破误读',     '破误读',     '【待填】三个常见误读逐条划掉 · 正解卡提前到重拍B'],
  ['真相④', '13 / 工程四招',   '工程四招',   '【待填】专业场景四条应对逐条打勾'],
  ['真相④', '14 / 日常四招',   '日常四招',   '【待填】日常四条应对逐条出现 · 上行琶音收束'],
  ['结语',   '15 / 结语',       '结语',       '【待填】一句话价值收束 · 母题回扣 · 光带收束'],
];
const TODO_SUB = (i) => `【待填】S${i} 的完整知识点句（20~30 字，字幕承担讲解，可含数字与术语）`;

// ---------------------------------------------------------------- 音效模板
// 每场 8 条基础 cue；4 个事件簇 = f+0 / f+30 / f+60 / f+90；同帧最多 3 条。
// 片头 5 场各 +1 条拍内错峰，S5 +1，S15 +2，合计 128 条（与参考片一致）。
const baseCues = (f, scene, anchorSfx, anchorInst) => [
  [f,      'kick_deep',   0.58, '重拍A：场景锚点 / 落定',       '低音鼓 Kick'],
  [f,      'whoosh',      0.46, '重拍A：切入本场',               '气声 Whoosh'],
  [f,      anchorSfx,     0.56, '重拍A：标题 / 章节落定',        anchorInst],
  [f + 30, 'marimba_c5',  0.60, '拍3：第一组元素出现',           '马林巴 C5'],
  [f + 60, 'kick_deep',   0.46, '重拍B：二次强调落定',           '低音鼓 Kick'],
  [f + 60, 'glock',       0.50, '重拍B：关键词 / 数值定格',      '钟琴 Glockenspiel'],
  [f + 90, 'pizz_low',    0.52, '拍7：收束小字',                 '拨弦 Pizzicato A4'],
  [f + 90, 'shaker',      0.44, '拍7：分割线 / 进度推进',        '沙锤 Shaker'],
];

function buildCues() {
  const rows = [];
  for (let i = 1; i <= 15; i++) {
    const f = (i - 1) * 120;
    const isChapterHead = [6, 8, 10, 12].includes(i);
    const isFinal = i === 15;
    const anchorSfx = isFinal ? 'piano_chord' : isChapterHead ? 'bell_low' : 'marimba_low';
    const anchorInst = isFinal ? '钢琴柱式和弦' : isChapterHead ? '低音管钟 Tubular Bell' : '马林巴 G4';
    rows.push(...baseCues(f, i, anchorSfx, anchorInst));
    if (i <= 5) {
      rows.push([f + 36, 'marimba_e5', 0.58, '拍3 内错峰：第二组元素', '马林巴 E5']);
    }
    if (i === 5) {
      rows.push([f + 90, 'arp_up', 0.48, '预告四真相的上行琶音', '钢片琴上行琶音']);
    }
    if (isFinal) {
      rows.push([f + 60, 'harp_gliss', 0.50, '重拍B：光带展开 / 竖琴上行', '竖琴刮奏 Harp Gliss']);
      rows.push([f + 90, 'cymbal_swell', 0.42, '光带收束 / 全片定格', '镲片渐强 Cymbal Swell']);
    }
  }
  return rows.sort((a, b) => a[0] - b[0]);
}

// ---------------------------------------------------------------- 生成文件
function buildStoryboard() {
  const scenes = ROLES.map(([chapter, kicker, , brief], i) => {
    const id = i + 1;
    return [
      '  {',
      `    id: ${id},`,
      `    from: ${i * 120},`,
      '    duration: SCENE_FRAMES,',
      `    downbeatSecond: '${(i * 4).toFixed(2)}',`,
      `    kicker: '${kicker}',`,
      `    subtitle: '${TODO_SUB(id)}',`,
      `    brief: '${brief}',`,
      `    chapter: '${chapter}',`,
      '  },',
    ].join('\n');
  }).join('\n');

  const cues = buildCues().map(
    ([f, sfx, volume, action, inst]) =>
      `  [${String(f).padStart(4, ' ')}, '${sfx}', ${volume.toFixed(2)}, '${action}', '${inst}', ${Math.floor(f / 120) + 1}],`,
  ).join('\n');

  return `/**
 * ${TOPIC} · 全片分镜 + 音效对照表（单一数据源）
 *
 * 【内容层 · 必须按主题重写】由 init_project.mjs 生成的占位版。
 * 所有带【待填】的字段必须替换完，check_gate.mjs 才会放行渲染。
 *
 * 铁律（不可改）：15 场 × 120 帧；场景起点 0/120/.../1680 = 120BPM 重拍；
 * 每场 4 个事件簇 f0 / f30 / f60 / f90；音效帧号必须与画面动作同帧。
 */
import {FRAMES_PER_BAR, FRAMES_PER_BEAT, FPS} from './beatmap';

export type Scene = {
  id: number;
  from: number;
  duration: number;
  downbeatSecond: string;
  kicker: string;
  subtitle: string;
  brief: string;
  chapter: string;
  /** 该场是否自带竖屏专属排版。写了 true 则 Film 跳过缩放容器，
   *  由该场景组件自己按 1080×1920 排版（画面可占更大比例，内容需避开字幕区）。*/
  portraitNative?: boolean;
};

export const SCENE_FRAMES = 120;
export const INTRO_FRAMES = 600;
export const TOTAL_FRAMES = 1800;
export const TOTAL_SCENES = 15;

export const SCENES: Scene[] = [
${scenes}
];

export type SfxCue = {
  frame: number;
  second: string;
  bar: number;
  beatInBar: number;
  scene: number;
  sfx: string;
  volume: number;
  action: string;
  instrument: string;
};

// [帧, 音效文件, 音量, 画面关键动作, 乐器音色, 所属场景]
const RAW: [number, string, number, string, string, number][] = [
${cues}
];

export const SFX_CUES: SfxCue[] = RAW.map(
  ([frame, sfx, volume, action, instrument, scene]) => ({
    frame,
    sfx,
    volume,
    action,
    instrument,
    scene,
    second: (frame / FPS).toFixed(2),
    bar: Math.floor(frame / FRAMES_PER_BAR) + 1,
    beatInBar: (frame % FRAMES_PER_BAR) / FRAMES_PER_BEAT + 1,
  }),
).sort((a, b) => a.frame - b.frame);

export const SFX_INSTRUMENTS = Array.from(new Set(SFX_CUES.map((c) => c.instrument)));
export const INTRO_SFX_CUES = SFX_CUES.filter((c) => c.frame < INTRO_FRAMES);
`;
}

function buildPlaceholderScene(n) {
  const [, , role] = ROLES[n - 1];
  return `import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, FONT, PAD} from '../theme';
import {pop, soft} from '../anim';

/**
 * 【内容层 · 必须按主题重写】S${n} · ${role}
 *
 * 4 个事件簇固定：重拍A f0 / 拍3 f30 / 重拍B f60 / 拍7 f90。
 * 长场景必须补持续运动（sin 漂浮 / 点阵点亮 / 呼吸缩放），避免 4s 画面发呆。
 * 可复用：Backdrop（网格底）、Toast（视觉母题）、Chrome/Subtitle（由 Film 统一挂载）。
 */
export const Scene${n}: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const a = pop(f, 0, fps, 30);
  const b = pop(f, 30, fps, 30);
  const c = pop(f, 60, fps, 30);
  const d = soft(f, 90, 20);
  const float = Math.sin(f / 30) * 3;
  return (
    <AbsoluteFill style={{fontFamily: FONT}}>
      <div style={{
        position: 'absolute', left: PAD, top: 250,
        opacity: a, transform: \`translateY(\${(1 - a) * 30 + float}px)\`,
        fontSize: 72, fontWeight: 800, color: C.ink,
      }}>
        【待填】S${n} 主标题
      </div>
      <div style={{
        position: 'absolute', left: PAD, top: 380,
        opacity: b, transform: \`translateY(\${(1 - b) * 24}px)\`,
        fontSize: 34, color: C.amber,
      }}>
        【待填】副标 / 关键词
      </div>
      <div style={{
        position: 'absolute', left: PAD, top: 470,
        opacity: c, transform: \`translateY(\${(1 - c) * 24}px)\`,
        fontSize: 30, color: C.inkSoft,
      }}>
        【待填】核心图形或卡片（配合本场知识点）
      </div>
      <div style={{
        position: 'absolute', left: PAD, top: 620,
        opacity: d, fontSize: 24, color: C.inkDim,
      }}>
        【待填】注释 / 数值 / 出处小字
      </div>
    </AbsoluteFill>
  );
};
`;
}

function placeholderMeta() {
  return {
    topic: TOPIC,
    brand: TOPIC,
    title: `${TOPIC} · 一句话讲清一个知识点`,
    tagline: '【待填】一句反直觉钩子（15 字内）',
    motif: '【待填】本主题的具象母题：一个能画成 SVG 的物体或图形',
    outline: '【待填】定义 → 常见误解 → 生活例子 → 起源 → 真相① → 真相② → 真相③ → 真相④ → 结语',
    chapters: ['【待填】真相①', '【待填】真相②', '【待填】真相③', '【待填】真相④'],
    voice: 'zh-CN-YunyangNeural',
    pitch: '-2Hz',
    orientation: ORIENT,
    placeholder: true,
  };
}
function placeholderVo() {
  return {
    sample: '【待填】试听句：用主题写一句二十字左右的中文，用于生成三个音色的对比小样。',
    lines: Array.from({length: 15}, (_, i) => `【待填】S${i + 1} 旁白（15~20 字，全中文，无阿拉伯数字与英文）`),
  };
}
function placeholderFacts() {
  return Array.from({length: 6}, (_, i) => [
    `【待填】片中知识点 ${i + 1}`,
    '【待填】核验来源（多源交叉，写具体出处）',
    '【待填】口径 / 不确定性披露；数值须由脚本精算，不手抄',
  ]);
}

// ---------------------------------------------------------------- 执行
await mkdir(ROOT, {recursive: true});
await cp(TEMPLATE, ROOT, {recursive: true});

// 按 --orient 决定默认渲染画幅：只改 render 脚本指向的 composition。
// 两个画幅的 composition 都注册在 Root.tsx 里，但未被指向的那个不会被编码，
// 因此不会产生额外耗时或磁盘占用（Remotion 只渲染命令行指定的 composition）。
if (ORIENT === 'portrait') {
  const pkgPath = path.join(ROOT, 'package.json');
  const pkg = JSON.parse(await readFile(pkgPath, 'utf8'));
  pkg.scripts.render = 'remotion render MurphyFullPortrait out/film-60s.mp4 --codec=h264 --crf=18';
  pkg.scripts['render:vo'] = 'remotion render MurphyFullVOPortrait out/film-60s-vo-raw.mp4 --codec=h264 --crf=18';
  pkg.scripts.still = 'remotion still MurphyFullPortrait out/preview.png';
  await writeFile(pkgPath, JSON.stringify(pkg, null, 2) + '\n', 'utf8');
}
// 显式补建空目录：zip 分发时不会保留空目录，否则写 SceneN.tsx 会失败
for (const d of ['public/audio/sfx', 'public/audio/vo', 'out', 'content',
                 'src/scenes', 'src/components', 'src']) {
  await mkdir(path.join(ROOT, d), {recursive: true});
}

if (WITH_EXAMPLE) {
  await cp(path.join(EXAMPLE, 'src', 'storyboard.ts'), path.join(ROOT, 'src', 'storyboard.ts'));
  await cp(path.join(EXAMPLE, 'src', 'scenes'), path.join(ROOT, 'src', 'scenes'), {recursive: true});
  await cp(path.join(EXAMPLE, 'src', 'components', 'Toast.tsx'), path.join(ROOT, 'src', 'components', 'Toast.tsx'));
  await cp(path.join(EXAMPLE, 'content'), path.join(ROOT, 'content'), {recursive: true});
  console.log('已载入墨菲定律完整参考实现（可直接跑通全片，用作填写范例）');
} else {
  const w = (p, obj) => writeFile(path.join(ROOT, p), JSON.stringify(obj, null, 2) + '\n', 'utf8');
  await w('content/meta.json', placeholderMeta());
  await w('content/vo.json', placeholderVo());
  await w('content/facts.json', placeholderFacts());
  await writeFile(path.join(ROOT, 'src', 'storyboard.ts'), buildStoryboard(), 'utf8');
  for (let n = 1; n <= 15; n++) {
    await writeFile(path.join(ROOT, 'src', 'scenes', `Scene${n}.tsx`), buildPlaceholderScene(n), 'utf8');
  }
  console.log('已生成占位内容层（含【待填】标记，门禁会拒绝渲染直到全部替换）');
}

// 把画幅写进 meta.json：--with-example 会覆盖 content/，所以统一在这里补
{
  const metaPath = path.join(ROOT, 'content', 'meta.json');
  const meta = JSON.parse(await readFile(metaPath, 'utf8'));
  meta.orientation = ORIENT;
  await writeFile(metaPath, JSON.stringify(meta, null, 2) + '\n', 'utf8');
}

const ORIENT_TEXT = {
  landscape: '横屏 1920×1080（B 站 / YouTube / 课程）',
  portrait: '竖屏 1080×1920（小红书 / 抖音 / 视频号）',
  both: '双画幅（默认走横屏，需要时手动出竖屏）',
}[ORIENT];

console.log(`
✅ 工程已建立: ${ROOT}
   主题: ${TOPIC}
   画幅: ${ORIENT_TEXT}
   固定规格: 15 场 × 120 帧 = 1800 帧 / 60s · 128 条音效 · 120BPM 重拍对齐

下一步（Agent 按 SKILL.md 的 SOP 执行）:
  1. 核验史实与数值，改写 content/meta.json、content/vo.json、content/facts.json
  2. 改写 src/storyboard.ts 的 15 场字幕 / brief / 音效动作描述
  3. 按 references/scene-components.md 重写 15 个 SceneN.tsx 与 Toast.tsx 母题
  4. cd "${ROOT}" && npm install
  5. python tools/make_audio.py && python tools/analyze_beats.py
  6. python tools/make_vo.py
  7. node tools/check_sync.mjs && node tools/export_table.mjs
  8. npx tsc --noEmit
  9. npm run render:vo && npm run finalize:vo
 10. <PY> tools/verify_vo.py && node "<skill-dir>/scripts/check_gate.mjs" --out "${ROOT}" --final
`);
