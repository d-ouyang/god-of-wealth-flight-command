# Tasks

## 1. 规格与文档

- [x] 1.1 完成 `proposal.md`、`design.md`、`specs/**` 与 `tasks.md`，`openspec validate callsign-route-speed-polish --strict` 通过

## 2. 呼号改为财神爷（TDD）

- [x] 2.1 更新 `flightBadge.test.ts`、`internalNames.test.ts`、`i18n/messages.test.ts` 期望为「财神爷」/ `God of Wealth`；运行确认失败
- [x] 2.2 修改 `src/content.ts` 与 `src/i18n/zh.ts` 的 `stage.callsign`，跑绿 2.1

## 3. 国内城市连续成段（TDD）

- [x] 3.1 在 `worldCities.china.test.ts` 新增连续段断言（17 个中国城市索引连续、`KMG` 前后为 `SYX`/`LXA`、区间内无非中国城市、九站顺序仍递增）；运行确认失败
- [x] 3.2 重排 `src/data/worldCities.ts` 的 `routeCities` 为 `… SYD, TPE, HKG, SZX, CAN, XMN, HGH, SHA, NKG, SYX, KMG, LXA, URC, LHW, XIY, HET, PEK, HRB, SEL, TYO …`（40 站不变），跑绿 3.1
- [x] 3.3 运行 `worldCities.china.test.ts`、`routeMode.test.ts`、`flightArcs.defaultRoute.test.ts`、`telemetry.test.ts`，必要时同步 MNL 最短绕路断言

## 4. 飞行器比例缩小（TDD）

- [x] 4.1 新增 `src/globe/flightScale.test.ts`：1440 宽普通 ≈0.945 / 追焦 ≈1.5225 且 ≤1.6，390 宽普通 ≈0.522 / 追焦 ≈0.84 且 >0.45，bound 单调；运行确认失败
- [x] 4.2 在 `src/globe/flightBuilder.ts` 新增 `flightScale()` 并让 `pose()` 使用（0.9 / 1.45，clamp 0.58–1.05），跑绿 4.1

## 5. 遥测栏完整展示

- [x] 5.1 调整 `src/style.css`：`.telemetry` gap/padding 与 `min-height: 0; overflow-y: auto; scrollbar-width: none`；`.radar-screen` 高度；`.gifts` / `.gifts strong` / `.gifts.collected` / `.readouts` / `.reserve` / `.reserve-meter` / `.next-card, .priority-card` 的 padding 与字号；`max-height: 866px` 媒体查询下雷达高度
- [x] 5.2 浏览器实测 1440×900 与 1440×820：`.panel.manifest` bottom ≤ 视口高度、`.telemetry` 不裁切，390×844 无横向溢出

## 6. 速度档位 1x/2x/3x（TDD）

- [x] 6.1 更新 `CommandHeader.test.tsx`（`speed={3}`）与 `CommandHeader.shortcuts.test.tsx`（期望值 `3/6/9` 与不越界）；运行确认失败
- [x] 6.2 修改 `src/components/CommandHeader.tsx`（`speedTiers = [3, 6, 9]`、按钮文字按索引显示 `1x/2x/3x`）与 `src/App.tsx`（默认 `speed = 3`），跑绿 6.1
- [x] 6.3 更新 `tests/e2e/acceptance.mjs`：速度按钮校验为 `1x/2x/3x`；自动追焦步骤用 `3x`（倍率 9）并恢复 `1x`；桌面视口断言遥测栏底部不出视口

## 7. 全量验证与归档

- [x] 7.1 运行 `npm test`、`npm run build`、`npm run test:e2e`、`openspec validate --all --strict` 全绿
- [x] 7.2 浏览器核对：默认呼号「财神爷」（截图核对舞台徽标）、国内段连续连续、飞行器大小、1440×900 / 820 / 390 侧栏完整、速度按钮 `1x/2x/3x` 与倍率生效、无脚本错误
- [x] 7.3 更新 `ARCHITECTURE.md`、`DESIGN.md`、`README.md`、`HANDOFF.md`；逐项勾选本清单
- [x] 7.4 归档 `callsign-route-speed-polish`、按提示维护主规格残留并提交与更新基线
