# Proposal

## Why

当前遥测栏的「已派送元宝」按 `frame.elapsed` 的线性公式与正弦抖动增长，「金元宝储备」按时间取模循环下降，两者都与财神实际飞抵哪座城市无关。用户因此感觉这两个数字像写死的一样，派送记录也无从查证。本轮让遥测计数真正由航程中的飞抵事件驱动，并留下可核对的最近派送记录。

## What Changes

- 新增 `live-telemetry` 能力，规定「已派送元宝」「金元宝储备」和最近派送记录 MUST 由真实飞抵事件驱动
- 新增纯函数模块 `src/store/missionStats.ts`，提供初始统计、按城市计算派送增量、应用飞抵、读取最近记录等能力
- 扩展 `instruments(frame, stats?)`：提供 `stats` 时展示真实派送计数与储备，省略时沿用原公式，保证现有调用向后兼容
- 在 `TelemetrySidebar` 内通过 `frame.nextIndex` 变化识别飞抵，以 `frame.from` 作为刚送达城市，更新统计与短暂 `+XX,XXX` 脉冲提示
- 在遥测栏显示最近 3 条派送记录（城市名 + 元宝增量），使用已预置的 `h.recentDeliveries` 文案键
- 不修改 `App.tsx`、`RadarGlobeEngine`、`src/style.css`、文案文件或 `tests/e2e/acceptance.mjs`

## Capabilities

### New Capabilities

- `live-telemetry`: 规定由真实飞抵事件驱动的元宝派送计数、储备扣减、优先停靠加成、最近派送记录与增量脉冲提示

### Modified Capabilities

无。本轮新增能力规格，不修改现有语言、主题、可视化或导出能力的要求。

## Impact

- 新增：`src/store/missionStats.ts`、`src/store/missionStats.test.ts`、`src/store/telemetry.test.ts`
- 修改：`src/store/telemetry.ts`、`src/components/TelemetrySidebar.tsx`
- OpenSpec：新增 `openspec/changes/live-mission-telemetry/`，归档后生成 `openspec/specs/live-telemetry/spec.md`
