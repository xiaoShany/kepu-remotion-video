#!/usr/bin/env node
/**
 * 科普定义动画 · 交付门禁
 *
 *   node check_gate.mjs --out "<工程目录>"            # 渲染前：占位符清零 + 结构自洽
 *   node check_gate.mjs --out "<工程目录>" --final    # 交付前：追加成片 / 对照表 / 旁白时长
 *   node check_gate.mjs --out "<工程目录>" --final --vo-only
 *        # 用户只要配音版时：不检查 out/film-60s.mp4（省一轮 5~6 分钟渲染）
 *
 * 门禁是硬闸：任何一项失败都 exit 1。设计目的是防止「换了主题但漏改内容」，
 * 以及「音效同帧堆叠过多导致削波」这类只有跑完 6 分钟渲染才会暴露的问题。
 */
import {readdir, readFile, stat} from 'node:fs/promises';
import path from 'node:path';

const argv = process.argv.slice(2);
const iOut = argv.indexOf('--out');
const ROOT = iOut >= 0 ? path.resolve(argv[iOut + 1]) : process.cwd();
const FINAL = argv.includes('--final');
const VO_ONLY = argv.includes('--vo-only');

const errors = [];
const notes = [];
const ok = (cond, msg) => { if (!cond) errors.push(msg); };
const exists = async (p) => {
  try { await stat(path.join(ROOT, p)); return true; } catch { return false; }
};
const read = (p) => readFile(path.join(ROOT, p), 'utf8');

async function walk(dir) {
  const out = [];
  let items;
  try { items = await readdir(path.join(ROOT, dir), {withFileTypes: true}); }
  catch { return out; }
  for (const it of items) {
    const rel = path.join(dir, it.name);
    if (it.isDirectory()) out.push(...await walk(rel));
    else if (/\.(tsx?|json|mjs|py)$/.test(it.name)) out.push(rel);
  }
  return out;
}

// ---------------------------------------------------------------- 1 文件齐全
const REQUIRED = [
  'package.json', 'tsconfig.json', 'remotion.config.ts',
  'src/index.ts', 'src/Root.tsx', 'src/Film.tsx', 'src/storyboard.ts',
  'src/theme.ts', 'src/anim.ts', 'src/beatmap.ts',
  'src/components/Toast.tsx', 'src/components/VOTracks.tsx',
  'content/meta.json', 'content/vo.json', 'content/facts.json',
  'tools/make_audio.py', 'tools/analyze_beats.py', 'tools/make_vo.py',
  'tools/export_table.mjs', 'tools/check_sync.mjs', 'tools/verify_vo.py',
];
for (const p of REQUIRED) ok(await exists(p), `缺文件: ${p}`);
for (let n = 1; n <= 15; n++) {
  ok(await exists(`src/scenes/Scene${n}.tsx`), `缺场景组件: src/scenes/Scene${n}.tsx`);
}

// ---------------------------------------------------------------- 2 占位符清零
const files = [...await walk('src'), ...await walk('content')];
const placeholders = [];
for (const f of files) {
  const txt = await read(f);
  txt.split('\n').forEach((line, i) => {
    if (/【待填】|TODO|TBD|待填/.test(line)) placeholders.push(`${f}:${i + 1}  ${line.trim().slice(0, 90)}`);
  });
}
ok(placeholders.length === 0, `仍有 ${placeholders.length} 处占位符未替换:\n    ${placeholders.slice(0, 12).join('\n    ')}`);

// ---------------------------------------------------------------- 3 content 自洽
let meta = {}, vo = {}, facts = [];
try { meta = JSON.parse(await read('content/meta.json')); } catch { errors.push('content/meta.json 不是合法 JSON'); }
try { vo = JSON.parse(await read('content/vo.json')); } catch { errors.push('content/vo.json 不是合法 JSON'); }
try { facts = JSON.parse(await read('content/facts.json')); } catch { errors.push('content/facts.json 不是合法 JSON'); }
for (const k of ['topic', 'brand', 'title', 'tagline', 'motif', 'outline', 'chapters', 'voice', 'pitch']) {
  ok(Boolean(meta[k]), `meta.json 缺字段: ${k}`);
}
ok(Array.isArray(meta.chapters) && meta.chapters.length === 4, 'meta.chapters 必须是 4 个真相名');
ok(Array.isArray(vo.lines) && vo.lines.length === 15, 'vo.json.lines 必须正好 15 段');
ok(Array.isArray(facts) && facts.length >= 4, 'facts.json 至少 4 条史实校验');
ok(meta.placeholder !== true, 'meta.placeholder 仍为 true');
if (Array.isArray(vo.lines)) {
  const bad = vo.lines.filter((s) => typeof s !== 'string' || s.length < 12 || s.length > 24 || /[0-9A-Za-z%]/.test(s));
  ok(bad.length === 0, `旁白稿有 ${bad.length} 段不合规（须 12~24 字、全中文、无数字/英文）:\n    ${bad.slice(0, 5).join(' / ')}`);
}

// ---------------------------------------------------------------- 3.5 画幅一致
// 防止「声明竖屏、脚本却渲染横屏」这类静默错误：成片看起来正常，但画幅不对，
// 发到平台才发现，损失一整轮渲染时间。
let pkg = {};
try { pkg = JSON.parse(await read('package.json')); } catch { errors.push('package.json 不是合法 JSON'); }
const orient = meta.orientation;
if (orient) {
  ok(['landscape', 'portrait', 'both'].includes(orient), `meta.orientation 取值非法: ${orient}`);
  const sRender = pkg.scripts?.render ?? '';
  const sRenderVo = pkg.scripts?.['render:vo'] ?? '';
  if (orient === 'portrait') {
    ok(sRender.includes('Portrait'), `orientation=portrait，但 render 未指向竖屏 composition: ${sRender}`);
    ok(sRenderVo.includes('Portrait'), `orientation=portrait，但 render:vo 未指向竖屏 composition: ${sRenderVo}`);
  } else if (orient === 'landscape') {
    ok(!sRender.includes('Portrait'), `orientation=landscape，但 render 指向了竖屏: ${sRender}`);
    ok(!sRenderVo.includes('Portrait'), `orientation=landscape，但 render:vo 指向了竖屏: ${sRenderVo}`);
  }
  // 竖屏：画面窗口内小字放大层必须随工程落地，否则场景注释在手机上看不清
  if (orient === 'portrait' || orient === 'both') {
    ok(await exists('src/portraitStageCss.ts'),
       '竖屏工程缺 src/portraitStageCss.ts（画面窗口内小字放大 CSS）');
    if (await exists('src/Film.tsx')) {
      const film = await read('src/Film.tsx');
      ok(film.includes('PORTRAIT_STAGE_CSS') && film.includes('portraitStage'),
         'src/Film.tsx 未注入 PORTRAIT_STAGE_CSS 或未给缩放窗口加 className="portraitStage"');
    }
  }
  notes.push(`画幅 ${orient}${orient === 'portrait' ? '（1080×1920）' : orient === 'landscape' ? '（1920×1080）' : '（双画幅）'}`);
} else {
  notes.push('meta.orientation 缺失，按横屏处理（旧工程兼容）');
}

// ---------------------------------------------------------------- 4 分镜与音效自洽
let sb = '';
try { sb = await read('src/storyboard.ts'); } catch { /* 已在文件齐全项报错 */ }
const sceneMatches = [...sb.matchAll(/^\s*from:\s*(\d+),/gm)].map((m) => Number(m[1]));
ok(sceneMatches.length === 15, `SCENES 应 15 场，检测到 ${sceneMatches.length} 个 from`);
ok(sceneMatches.every((f, i) => f === i * 120), '场景起点必须是 0/120/.../1680（重拍）');
ok(/TOTAL_FRAMES\s*=\s*1800/.test(sb), 'TOTAL_FRAMES 必须为 1800');
ok(/SCENE_FRAMES\s*=\s*120/.test(sb), 'SCENE_FRAMES 必须为 120');
const rawBlock = sb.split('const RAW')[1]?.split('];')[0] ?? '';
const cueFrames = [...rawBlock.matchAll(/^\s*\[\s*(\d+),/gm)].map((m) => Number(m[1]));
ok(cueFrames.length >= 100, `音效条数偏少: ${cueFrames.length}（参考片 128）`);
const perFrame = {};
for (const f of cueFrames) perFrame[f] = (perFrame[f] || 0) + 1;
const crowded = Object.entries(perFrame).filter(([, n]) => n > 3);
ok(crowded.length === 0, `同帧音效超过 3 条会削波: ${crowded.map(([f, n]) => `f${f}=${n}`).join(', ')}`);
notes.push(`分镜 15 场 / 音效 ${cueFrames.length} 条 / 同帧最多 ${Math.max(...Object.values(perFrame), 0)} 条`);

// ---------------------------------------------------------------- 5 交付产物
if (FINAL) {
  const deliverables = ['out/film-60s-vo.mp4', 'out/节拍与音效对照表.html',
                        'public/audio/vo/manifest.json', 'public/beatmap.json'];
  if (!VO_ONLY) deliverables.push('out/film-60s.mp4');
  for (const p of deliverables) {
    ok(await exists(p), `缺交付产物: ${p}`);
  }
  if (await exists('out/film-60s-vo.mp4')) {
    const s = await stat(path.join(ROOT, 'out/film-60s-vo.mp4'));
    ok(s.size > 1_000_000, '配音版成片体积异常（<1MB）');
  }
  if (await exists('public/audio/vo/manifest.json')) {
    const m = JSON.parse(await read('public/audio/vo/manifest.json'));
    ok(m.lines?.length === 15, '旁白 manifest 不是 15 段');
    const mx = Math.max(...(m.lines || []).map((x) => x.duration));
    ok(mx <= 3.65, `最长旁白 ${mx}s > 3.65s，会跨场叠加`);
    notes.push(`旁白最长 ${mx.toFixed(2)}s ≤ 3.65s`);
  }
  notes.push(VO_ONLY
    ? '提醒：另跑 python tools/verify_vo.py --solo 做单版人声 + 规格硬校验'
    : '提醒：另跑 python tools/verify_vo.py 做逐帧哈希 + 语音带能量硬校验');
}

// ---------------------------------------------------------------- 报告
console.log('='.repeat(62));
console.log(`科普视频交付门禁 · ${FINAL ? '交付前' : '渲染前'}${VO_ONLY ? ' · 仅配音版' : ''} · ${meta.topic || ROOT}`);
console.log('='.repeat(62));
for (const n of notes) console.log('  · ' + n);
if (errors.length) {
  console.log(`\n❌ 未通过（${errors.length} 项）:`);
  for (const e of errors) console.log('  - ' + e);
  process.exit(1);
}
console.log('\n✅ 全部通过，可以继续渲染 / 交付。');
