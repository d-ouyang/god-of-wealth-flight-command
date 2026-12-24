# Design

## Context

见 `proposal.md` 的 Why。关键现状（已核对源码与实测）：

- `stage.callsign` 在 `src/content.ts`（`God of Wealth-01`）与 `src/i18n/zh.ts`（`财神-01`）；`flightBadgeLabel()` 直接读取它；`flightBadge.test.ts`、`internalNames.test.ts`、`i18n/messages.test.ts` 断言旧值。
- `routeCities`（40 城）当前尾部顺序：`… DEL, BKK, SIN, SYD, TPE, HKG, CAN, SZX, HGH, SHA, NKG, XIY, PEK, SEL, TYO …`，另有 `KMG` 在 `DEL` 与 `BKK` 之间；中国城市被 `BKK / SIN / SYD` 分开，`KMG` 只与 `DEL`、`BKK` 相邻。
- `pose()` 缩放：`(mode === 1 ? 1.76 : 1) * Math.max(0.61, Math.min(1.36, r / 300, w / 435))`；1440 宽度普通约 1.28、追焦约 2.25–2.39。
- 遥测栏 CSS：`.radar-screen` 高 `clamp(145px, 22.4vh, 235px)`（900 高时 201.6px）；`.gifts` padding `20px 0 18px`；`.gifts.collected` 追加后再占 18px；`.readouts` padding `18px 0`；`.next-card` / `.priority-card` padding `17px`；1440×900 下 `.telemetry` 实测高 902px（top 50 → bottom 952）；`max-height: 100%` 但无 `overflow`，内容溢出裁切。
- 速度：`CommandHeader.tsx` 的 `speedTiers = [1, 3, 6]`，按钮文字为 `{s}x`；`App.tsx` 初始 `speed = 1` 并直接赋给 `engine.speed`（乘 dt）。

## Goals / Non-Goals

**Goals:**

- 呼号改为「财神爷」/ `God of Wealth`（无编号）
- 17 个中国城市在 `global` 航线中连续成段，昆明不再孤立连到曼谷
- 飞行器相对航段显著缩小，且保留朝向翻转与绘制盒
- 遥测栏在主流桌面高度与 390 窄屏完整展示、无裁切，极端矮屏可滚动兜底
- 速度按钮变为 `1x / 2x / 3x`，实际倍率为 `3 / 6 / 9`，新 `1x` 等于旧 `3x`

**Non-Goals:**

- 不改城市集合与总数（仍 40 / 20 / 20 / 12）、不新增文案、不引入新依赖
- 不修改 `china-focus`、`express` 路线，不改 `arrived` / `autoFocus` 状态机逻辑
- 不做经济数值再平衡；不改画布标签、证书、海报、影片布局

## Decisions

### 1. 呼号

`content.ts` `stage.callsign` → `'God of Wealth'`；`zh.ts` → `'财神爷'`。`hud.identifier`（雷达屏「财神 / GOD OF WEALTH」）保持不变。同步更新 3 个测试与文档；`canvasTextFit.test.ts` 中的呼号字符串只是排版样例，可保留旧文本（不属于产品文案）。

### 2. 国内连续航段

`routeCities` 新顺序（40 城）：

`NYC, LON, REK, OSL, PAR, IST, CAI, CPT, DXB, BOM, DEL, BKK, SIN, SYD, TPE, HKG, SZX, CAN, XMN, HGH, SHA, NKG, SYX, KMG, LXA, URC, LHW, XIY, HET, PEK, HRB, SEL, TYO, ANC, YVR, LAX, MEX, BUE, SAO, CHI`

- 中国连续段 index 14–30（`TPE → … → HRB`，17 城），前后无外国城市；`KMG` 前后是 `SYX` 与 `LXA`
- 进入 `SYD → TPE`、离开 `HRB → SEL`；`BKK(11) < SIN(12) < SYD(13) < TPE(14) < HKG(15) < SHA(20) < PEK(29) < SEL(31) < TYO(32)` 仍严格递增，既有 9 站相对顺序约束继续满足
- 总数不变；`pickRoute` 与 `Flight` 初始仍从 `HGH → SHA` 飞入（首达上海，自动追焦 e2e 不变）
- 允许国内段内部路线交叉，不做几何避让

### 3. 飞行器比例

`flightBuilder.ts` 导出：

```ts
export function flightScale(mode: number, r: number, w: number): number {
  return (mode === 1 ? 1.45 : 0.9) * Math.max(0.58, Math.min(1.05, r / 300, w / 435))
}
```

`pose()` 使用 `scale: flightScale(mode, r, w)`。1440×900 普通：0.9×1.05≈0.95（旧 1.28）；追焦 1.45×1.05≈1.52（旧 2.39，且高于原先 1.76 的纯追焦）；390×844 普通 0.9×0.58≈0.52、追焦 1.45×0.58≈0.84。绘制盒 56×58、翻转与 `drawModel` 不变。

### 4. 遥测栏适配（不裁切）

- 基础：`.telemetry { gap: 10px; padding: 12px 0 8px; min-height: 0; overflow-y: auto; scrollbar-width: none; }`，`.telemetry::-webkit-scrollbar { display: none; }` 作为兜底
- `.radar-screen` 高度 `clamp(145px, 22.4vh, 235px)` → `clamp(126px, 16.5vh, 205px)`（900 高时 148.5px）
- `.gifts` padding `20px 0 18px` → `10px 0 6px`；`.gifts strong` 28px → 26px、`margin-top` 8 → 4；`.gifts.collected` `padding: 0 0 18px` → `0 0 8px`、strong 22px → 19px
- `.readouts` padding `18px 0` → `12px 0`，strong `margin-top` 8 → 5；`.reserve` padding-top 18 → 12；`.reserve-meter` margin-top 11 → 8
- `.next-card, .priority-card` padding `17px` → `12px`；`.next-card` gap 10 → 6
- `@media (max-height: 866px) and (min-width: 801px)` 下 `.radar-screen` 改为 `clamp(112px, calc(100vh - 660px), 180px)`
- 预期 900 高时总高约 760px（视口可用 850），820 高时约 700px（可用 770）；依据是实测差值 + 各项和，实施后以浏览器 bounding box 复核
- e2e 在桌面视口断言 `.panel.manifest` 的 `bottom ≤ viewport.height`

### 5. 速度档位

`CommandHeader.tsx`：`speedTiers = [3, 6, 9]`；按钮 `speedTiers.map((s, i) => … {i + 1}x)`；`aria-pressed={s === speed}`；`+/-` 快捷键用 `speedTiers.indexOf(speed)`（沿用现有逻辑）。`App.tsx` 初始 `useState(3)`。显示 `1x/2x/3x` 对应引擎倍率 `3/6/9`：新 `1x` = 旧 `3x`，新 `3x` = 旧 `6x × 1.5`（倍率 9）。

`tests/e2e/acceptance.mjs`：可见按钮校验改为 `['1x', '2x', '3x']`；自动追焦步骤点 `'3x'`（倍率 9，更快到上海）并在结束时回 `'1x'`。`CommandHeader.test.tsx` 的 `speed` 传 3；`shortcuts.test.tsx` 期望值改为 `3 → 6 → 9`（边界不越界）。

## Risks / Trade-offs

- [默认速度变为旧 3x] 航程更快，默认首达上海由约 23s 缩短到约 8s；e2e 的 `default`/`manifest` 步骤在此之前完成，且 `auto-focus` 步骤在手动切机位前主动触发，已核对顺序
- [连续段重排可能触发其它顺序断言] 已核对 `BKK→SIN→SYD→TPE→HKG→SHA→PEK→SEL→TYO` 递增仍成立；`routeMode.test.ts` 的 MNL 最短绕路邻居断言以实施后测试结果为准，若失效需按新顺序更新该断言
- [飞行器缩小后 390px 下更小] 0.52 倍对比原 0.61 倍，但仍可辨识；若过小可把普通乘子调到 1.0（文档记录当前 0.9）
- [用户期望的「闭环」] 本次实现为国内城市连续完整一段（台北→哈尔滨），入口悉尼→台北、出口哈尔滨→首尔；如需字面上的「重复枢纽成闭合环」（如上海两次）需另开变更（会重复城市 code）
- [遥测栏压缩后视觉更紧] 以实测底部不出视口为准，若仍溢出由 `overflow-y: auto` 兜底且不裁切
- [速度标签与引擎值分离] 按钮 `3x` 实际为 9 倍，需在文档中写明，避免误解
