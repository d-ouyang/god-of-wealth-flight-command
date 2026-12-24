# Proposal

## Why

上一轮已完成财神除夕主题与视觉收尾，但仍有四项遗留质量工作：缺少 Playwright 多视口与减少动效自动化验收、音效仍是原航天测控音而非年味锣鼓 / 鞭炮、中文 Canvas 标签与证书在 390px 等小屏下缺少专门的裁切保护、内部代码标识仍沿用圣诞与北极模板命名。本轮把这四项一次性收口。

## What Changes

- 增加 Playwright 自动化验收脚本与 `npm run test:e2e`，覆盖 1440×900、1920×1080、390×844 及 `prefers-reduced-motion: reduce`，核对四机位、中英切换、导出预览、任务链接与页面错误
- 将 Web Audio 现场合成音效改为除夕锣鼓、鼓点与鞭炮质感，保留音效开关、静音默认和影片录音音轨
- 为中文 Canvas 城市标签、优先信标、财神呼号牌和证书文字增加小屏与长文本裁切保护，保证 390px 舞台不出界、证书文字不溢出
- 重命名内部标识：`sleigh` → `flight`、`carrots` → `ingotReserve`、`northstar-flight-command` → `god-of-wealth-flight-command`，同步更新文件路径、类型名、文案键、测试与当前文档
- 保持历史文件 `prompt.md`、`docs/sdd/**` 和已归档 OpenSpec 原文不动

## Capabilities

### New Capabilities

- `festive-audio`: 规定除夕财神任务使用的锣鼓、鞭炮与提示音等本地合成音效行为
- `browser-acceptance`: 规定自动化浏览器验收必须覆盖的多视口、减少动效与关键交互能力

### Modified Capabilities

- `mission-visualization`: 增加小屏 Canvas 标签、呼号牌与证书中文文字的裁切保护要求

## Impact

- 测试与工具：`playwright-core`、`tests/e2e/acceptance.mjs`、`package.json`、`package-lock.json`
- 音频：`src/audio/radarAudio.ts` 及新增音效测试
- Canvas 排版：`src/globe/beacons.ts`、`src/globe/priorityLabel.ts`、`src/globe/sleighBuilder.ts`、`src/exporters/certificate.ts` 及新增测试
- 内部标识：`src/globe/sleighBuilder.ts` → `src/globe/flightBuilder.ts`、`src/content.ts`、`src/i18n/zh.ts`、`src/components/TelemetrySidebar.tsx`、`package.json`、`package-lock.json`、`ARCHITECTURE.md`、`GLOSSARY.md`、`HANDOFF.md` 与相关测试
