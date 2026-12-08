/**
 * 墨菲定律科普片 · 全片分镜 + 音效对照表（单一数据源 · 完整版 v3）
 *
 * 风格锁定（用户已确认）：深墨蓝 + 琥珀橙 / 果酱吐司母题 / 全中文字幕 / 无配音。
 * 节奏锁定：30fps + 120BPM 下 1 小节 = 2s = 60 帧，每场景 2 小节 = 4s = 120 帧，
 *   场景切换 100% 落在重拍：0 / 4 / 8 / ... / 56 s  =>  帧 0 / 120 / ... / 1680
 *   每场景内部只有 4 个事件簇：重拍A(0) / 拍3(30) / 重拍B(60) / 拍7(90)
 *
 * 全片 15 场景 = 片头 5 场（20s，风格已确认，保持不动）+ 正片 10 场（40s）。
 * 正片按「4 个真相」组织：① 起源真相 ② 数学真相 ③ 心理真相 ④ 用法真相。
 *
 * 画面渲染、音效轨道、交付对照表、成片时长全部从这里读，避免四者对不上。
 */
import {FRAMES_PER_BAR, FRAMES_PER_BEAT, FPS} from './beatmap';

export type Scene = {
  id: number;
  from: number;        // 起始帧（= 重拍）
  duration: number;    // 帧数
  downbeatSecond: string;
  kicker: string;
  subtitle: string;    // 中文字幕（= 本段知识点陈述）
  brief: string;
  chapter: string;     // 所属章节（片头 / 4 个真相 / 结语）
  /** 该场是否自带竖屏专属排版。写了 true 则 Film 跳过缩放容器，
   *  由该场景组件自己按 1080×1920 排版（画面可占更大比例，内容需避开字幕区）。*/
  portraitNative?: boolean;
};

export const SCENE_FRAMES = 120;   // 每场景 2 小节 = 4s
export const INTRO_FRAMES = 600;   // 片头 20s（保留，供 20s 对比版复用）
export const TOTAL_FRAMES = 1800;  // 全片 15 场景 × 120 帧 = 60s
export const TOTAL_SCENES = 15;

export const SCENES: Scene[] = [
  // ---------------- 片头 5 场：风格已确认，保持不动 ----------------
  {
    id: 1,
    from: 0,
    duration: SCENE_FRAMES,
    downbeatSecond: '0.00',
    kicker: '01 / 知识科普',
    subtitle: '越怕什么，越来什么——这不是错觉。',
    brief: '面包下落定格 · 主标题逐字入场 · 英文副标与橙线 · 说明小字',
    chapter: '片头',
  },
  {
    id: 2,
    from: 120,
    duration: SCENE_FRAMES,
    downbeatSecond: '4.00',
    kicker: '02 / 一句话定义',
    subtitle: '墨菲定律：凡是可能出错的事，就一定会出错。',
    brief: '核心定义砸下 · 两处关键词依次高亮 · 果酱面朝下落地 · 署名',
    chapter: '片头',
  },
  {
    id: 3,
    from: 240,
    duration: SCENE_FRAMES,
    downbeatSecond: '8.00',
    kicker: '03 / 拆掉误解',
    subtitle: '它不是玄学，是概率——次数够多，小概率也会必然发生。',
    brief: '10×10 概率点阵持续点亮 · 1% → 63.4% 滚动 · 公式小字',
    chapter: '片头',
  },
  {
    id: 4,
    from: 360,
    duration: SCENE_FRAMES,
    downbeatSecond: '12.00',
    kicker: '04 / 生活现场',
    subtitle: '生活里到处是它的影子，只是你只记住了倒霉那次。',
    brief: '三张生活卡片依次弹入 · 收束点出「选择性记忆」',
    chapter: '片头',
  },
  {
    id: 5,
    from: 480,
    duration: SCENE_FRAMES,
    downbeatSecond: '16.00',
    kicker: '05 / 从哪来的',
    subtitle: '1949 年，它诞生于一次火箭滑车实验。接下来讲清 4 个真相。',
    brief: '1949 年代卡 · 原文小字 · 章节进度 · 上行光带收束',
    chapter: '片头',
  },

  // ---------------- 真相① 起源：S6 / S7 ----------------
  {
    id: 6,
    from: 600,
    duration: SCENE_FRAMES,
    downbeatSecond: '20.00',
    kicker: '06 / 真相① 起源·自嘲',
    subtitle: '真相一：它原本不是诅咒，是工程师的一句自嘲。',
    brief: '16 个传感器逐个点亮后全部翻转 · 「回忆并不一致」小字 · Stapp 记者会要点',
    chapter: '真相① 起源',
  },
  {
    id: 7,
    from: 720,
    duration: SCENE_FRAMES,
    downbeatSecond: '24.00',
    kicker: '07 / 真相① 起源·更早',
    subtitle: '类似的念头更早就有，1949 只是给它们起了名字。',
    brief: '1866 / 1877 / 1908 / 1949 / 1952 时间轴 · 竖琴刮奏展开 · 1970s 小字',
    chapter: '真相① 起源',
  },

  // ---------------- 真相② 数学：S8 / S9 ----------------
  {
    id: 8,
    from: 840,
    duration: SCENE_FRAMES,
    downbeatSecond: '28.00',
    kicker: '08 / 真相② 数学·累积',
    subtitle: '真相二：真正的变量不是概率大小，而是重复次数。',
    brief: '累积概率曲线 · n=100/300/500/1000 四行数值 · 63.4% → 99.9957% 定格',
    chapter: '真相② 数学',
  },
  {
    id: 9,
    from: 960,
    duration: SCENE_FRAMES,
    downbeatSecond: '32.00',
    kicker: '09 / 真相② 数学·反推',
    subtitle: '想把 100 次里的翻车压到 1% 以下，单次风险得降到万分之一。',
    brief: '三档单次失败率对比 · 1/10000 大字定格 · 引出工程章节的转场蓄力',
    chapter: '真相② 数学',
  },

  // ---------------- 真相③ 心理：S10 / S11 ----------------
  {
    id: 10,
    from: 1080,
    duration: SCENE_FRAMES,
    downbeatSecond: '36.00',
    kicker: '10 / 真相③ 心理·四偏差',
    subtitle: '真相三：让你觉得「总是应验」的，是大脑的四种偏差。',
    brief: '四张偏差卡：确认偏误 / 选择性记忆 / 负面偏差 / 可得性启发',
    chapter: '真相③ 心理',
  },
  {
    id: 11,
    from: 1200,
    duration: SCENE_FRAMES,
    downbeatSecond: '40.00',
    kicker: '11 / 真相③ 心理·破题',
    subtitle: '所以「越怕越来」是注意力筛选，不是命运在针对你。',
    brief: '吐司落地的物理原因 · 注意力筛选 · 「不是下一次一定」收束',
    chapter: '真相③ 心理',
  },

  // ---------------- 真相④ 用法：S12 / S13 / S14 ----------------
  {
    id: 12,
    from: 1320,
    duration: SCENE_FRAMES,
    downbeatSecond: '44.00',
    kicker: '12 / 真相④ 用法·破误读',
    subtitle: '别把它当成宿命：它既不是玄学，也不是躺平的理由。',
    brief: '三条误读逐条划掉 · 正解卡「工程安全启发式」落定',
    chapter: '真相④ 用法',
  },
  {
    id: 13,
    from: 1440,
    duration: SCENE_FRAMES,
    downbeatSecond: '48.00',
    kicker: '13 / 真相④ 用法·工程四招',
    subtitle: '真相四：工程上早有答案——防呆、冗余、清单、预演失败。',
    brief: '四招逐条打勾 · 1935 波音 Model 299 检查清单注释',
    chapter: '真相④ 用法',
  },
  {
    id: 14,
    from: 1560,
    duration: SCENE_FRAMES,
    downbeatSecond: '52.00',
    kicker: '14 / 真相④ 用法·日常四招',
    subtitle: '落到日常就四件事：备份、留缓冲、双提醒、备好 Plan B。',
    brief: '四张日常动作卡依次弹入 · 收束上行琶音',
    chapter: '真相④ 用法',
  },

  // ---------------- 结语 ----------------
  {
    id: 15,
    from: 1680,
    duration: SCENE_FRAMES,
    downbeatSecond: '56.00',
    kicker: '15 / 结语·收束',
    subtitle: '墨菲定律的价值，是把「会出错」提前写进设计里。',
    brief: '核心句定格 · 果酱吐司回扣 · 竖琴上行光带 · 片尾英文卡与镲片收束',
    chapter: '结语',
  },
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
// 帧号 = 场景起始重拍 + 局部帧（0 / 30 / 60 / 90 四个事件簇，逐字/逐条在拍内错峰）
const RAW: [number, string, number, string, string, number][] = [
  // ---- S1 · 0.00–4.00s ----
  [0,   'kick_deep',   0.62, '重拍A：场景锚点 / 落定',   '低音鼓 Kick',            1],
  [0,   'sub_drop',    0.52, '面包开始下落（40 帧慢落）', '低频下坠 Sub Drop',      1],
  [30,  'marimba_c5',  0.72, '「墨」字弹入',               '马林巴 C5',              1],
  [36,  'marimba_e5',  0.72, '「菲」字弹入',               '马林巴 E5',              1],
  [42,  'marimba_g5',  0.72, '「定」字弹入',               '马林巴 G5',              1],
  [48,  'marimba_a5',  0.72, '「律」字弹入',               '马林巴 A5',              1],
  [60,  'glock',       0.48, '重拍B：英文副标点亮',        '钟琴 Glockenspiel',      1],
  [60,  'shaker',      0.52, '橙色细线横扫展开',           '沙锤 Shaker',            1],
  [90,  'pizz_low',    0.55, '说明小字淡入',               '拨弦 Pizzicato A4',      1],

  // ---- S2 · 4.00–8.00s ----
  [120, 'whoosh',      0.50, '重拍A：切入定义场景',        '气声 Whoosh',            2],
  [120, 'timpani_hit', 0.78, '核心定义句砸下',             '定音鼓 Timpani',         2],
  [150, 'pizz_low',    0.62, '高亮「可能出错」',           '拨弦 Pizzicato A4',      2],
  [180, 'pizz_high',   0.62, '重拍B：高亮「一定会」',      '拨弦 Pizzicato E5',      2],
  [180, 'woodblock',   0.75, '果酱面朝下落地「啪」',       '木梆 Woodblock',         2],
  [180, 'kick_deep',   0.48, '落地重音',                   '低音鼓 Kick',            2],
  [210, 'glock',       0.45, '署名小字 / 果酱摊开',        '钟琴 Glockenspiel',      2],

  // ---- S3 · 8.00–12.00s ----
  [240, 'whoosh',      0.50, '重拍A：切入概率场景',        '气声 Whoosh',            3],
  [240, 'kick_deep',   0.60, '重拍落定',                   '低音鼓 Kick',            3],
  [240, 'tick',        0.55, '概率点阵开始点亮',           '木鱼点击 Tick',          3],
  [270, 'marimba_low', 0.55, '数字滚动推进',               '马林巴 G4',              3],
  [300, 'glock',       0.52, '重拍B：63.4% 数字定格',      '钟琴 Glockenspiel',      3],
  [300, 'marimba_c5',  0.55, '点阵点亮完成',               '马林巴 C5',              3],
  [330, 'pizz_low',    0.55, '公式小字滑入',               '拨弦 Pizzicato A4',      3],

  // ---- S4 · 12.00–16.00s ----
  [360, 'whoosh',      0.50, '重拍A：切入生活三连',        '气声 Whoosh',            4],
  [360, 'kick_deep',   0.60, '重拍落定',                   '低音鼓 Kick',            4],
  [360, 'marimba_low', 0.70, '卡片① 面包落地出现',         '马林巴 G4',              4],
  [390, 'marimba_c5',  0.70, '卡片② 排队出现',             '马林巴 C5',              4],
  [420, 'marimba_e5',  0.70, '重拍B：卡片③ 找东西出现',    '马林巴 E5',              4],
  [420, 'kick_deep',   0.52, '重拍B 落定',                 '低音鼓 Kick',            4],
  [450, 'glock',       0.48, '收束小字点亮',               '钟琴 Glockenspiel',      4],

  // ---- S5 · 16.00–20.00s ----
  [480, 'whoosh',      0.48, '重拍A：切入来源卡',          '气声 Whoosh',            5],
  [480, 'piano_chord', 0.62, '1949 年代卡落定',           '钢琴柱式和弦',            5],
  [480, 'kick_deep',   0.58, '重拍落定',                   '低音鼓 Kick',            5],
  [510, 'glock',       0.45, '英文原文小字淡入',           '钟琴 Glockenspiel',      5],
  [540, 'tick',        0.50, '重拍B：章节进度 01—04',      '木鱼点击 Tick',          5],
  [540, 'marimba_low', 0.52, '章节条展开',                 '马林巴 G4',              5],
  [570, 'arp_up',      0.60, '下集钩子 / 上行光带',        '钢片琴上行琶音',          5],
  [570, 'riser',       0.38, '片头收束蓄力',               '弦乐渐强 Riser',         5],

  // ---- S6 · 20.00–24.00s · 真相① 起源·自嘲 ----
  [600, 'whoosh',      0.48, '重拍A：切入起源真相',        '气声 Whoosh',            6],
  [600, 'piano_chord', 0.60, 'MX981 实验卡落定',          '钢琴柱式和弦',            6],
  [600, 'kick_deep',   0.55, '重拍落定',                   '低音鼓 Kick',            6],
  [615, 'tick',        0.48, '16 个传感器开始逐个点亮',    '木鱼点击 Tick',          6],
  [630, 'bell_low',    0.58, '真相① 章节揭晓',            '低音管钟 Tubular Bell',  6],
  [660, 'marimba_low', 0.58, '重拍B：16 个全部翻转装反',  '马林巴 G4',              6],
  [660, 'kick_deep',   0.46, '重拍B 落定',                 '低音鼓 Kick',            6],
  [675, 'pizz_low',    0.55, '「回忆并不一致」小字淡入',   '拨弦 Pizzicato A4',      6],
  [675, 'glock',       0.42, 'Stapp 记者会要点点亮',       '钟琴 Glockenspiel',      6],

  // ---- S7 · 24.00–28.00s · 真相① 起源·更早 ----（节点按逐拍 f0/15/30/45/60 入场）
  [720, 'whoosh',      0.48, '重拍A：切入历史时间轴',      '气声 Whoosh',            7],
  [720, 'harp_gliss',  0.55, '时间轴横向展开',             '竖琴刮奏 Harp Gliss',    7],
  [720, 'marimba_c5',  0.58, '1866 德摩根节点',           '马林巴 C5',              7],
  [735, 'marimba_e5',  0.58, '1877 霍尔特节点',           '马林巴 E5',              7],
  [750, 'marimba_g5',  0.58, '1908 马斯克林节点',         '马林巴 G5',              7],
  [765, 'marimba_a5',  0.58, '1949 命名节点',             '马林巴 A5',              7],
  [780, 'marimba_low', 0.58, '重拍B：1952 首次印刷节点',  '马林巴 G4',              7],
  [780, 'kick_deep',   0.48, '重拍B 落定',                 '低音鼓 Kick',            7],
  [810, 'glock',       0.45, '1970s 风靡全球注释',        '钟琴 Glockenspiel',      7],

  // ---- S8 · 28.00–32.00s · 真相② 数学·累积 ----（四行数值按 f0/15/30/60 入场）
  [840, 'whoosh',      0.48, '重拍A：切入数学真相',        '气声 Whoosh',            8],
  [840, 'kick_deep',   0.55, '重拍落定',                   '低音鼓 Kick',            8],
  [840, 'tick',        0.48, 'n=100 行 / 63.4% 起算',     '木鱼点击 Tick',          8],
  [855, 'marimba_c5',  0.55, 'n=300 行 / 95.1%',          '马林巴 C5',              8],
  [870, 'glock',       0.50, '公式小字 + n=500 行',       '钟琴 Glockenspiel',      8],
  [870, 'bell_low',    0.50, '真相② 章节揭晓',            '低音管钟 Tubular Bell',  8],
  [900, 'marimba_e5',  0.58, '重拍B：n=1000 行 / 99.9957%', '马林巴 E5',             8],
  [900, 'kick_deep',   0.46, '重拍B 落定',                 '低音鼓 Kick',            8],
  [930, 'pizz_low',    0.55, '收束小字',                   '拨弦 Pizzicato A4',      8],

  // ---- S9 · 32.00–36.00s · 真相② 数学·反推 ----（三档卡 f30/40/50，结论 f60 定格）
  [960, 'whoosh',      0.48, '重拍A：切入反推',            '气声 Whoosh',            9],
  [960, 'timpani_hit', 0.68, '反推结论砸下',               '定音鼓 Timpani',         9],
  [960, 'kick_deep',   0.50, '重拍落定',                   '低音鼓 Kick',            9],
  [990, 'pizz_low',    0.55, '对比① p=1% → 63.4%',        '拨弦 Pizzicato A4',      9],
  [1000, 'pizz_high',  0.55, '对比② p=0.1% → 9.5%',       '拨弦 Pizzicato E5',      9],
  [1010, 'clave',      0.52, '对比③ p=0.01% → 1.0%',      '响棒 Clave',             9],
  [1020, 'glock',      0.52, '重拍B：1/10000 大字定格',    '钟琴 Glockenspiel',      9],
  [1020, 'marimba_low', 0.55, '数值条收束',                '马林巴 G4',              9],
  [1020, 'kick_deep',  0.46, '重拍B 落定',                 '低音鼓 Kick',            9],
  [1050, 'harp_gliss', 0.45, '引出工程章节',               '竖琴刮奏 Harp Gliss',    9],
  [1050, 'riser',      0.35, '转场蓄力',                   '弦乐渐强 Riser',         9],

  // ---- S10 · 36.00–40.00s · 真相③ 心理·四偏差 ----（四卡 f0/15/30/60）
  [1080, 'whoosh',     0.48, '重拍A：切入心理真相',        '气声 Whoosh',           10],
  [1080, 'kick_deep',  0.52, '重拍落定',                   '低音鼓 Kick',           10],
  [1080, 'marimba_c5', 0.60, '卡① 确认偏误',              '马林巴 C5',             10],
  [1095, 'marimba_e5', 0.60, '卡② 选择性记忆',            '马林巴 E5',             10],
  [1110, 'marimba_g5', 0.60, '卡③ 负面偏差',              '马林巴 G5',             10],
  [1110, 'bell_low',   0.50, '真相③ 章节揭晓',            '低音管钟 Tubular Bell', 10],
  [1140, 'marimba_a5', 0.60, '重拍B：卡④ 可得性启发',     '马林巴 A5',             10],
  [1140, 'kick_deep',  0.46, '重拍B 落定',                 '低音鼓 Kick',           10],
  [1170, 'glock',      0.45, '收束小字点亮',               '钟琴 Glockenspiel',     10],

  // ---- S11 · 40.00–44.00s · 真相③ 心理·破题 ----（吐司 f40 落地，注释 f30，高亮 f60）
  [1200, 'whoosh',     0.48, '重拍A：切入破题',            '气声 Whoosh',           11],
  [1200, 'sub_drop',   0.50, '吐司开始下落',               '低频下坠 Sub Drop',     11],
  [1230, 'pizz_low',   0.55, '物理原因注释小字',           '拨弦 Pizzicato A4',     11],
  [1240, 'woodblock',  0.68, '吐司落地「啪」',             '木梆 Woodblock',        11],
  [1260, 'glock',      0.50, '重拍B：「越怕越来」高亮',    '钟琴 Glockenspiel',     11],
  [1260, 'kick_deep',  0.48, '重拍B 落定',                 '低音鼓 Kick',           11],
  [1290, 'pizz_high',  0.55, '「不是下一次一定」收束',     '拨弦 Pizzicato E5',     11],
  [1290, 'shaker',     0.45, '分割线横扫',                 '沙锤 Shaker',           11],

  // ---- S12 · 44.00–48.00s · 真相④ 用法·破误读 ----
  [1320, 'whoosh',     0.48, '重拍A：切入误读清单',        '气声 Whoosh',           12],
  [1320, 'timpani_hit', 0.62, '三条误读砸下',              '定音鼓 Timpani',        12],
  [1320, 'kick_deep',  0.50, '重拍落定',                   '低音鼓 Kick',           12],
  [1350, 'woodblock',  0.60, '误读① 宇宙针对你 划掉',     '木梆 Woodblock',        12],
  [1380, 'woodblock',  0.60, '重拍B：误读② 概率被推翻 划掉', '木梆 Woodblock',      12],
  [1380, 'kick_deep',  0.46, '重拍B 落定',                 '低音鼓 Kick',           12],
  [1380, 'piano_chord', 0.55, '重拍B：正解卡「工程安全启发式」', '钢琴柱式和弦',         12],
  [1410, 'woodblock',  0.60, '误读③ 躺平理由 划掉',       '木梆 Woodblock',        12],

  // ---- S13 · 48.00–52.00s · 真相④ 用法·工程四招 ----（四卡 f0/15/30/60）
  [1440, 'whoosh',     0.48, '重拍A：切入工程四招',        '气声 Whoosh',           13],
  [1440, 'kick_deep',  0.52, '重拍落定',                   '低音鼓 Kick',           13],
  [1440, 'clave',      0.58, '① 防呆 Poka-Yoke',          '响棒 Clave',            13],
  [1455, 'clave',      0.58, '② 冗余',                    '响棒 Clave',            13],
  [1470, 'clave',      0.58, '③ 检查清单',                '响棒 Clave',            13],
  [1470, 'bell_low',   0.50, '真相④ 章节揭晓',            '低音管钟 Tubular Bell', 13],
  [1500, 'clave',      0.58, '重拍B：④ 事前验尸',         '响棒 Clave',            13],
  [1500, 'kick_deep',  0.46, '重拍B 落定',                 '低音鼓 Kick',           13],
  [1500, 'tick',       0.45, '清单逐项打勾',               '木鱼点击 Tick',         13],
  [1530, 'glock',      0.45, '1935 Model 299 注释',       '钟琴 Glockenspiel',     13],

  // ---- S14 · 52.00–56.00s · 真相④ 用法·日常四招 ----（四行 f0/15/30/60）
  [1560, 'whoosh',      0.48, '重拍A：切入日常四招',        '气声 Whoosh',           14],
  [1560, 'kick_deep',   0.52, '重拍落定',                   '低音鼓 Kick',           14],
  [1560, 'marimba_low', 0.55, '四招标题落定',               '马林巴 G4',             14],
  [1575, 'clave',       0.56, '① 备份',                    '响棒 Clave',            14],
  [1590, 'clave',       0.56, '② 留缓冲',                  '响棒 Clave',            14],
  [1605, 'clave',       0.56, '③ 双提醒',                  '响棒 Clave',            14],
  [1620, 'clave',       0.56, '重拍B：④ 备好 Plan B',       '响棒 Clave',            14],
  [1620, 'kick_deep',   0.46, '重拍B 落定',                 '低音鼓 Kick',           14],
  [1650, 'arp_up',      0.50, '收束上行琶音',               '钢片琴上行琶音',         14],

  // ---- S15 · 56.00–60.00s · 结语 ----
  [1680, 'whoosh',       0.45, '重拍A：切入终章',            '气声 Whoosh',           15],
  [1680, 'piano_chord',  0.60, '终章定格',                   '钢琴柱式和弦',           15],
  [1680, 'kick_deep',    0.52, '重拍落定',                   '低音鼓 Kick',           15],
  [1710, 'bell_low',     0.55, '核心句落定',                 '低音管钟 Tubular Bell', 15],
  [1740, 'harp_gliss',   0.52, '重拍B：竖琴上行 / 光带展开', '竖琴刮奏 Harp Gliss',   15],
  [1740, 'kick_deep',    0.46, '重拍B 落定',                 '低音鼓 Kick',           15],
  [1740, 'glock',        0.48, '重拍B：结语两行与片尾卡点亮', '钟琴 Glockenspiel',     15],
  [1770, 'cymbal_swell', 0.40, '光带收束 / 全片定格',        '镲片渐强 Cymbal Swell', 15],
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
).sort((a, b) => a.frame - b.frame); // 任何编辑后都保证时间序，对照表不会乱序

export const SFX_INSTRUMENTS = Array.from(new Set(SFX_CUES.map((c) => c.instrument)));

/** 20s 对比版只保留片头 5 场的音效 */
export const INTRO_SFX_CUES = SFX_CUES.filter((c) => c.frame < INTRO_FRAMES);
