// 视觉基调：深墨蓝底 + 米白字 + 琥珀橙（果酱）强调 + 青色对比
export const W = 1920;
export const H = 1080;
export const FPS = 30;

export const C = {
  bg: '#0D1620',
  bgWarm: '#171A1C',
  bgDeep: '#0A121A',
  ink: '#F6F1E7',
  inkSoft: '#C8D2D9',
  inkDim: '#8095A3',
  amber: '#F5A65B',
  amberLight: '#FFD9A6',
  amberDark: '#8A4E1E',
  teal: '#6FD3C7',
  line: 'rgba(246,241,231,0.16)',
  lineSoft: 'rgba(246,241,231,0.08)',
  panel: 'rgba(255,255,255,0.045)',
  shadow: 'rgba(0,0,0,0.55)',
};

export const FONT =
  '"Microsoft YaHei","PingFang SC","Noto Sans CJK SC","Source Han Sans SC","Hiragino Sans GB",sans-serif';
export const MONO = '"Consolas","SFMono-Regular","Courier New",' + FONT;

export const PAD = 120;          // 左右安全边距
export const SUBTITLE_Y = 838;   // 字幕条起始 y

/**
 * 竖屏（1080×1920）版式参数 —— 小红书 / 抖音 / 视频号。
 *
 * 场景组件按 1920×1080 绝对坐标写死（左标题 / 右图表），竖屏不能靠拉伸适配。
 * 采用「完整显示 + 等比缩放」：1920 宽画面缩到 1080 宽（scale 0.5625），
 * 画面高 607px，占竖屏 31.6% —— 这是 16:9 内容进 9:16 画布的几何上限。
 * 不裁边的好处是横屏 120px 安全边距等比保留，标题不会贴边。
 *
 * 空出的上下空间由「页眉 / 字幕 / 底部海报区 / 全屏底纹」填充，
 * 构成「上页眉 - 中画面 - 下字幕 - 底品牌」的信息卡结构。
 *
 * 【竖屏字号两层，用户核验后定，互不串扰】
 *   ① 画面窗口内的场景小字 → src/portraitStageCss.ts 的分档 CSS 放大
 *      （20px→32px、54px→59px，>60px 标题保持原值）；不改场景组件、不裁边。
 *   ② 窗口外的页眉 / 字幕 / 底部海报区 → 按 1080×1920 全屏坐标重排，
 *      但保持原定字号、不再放大：字幕 43/47/52（Subtitle.tsx portrait 分支）、
 *      页眉 26/23/23（Chrome.tsx）、底部期号 42 / 品牌 21（Film.tsx）、
 *      进度条 4px、字幕卡上限 subMaxW = 964。
 * 横屏不注入 ① 的 CSS，逐字零回归。
 *
 * 若某个场景需要更大的画面占比，可在该场景组件内写竖屏专属布局
 * （useVideoConfig 判断 height>width 后直接按 1080×1920 排版），
 * 并在 storyboard 里给该场标 portraitNative: true，Film 会跳过缩放容器。
 */
export const PORTRAIT = {
  w: 1080,
  h: 1920,
  padX: 64,
  brandY: 92,
  ruleY: 156,
  stageY: 210,
  cropX: 0,
  cropW: 1920,
  srcH: 1080,
  subY: 880,
  subMaxW: 964,
  barBottom: 84,
};
