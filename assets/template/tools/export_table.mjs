/**
 * 从单一数据源导出交付用对照表 HTML（主题无关）。
 * 用 esbuild 把 TS 打成临时 ESM 再 import，保证表格与成片永远一致。
 *
 * 主题相关内容全部来自 content/：
 *   meta.json  → topic / title / outline / motif / chapters
 *   facts.json → 史实与数值校验表（每行 [知识点, 来源, 口径]）
 *   vo.json / public/audio/vo/manifest.json → 旁白稿与实测时长
 */
import {build} from 'esbuild';
import {readFile, writeFile, rm} from 'node:fs/promises';
import {fileURLToPath, pathToFileURL} from 'node:url';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const TMP = path.join(ROOT, 'tools', '.storyboard.bundle.mjs');
const readJSON = async (...p) => JSON.parse(await readFile(path.join(ROOT, ...p), 'utf8'));

await build({
  entryPoints: [path.join(ROOT, 'src', 'storyboard.ts')],
  bundle: true,
  platform: 'node',
  format: 'esm',
  outfile: TMP,
  logLevel: 'silent',
});
const mod = await import(pathToFileURL(TMP).href + `?v=${Date.now()}`);
const {SCENES, SFX_CUES, TOTAL_FRAMES, TOTAL_SCENES, SFX_INSTRUMENTS} = mod;
const beatmap = await readJSON('public', 'beatmap.json');
const vo = await readJSON('public', 'audio', 'vo', 'manifest.json');
const meta = await readJSON('content', 'meta.json');
const FACTS = await readJSON('content', 'facts.json');
const a = beatmap.analysis;
const T = meta.topic;

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const metric = (label, value, sub) => `
  <div class="metric"><div class="m-label">${label}</div>
  <div class="m-value">${value}</div><div class="m-sub">${sub}</div></div>`;

// 全片 60s 节拍网格：120 拍，30 个重拍（其中 15 个为场景切换点）
const filmBeats = beatmap.film_beats;
const grid = filmBeats.map((b) => {
  const isDown = b.frame % beatmap.frames_per_bar === 0;
  const isScene = SCENES.some((s) => s.from === b.frame);
  return `<div class="cell ${isDown ? 'down' : ''} ${isScene ? 'scene' : ''}" title="第 ${b.frame} 帧 / ${b.second}s">
    <span class="c-sec">${b.second}</span>
    <span class="c-tag">${isScene ? '切换' : isDown ? '重拍' : '拍'}</span>
    <span class="c-frame">f${b.frame}</span></div>`;
}).join('');

const downList = beatmap.film_downbeats.map((d) => d.second.toFixed(2)).join(' / ');
const sceneList = SCENES.map((s) => s.downbeatSecond).join(' / ');
const sceneFrames = SCENES.map((s) => 'f' + s.from).join(' / ');

const sceneRows = SCENES.map((s) => `
  <tr>
    <td class="mono strong">${s.downbeatSecond}s</td>
    <td class="mono">f${s.from} – f${s.from + s.duration - 1}</td>
    <td><span class="chip">S${s.id}</span> ${esc(s.kicker)}</td>
    <td><span class="ch">${esc(s.chapter)}</span></td>
    <td class="sub">${esc(s.subtitle)}</td>
    <td>${esc(s.brief)}</td>
  </tr>`).join('');

const voRows = vo.lines.map((v) => {
  const s = SCENES[v.id - 1];
  return `<tr>
    <td class="mono strong">${v.startSecond.toFixed(2)}s</td>
    <td class="mono">f${v.startFrame}</td>
    <td><span class="chip">S${v.id}</span></td>
    <td class="vo">${esc(v.text)}</td>
    <td class="dim small">${esc(s ? s.subtitle : '')}</td>
    <td class="mono">${v.duration.toFixed(2)}s</td>
    <td class="mono dim">${esc(v.rate)}</td>
    <td class="mono dim">${v.headroom.toFixed(2)}s</td>
  </tr>`;
}).join('');
const voTotal = vo.lines.reduce((n, v) => n + v.duration, 0);
const voMax = Math.max(...vo.lines.map((v) => v.duration));

let lastScene = -1;
const cueRows = SFX_CUES.map((c) => {
  const head = c.scene !== lastScene;
  lastScene = c.scene;
  return `<tr class="${head ? 'group-start' : ''}">
    <td class="mono strong">${c.second}s</td>
    <td class="mono">f${c.frame}</td>
    <td class="mono dim">${c.bar} 小节 / ${Number.isInteger(c.beatInBar) ? c.beatInBar : c.beatInBar.toFixed(1)} 拍</td>
    <td><span class="chip s${c.scene % 6}">S${c.scene}</span></td>
    <td>${esc(c.action)}</td>
    <td class="mono small">${c.sfx}.wav</td>
    <td><span class="inst">${esc(c.instrument)}</span></td>
  </tr>`;
}).join('');

const instrumentList = SFX_INSTRUMENTS.map((i) => `<span class="inst">${esc(i)}</span>`).join('');
const factRows = FACTS.map(([k, s, n]) => `
  <tr><td class="sub">${esc(k)}</td><td>${esc(s)}</td><td class="dim">${esc(n)}</td></tr>`).join('');

const html = `<!DOCTYPE html>
<html lang="zh-CN"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(T)} · 全片节拍 / 分镜 / 音效对照表</title>
<style>
*{box-sizing:border-box}
body{margin:0;background:#F5F7F9;color:#1B2733;font-family:"Microsoft YaHei","PingFang SC",sans-serif;line-height:1.6}
.wrap{max-width:1480px;margin:0 auto;padding:48px 40px 80px}
h1{font-size:34px;margin:0 0 8px;letter-spacing:1px}
.lead{color:#5C6B7A;font-size:15px;margin:0 0 32px}
h2{font-size:21px;margin:44px 0 16px;padding-left:12px;border-left:4px solid #E8892B}
.metrics{display:grid;grid-template-columns:repeat(6,1fr);gap:14px}
.metric{background:#fff;border:1px solid #E3E9EE;border-radius:12px;padding:18px 16px;box-shadow:0 2px 10px rgba(20,40,60,.04)}
.m-label{font-size:13px;color:#7A8896}
.m-value{font-size:29px;font-weight:800;color:#E8892B;line-height:1.25;font-family:Consolas,monospace}
.m-sub{font-size:12px;color:#94A1AE}
.note{background:#FFF6EC;border:1px solid #F3D9BC;border-radius:10px;padding:16px 20px;font-size:14px;color:#7A4E22;margin-top:20px}
.note.cool{background:#EDF6F8;border-color:#C6E2E8;color:#2A5A66}
.grid{display:grid;grid-template-columns:repeat(20,1fr);gap:4px;margin-top:10px}
.cell{background:#fff;border:1px solid #E3E9EE;border-radius:6px;padding:6px 2px;text-align:center;font-family:Consolas,monospace}
.cell.down{background:#F3B77A;border-color:#E8892B;color:#4A2A08}
.cell.scene{background:#E8892B;border-color:#C2701F;color:#fff;box-shadow:0 0 0 2px rgba(194,112,31,.25)}
.c-sec{display:block;font-size:11px;font-weight:700}
.c-tag{display:block;font-size:9px;opacity:.8;margin-top:2px}
.c-frame{display:block;font-size:9px;opacity:.6}
table{width:100%;border-collapse:collapse;background:#fff;border:1px solid #E3E9EE;border-radius:12px;overflow:hidden;font-size:14px}
th{background:#EDF2F6;color:#4A5C6C;text-align:left;padding:12px 14px;font-size:13px;font-weight:700;white-space:nowrap}
td{padding:11px 14px;border-top:1px solid #EDF1F4;vertical-align:top}
tr.group-start td{border-top:2px solid #E8892B}
.mono{font-family:Consolas,"Courier New",monospace;white-space:nowrap}
.strong{font-weight:700;color:#1B2733}
.dim,.small{color:#7A8896}
.small{font-size:12px}
.sub{color:#33465A;font-weight:600}
.chip{display:inline-block;background:#1B2733;color:#fff;border-radius:5px;padding:2px 8px;font-size:11px;font-family:Consolas,monospace;margin-right:6px}
.s1{background:#C2701F}.s2{background:#1F8A80}.s3{background:#3B5E8C}.s4{background:#7A4EA3}.s5{background:#8A4E1E}
.ch{display:inline-block;background:#EDF6F8;border:1px solid #C6E2E8;color:#2A5A66;border-radius:6px;padding:2px 9px;font-size:12px;white-space:nowrap}
.inst{display:inline-block;background:#F0F4F7;border:1px solid #DCE5EB;border-radius:6px;padding:3px 9px;font-size:12px;color:#3C5266;margin:2px 4px 2px 0;white-space:nowrap}
.vo{color:#8A4E1E;font-weight:600}
.footer{margin-top:48px;padding-top:20px;border-top:1px solid #DDE5EB;color:#7A8896;font-size:13px}
code{background:#EDF2F6;padding:2px 6px;border-radius:4px;font-family:Consolas,monospace;font-size:12px}
</style></head><body><div class="wrap">
<h1>${esc(T)} · 全片节拍 / 分镜 / 音效对照表</h1>
<p class="lead">Remotion 工程 · 1920×1080 · 30fps · 16:9 · 全中文字幕 + 男声知性配音 · 15 场景 / 60s / 1800 帧，每场景 4s（2 小节），字幕停留 4s</p>

<div class="note cool"><b>节奏与结构：</b>30fps + 120BPM 下 1 小节 = 2s = 60 帧。若每场景 3s，则每拍变 22.5 帧且切换点掉进弱拍，因此每场景固定 <b>2 小节 = 4s = 120 帧</b>，15 个场景切换 100% 落在重拍。全片 = 片头 5 场（20s）+ 正片 9 场 + 结语 1 场。正片按「4 个真相」组织：<b>${(meta.chapters || []).map((c) => esc(c)).join(' → ') || '① 起源 → ② 数学 → ③ 心理 → ④ 用法'}</b>。每场景内部只保留 4 个事件簇（重拍A f0 / 拍3 f30 / 重拍B f60 / 拍7 f90），并补缓慢漂浮、点阵持续点亮等持续运动，避免 4s 画面发呆。视觉母题：${esc(meta.motif || '待定')}。</div>

<div class="note"><b>知识点主线：</b>${esc(meta.outline || '待填')}</div>

<h2>一、固定 BGM 实测结果</h2>
<div class="metrics">
${metric('实测 BPM', a.detected_bpm, '自相关 ' + a.autocorrelation_bpm + ' / 梳状 ' + a.comb_filter_bpm)}
${metric('每拍', beatmap.beat_seconds.toFixed(2) + ' s', beatmap.frames_per_beat + ' 帧')}
${metric('每小节', beatmap.bar_seconds.toFixed(2) + ' s', '4/4 · ' + beatmap.frames_per_bar + ' 帧')}
${metric('每场景', '4.00 s', '2 小节 · 120 帧')}
${metric('全片节拍', beatmap.film_beats.length + ' 拍', '重拍 ' + beatmap.film_downbeats.length + ' 个')}
${metric('音效触发', SFX_CUES.length, SFX_INSTRUMENTS.length + ' 类乐器音色')}
</div>
<div class="note"><b>音乐说明：</b>全片固定使用 <code>public/audio/bgm.wav</code> 这一首（128s / 64 小节 / 可无缝循环 / 免版权），恒定 120 BPM、不换曲不变速，重拍间隔 2.00s。节拍由 <code>tools/analyze_beats.py</code> 对音频做「谱通量 onset 包络 + 自相关 + 梳状滤波」实测反推，误差 ${a.error_vs_nominal_bpm} BPM，网格偏移 ${a.grid_offset_seconds}s。所有场景切换、重点文字出场、关键动画均挂在 <code>src/beatmap.ts</code> 的同一张网格上；8 分音符 hi-hat 提供 240 次/分的细分，不作为画面网格。音效库含低音管钟（章节揭晓）、竖琴刮奏（时间轴/片尾）、响棒（清单打勾）、镲片渐强（全片收束）等 ${SFX_INSTRUMENTS.length} 类音色。</div>

<h2>二、全片 60s 节拍网格（${beatmap.film_beats.length} 拍）</h2>
<div class="grid">${grid}</div>
<div class="note">浅橙 = 重拍（每 2s 一个，共 ${beatmap.film_downbeats.length} 个）：${downList} s；深橙加框 = ${TOTAL_SCENES} 个<b>场景切换点</b>：${sceneList} s（${sceneFrames}）。每个场景跨 2 小节，内部第 2 个重拍用于「二次强调」。逐字入场在拍内做 6 帧错峰，形成层次但不脱离网格。</div>

<h2>三、全片分镜与中文字幕（每段停留 4s）</h2>
<table><thead><tr><th>重拍</th><th>帧区间</th><th>场景</th><th>章节</th><th>中文字幕（讲解）</th><th>画面动作</th></tr></thead>
<tbody>${sceneRows}</tbody></table>

<h2>三 · 附：男声知性旁白稿（配音版）</h2>
<div class="note"><b>音色：</b><code>${esc(vo.voice)}</code>，音高 ${esc(vo.pitch)}；由 <code>tools/make_vo.py</code> 合成，另附云希 / 云健两个音色小样可一键切换。<br>
<b>为什么不是逐字念字幕：</b>4s 场景的可用旁白窗口只有 3.65s（留 0.35s 呼吸，绝不跨场造成人声叠加）。实测知性男声念 27 字完整字幕，即使提速 +40% 仍需 3.84s——逐字念会把「知性」变成快嘴。因此旁白采用<b>同义口语稿</b>（每场 15~20 字，语速 +0%~+6% 从容），完整原句、数字与术语继续留在中文字幕和图形卡片里，形成「耳朵听主线、眼睛读细节」的声画互补。</div>
<div class="note cool"><b>对齐：</b>每段 VO 起点 = 该场重拍（${vo.lines.map((v) => v.startSecond.toFixed(0)).join(' / ')}s，帧 ${vo.lines.map((v) => v.startFrame).join(' / ')}）；已裁掉 TTS 首尾静音并转 PCM16 WAV，避免 MP3 编码器延迟让起句偏离重拍。15 段合计 ${voTotal.toFixed(2)}s / 全片 60s，最长 ${voMax.toFixed(2)}s，最短余量 ${Math.min(...vo.lines.map((v) => v.headroom)).toFixed(2)}s。配音版同时把 BGM 0.27→0.17、音效 0.66→0.46 给人声让出中频与峰值余量。</div>
<table><thead><tr><th>起点（重拍）</th><th>帧</th><th>场景</th><th>男声旁白稿</th><th>对应中文字幕（完整原句）</th><th>实测时长</th><th>语速</th><th>余量</th></tr></thead>
<tbody>${voRows}</tbody></table>

<h2>四、逐动作音效对照（${SFX_CUES.length} 处）</h2>
<table><thead><tr><th>时间</th><th>帧</th><th>小节 / 拍</th><th>场景</th><th>画面关键动作</th><th>音效文件</th><th>乐器音色</th></tr></thead>
<tbody>${cueRows}</tbody></table>

<h2>五、音色库（${SFX_INSTRUMENTS.length} 类）</h2>
<div>${instrumentList}</div>

<h2>六、史实与数值校验</h2>
<div class="note cool">科普片的事实口径：可在多源交叉验证的写进正片；来源存在分歧的在画面里显式标注，不把单一版本当定论。数值全部由本工程脚本精算，不手抄。</div>
<table><thead><tr><th>片中出现的知识点</th><th>核验来源</th><th>口径 / 不确定性披露</th></tr></thead>
<tbody>${factRows}</tbody></table>

<div class="footer">
数据来源：<code>src/storyboard.ts</code>（分镜 + 音效单一数据源）、<code>content/meta.json</code>（主题）、<code>content/vo.json</code>（旁白稿）、<code>content/facts.json</code>（史实）、<code>public/beatmap.json</code>（实测节拍）、<code>public/audio/vo/manifest.json</code>（旁白实测时长）。<br>
成片文件：无配音版 <code>out/film-60s.mp4</code>　<b>男声配音版 <code>out/film-60s-vo.mp4</code></b>　片头对比 <code>out/intro-20s.mp4</code>。交付时按主题重命名。<br>
渲染命令：无配音版 <code>npm run render</code>；配音版 <code>npm run render:vo</code> → <code>npm run finalize:vo</code>（视频流 <code>-c:v copy</code>，不重编码一帧画面）。归一化目标 I=-16 LUFS / TP=-1.5dBFS，必须带 <code>-ar 48000 -t 60.011</code>。换男声音色：改 <code>content/meta.json</code> 的 <code>voice</code> 重跑 <code>make_vo.py</code> 再重渲染，画面与节拍完全不动。后续续做只需追加 <code>SCENES</code> 与 <code>SCENE_COMPONENTS</code> 并延长 <code>TOTAL_FRAMES</code>。
</div>
</div></body></html>`;

await writeFile(path.join(ROOT, 'out', '节拍与音效对照表.html'), html, 'utf8');
await rm(TMP, {force: true});
console.log(`OK: ${T} / ${SCENES.length} scenes, ${SFX_CUES.length} sfx cues, ${TOTAL_FRAMES} frames, ${filmBeats.length} beats, ${vo.lines.length} VO lines -> out/节拍与音效对照表.html`);
