# Proposal

## Why

用户反馈了 5 个问题：

1. 飞行呼号还是「财神-01」，应改为「财神爷」（英文同步去掉编号）。
2. 默认全球航线里 17 个中国城市被曼谷、新加坡、悉尼等国外城市打断；昆明只连到德里和曼谷，没有和国内城市连起来。用户希望国内城市从始至终连成一段完整路线，允许路线交叉。
3. 财神图像相对两点间航段比例偏大（追焦 1.76 再叠自动追焦 1.9x），观感拥挤。
4. 新增「全球搜刮」读数后，右侧遥测栏在 1440×900 实测总高 902px、底部 952px（超出视口 52px），底部「飞行清单」被裁切；1440×820 同样超出 45px。
5. 速度档 `1x/3x/6x`（倍率 1/3/6）整体偏慢，希望改成 `1x/2x/3x`，但新 `1x` 等于旧 `3x`（实际倍率提高到 3/6/9）。

## What Changes

- 呼号：`stage.callsign` 中文 `财神-01` → `财神爷`、英文 `God of Wealth-01` → `God of Wealth`；更新测试与文档
- 默认 `global` 航线重排：17 个中国城市在 `routeCities` 中组成**连续段**（`TPE → HKG → SZX → CAN → XMN → HGH → SHA → NKG → SYX → KMG → LXA → URC → LHW → XIY → HET → PEK → HRB`），昆明前后均为国内城市，不再直接连曼谷；进入由 `SYD → TPE`、离开由 `HRB → SEL`；总数仍 40、原九站相对顺序仍递增
- 飞行器缩放：`pose()` 改用 `flightScale(mode, r, w)` 纯函数，追焦乘子 1.76 → 1.45、普通 1 → 0.9、范围 0.61–1.36 → 0.58–1.05（1440 宽度下普通约 0.95、追焦约 1.52，较原先小约 26% / 36%）
- 遥测栏适配：压缩雷达屏高度、各区块 padding/间距与字号；`.telemetry` 增加 `min-height: 0` 与 `overflow-y: auto` 兜底；1440×900 / 1440×820 / 390 无裁切；e2e 增加桌面端侧栏底部不出视口断言
- 速度档：按钮显示 `1x / 2x / 3x`，对应实际倍率 `3 / 6 / 9`；默认 `1x`（倍率 3）；`+/-` 快捷键与 `aria-pressed` 同步；e2e 改为校验 `1x/2x/3x` 并在 `3x`（倍率 9）下验证自动追焦
- 修订既有主规格中与新行为冲突的呼号、速度档、航线与验收描述

## Capabilities

### New Capabilities

- `command-refinements`: 呼号「财神爷」、国内城市连续航段、飞行器比例、遥测栏完整展示与速度档位 `1x/2x/3x`（倍率 3/6/9）

### Modified Capabilities

- `chuxi-mission-theme`: 修订「飞行者文案称为财神」呼号
- `localized-mission-ui`: 修订「仪表原文保持不翻译」呼号
- `mission-visualization`: 修订「视觉收尾保持既有指挥能力」速度档与「小屏 Canvas 标签不出界」呼号示例
- `mission-economy`: 修订「顶栏键盘快捷键与无障碍保持」速度档位场景
- `browser-acceptance`: 修订「自动化验收覆盖关键交互」速度档与侧栏完整可见断言
- `route-command`: 修订「默认全球航线加密中国城市并保持邻接顺序」与「保持既有任务与验收能力」

## Impact

- 修改：`src/content.ts`、`src/i18n/zh.ts`、`src/data/worldCities.ts`、`src/globe/flightBuilder.ts`、`src/style.css`、`src/components/CommandHeader.tsx`、`src/App.tsx`、`tests/e2e/acceptance.mjs`
- 测试：新增 `src/globe/flightScale.test.ts`、`src/data/worldCities.china.test.ts` 加连续段断言；更新 `flightBadge.test.ts`、`internalNames.test.ts`、`i18n/messages.test.ts`、`CommandHeader.test.tsx`、`CommandHeader.shortcuts.test.tsx`
- 文档：`ARCHITECTURE.md`、`DESIGN.md`、`README.md`、`HANDOFF.md`
- OpenSpec：新增 `openspec/changes/callsign-route-speed-polish/`，归档后生成 `openspec/specs/command-refinements/spec.md` 并更新 6 份主规格
