/**
 * 全片一致性校验：交付前跑一次，防止分镜 / 音效 / 节拍 / 音频文件四者漂移。
 * 校验项：
 *  1. 总帧数 = 场景数 × 每场景帧数；每场景起点都是重拍；downbeatSecond 与帧号一致
 *  2. 每条音效帧都落在所属场景的 [from, from+duration) 内
 *  3. 每条音效引用的 wav 文件真实存在
 *  4. BGM 时长覆盖全片；实测 BPM 与帧网格一致
 *  5. 统计拍点 / 拍内错峰分布（错峰是允许的，仅作信息）
 */
import {build} from 'esbuild';
import {readFile, readdir, rm, stat} from 'node:fs/promises';
import {fileURLToPath, pathToFileURL} from 'node:url';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const TMP = path.join(ROOT, 'tools', '.check.bundle.mjs');

await build({
  entryPoints: [path.join(ROOT, 'src', 'storyboard.ts')],
  bundle: true,
  platform: 'node',
  format: 'esm',
  outfile: TMP,
  logLevel: 'silent',
});
const mod = await import(pathToFileURL(TMP).href + `?v=${Date.now()}`);
const {SCENES, SFX_CUES, TOTAL_FRAMES, SCENE_FRAMES, TOTAL_SCENES, INTRO_FRAMES} = mod;
const bm = JSON.parse(await readFile(path.join(ROOT, 'public', 'beatmap.json'), 'utf8'));
const manifest = JSON.parse(await readFile(path.join(ROOT, 'public', 'audio', 'audio-manifest.json'), 'utf8'));

const errors = [];
const ok = (cond, msg) => { if (!cond) errors.push(msg); };

ok(TOTAL_FRAMES === SCENES.length * SCENE_FRAMES,
  `总帧数 ${TOTAL_FRAMES} ≠ ${SCENES.length} × ${SCENE_FRAMES}`);
ok(TOTAL_SCENES === SCENES.length, 'TOTAL_SCENES 与 SCENES 长度不一致');
ok(INTRO_FRAMES === 600, '片头帧数应为 600');

for (const s of SCENES) {
  ok(s.from % bm.frames_per_bar === 0, `S${s.id} 起点 f${s.from} 不是重拍`);
  ok(s.duration === SCENE_FRAMES, `S${s.id} 时长不是 ${SCENE_FRAMES} 帧`);
  const sec = (s.from / bm.fps).toFixed(2);
  ok(s.downbeatSecond === sec, `S${s.id} 标注 ${s.downbeatSecond}s 与帧号 ${sec}s 不符`);
  const cues = SFX_CUES.filter((c) => c.scene === s.id);
  ok(cues.length >= 4, `S${s.id} 只有 ${cues.length} 条音效（应至少覆盖 4 个事件簇）`);
}

const sfxFiles = new Set((await readdir(path.join(ROOT, 'public', 'audio', 'sfx')))
  .filter((f) => f.endsWith('.wav')).map((f) => f.replace(/\.wav$/, '')));

for (const c of SFX_CUES) {
  const s = SCENES.find((x) => x.id === c.scene);
  if (!s) { errors.push(`音效 f${c.frame} 引用了不存在的场景 S${c.scene}`); continue; }
  ok(c.frame >= s.from && c.frame < s.from + s.duration,
    `音效 f${c.frame} (${c.sfx}) 落在 S${c.scene} [${s.from}, ${s.from + s.duration}) 之外`);
  ok(sfxFiles.has(c.sfx), `音效文件缺失: ${c.sfx}.wav`);
}

const bgm = await stat(path.join(ROOT, 'public', 'audio', 'bgm.wav'));
const filmSeconds = TOTAL_FRAMES / bm.fps;
ok(bm.audio_duration_seconds >= filmSeconds,
  `BGM ${bm.audio_duration_seconds}s 短于全片 ${filmSeconds}s`);
ok(bm.analysis.detected_bpm === 120 && bm.frames_per_bar === 60,
  '实测节拍与 120BPM / 60 帧每小节的网格不符');
ok(manifest.bgm.duration_seconds >= filmSeconds, 'audio-manifest 的 BGM 时长不足');

const onGrid = SFX_CUES.filter((c) => c.frame % bm.frames_per_beat === 0).length;
const offGrid = SFX_CUES.length - onGrid;
const maxSameFrame = Math.max(...Object.values(
  SFX_CUES.reduce((g, c) => ((g[c.frame] = (g[c.frame] || 0) + 1), g), {})
));

await rm(TMP, {force: true});

console.log('='.repeat(62));
const meta = JSON.parse(await readFile(path.join(ROOT, 'content', 'meta.json'), 'utf8'));
console.log(`${meta.topic} · 全片一致性校验`);
console.log('='.repeat(62));
console.log(`场景            : ${SCENES.length} 场 × ${SCENE_FRAMES} 帧 = ${TOTAL_FRAMES} 帧 / ${filmSeconds}s`);
console.log(`场景切换点      : ${SCENES.map((s) => s.downbeatSecond + 's').join(' / ')}`);
console.log(`音效            : ${SFX_CUES.length} 条，${new Set(SFX_CUES.map((c) => c.instrument)).size} 类乐器`);
console.log(`节拍对齐        : ${onGrid} 条落在拍点，${offGrid} 条为拍内错峰（逐字/逐条）`);
console.log(`同帧最多叠加    : ${maxSameFrame} 条`);
console.log(`BGM             : ${bm.audio_duration_seconds}s @ ${bm.analysis.detected_bpm} BPM，覆盖全片`);
console.log(`音效库文件      : ${sfxFiles.size} 个 wav`);
console.log('-'.repeat(62));
if (errors.length) {
  console.log(`❌ 发现 ${errors.length} 处问题:`);
  errors.forEach((e) => console.log('  - ' + e));
  process.exitCode = 1;
} else {
  console.log('✅ 全部通过：分镜 / 音效 / 节拍 / 音频文件一致');
}
