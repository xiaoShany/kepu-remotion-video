/**
 * 竖屏画面窗口内文字放大规则（仅竖屏注入）。
 *
 * 场景组件按 1920×1080 绝对坐标写死，竖屏「完整不裁」时整体缩放
 * 1080/1920 = 0.5625，场景内说明性小字在 1080×1920 画布上只剩 10~20px，
 * 手机上难以辨认。这里按原字号分档放大：小字约 1.6 倍、中等字约 1.3 倍，
 * 大于 60px 的标题/大字保持原值，避免撑破既有构图。
 *
 * 仅作用于竖屏缩放容器 .portraitStage 内；横屏不注入，逐字零回归。
 * 选择器同时覆盖浏览器 cssText 两种序列化格式（带 / 不带空格）。
 * 末尾一条 text-wrap: balance 让定宽列内放大后折行的注释均衡断行，
 * 避免末行剩孤字；单行文本 / white-space:nowrap 不受影响。
 * 改倍率只需改本文件的规则，场景组件与横屏成片都不受影响。
 */
export const PORTRAIT_STAGE_CSS = `.portraitStage [style*="font-size: 18px"], .portraitStage [style*="font-size:18px"] { font-size: 29px !important; }
.portraitStage [style*="font-size: 19px"], .portraitStage [style*="font-size:19px"] { font-size: 31px !important; }
.portraitStage [style*="font-size: 20px"], .portraitStage [style*="font-size:20px"] { font-size: 32px !important; }
.portraitStage [style*="font-size: 21px"], .portraitStage [style*="font-size:21px"] { font-size: 33px !important; }
.portraitStage [style*="font-size: 22px"], .portraitStage [style*="font-size:22px"] { font-size: 35px !important; }
.portraitStage [style*="font-size: 23px"], .portraitStage [style*="font-size:23px"] { font-size: 36px !important; }
.portraitStage [style*="font-size: 24px"], .portraitStage [style*="font-size:24px"] { font-size: 37px !important; }
.portraitStage [style*="font-size: 25px"], .portraitStage [style*="font-size:25px"] { font-size: 38px !important; }
.portraitStage [style*="font-size: 26px"], .portraitStage [style*="font-size:26px"] { font-size: 39px !important; }
.portraitStage [style*="font-size: 27px"], .portraitStage [style*="font-size:27px"] { font-size: 40px !important; }
.portraitStage [style*="font-size: 28px"], .portraitStage [style*="font-size:28px"] { font-size: 41px !important; }
.portraitStage [style*="font-size: 30px"], .portraitStage [style*="font-size:30px"] { font-size: 44px !important; }
.portraitStage [style*="font-size: 33px"], .portraitStage [style*="font-size:33px"] { font-size: 46px !important; }
.portraitStage [style*="font-size: 34px"], .portraitStage [style*="font-size:34px"] { font-size: 47px !important; }
.portraitStage [style*="font-size: 36px"], .portraitStage [style*="font-size:36px"] { font-size: 49px !important; }
.portraitStage [style*="font-size: 38px"], .portraitStage [style*="font-size:38px"] { font-size: 51px !important; }
.portraitStage [style*="font-size: 40px"], .portraitStage [style*="font-size:40px"] { font-size: 52px !important; }
.portraitStage [style*="font-size: 42px"], .portraitStage [style*="font-size:42px"] { font-size: 53px !important; }
.portraitStage [style*="font-size: 46px"], .portraitStage [style*="font-size:46px"] { font-size: 56px !important; }
.portraitStage [style*="font-size: 52px"], .portraitStage [style*="font-size:52px"] { font-size: 58px !important; }
.portraitStage [style*="font-size: 54px"], .portraitStage [style*="font-size:54px"] { font-size: 59px !important; }
/* 放大后定宽列内文字折行用 balance 均衡，避免末行剩孤字；
   单行文本与 white-space:nowrap 不受影响，横屏不注入本表。 */
.portraitStage [style*="font-size"] { text-wrap: balance; }
`;
