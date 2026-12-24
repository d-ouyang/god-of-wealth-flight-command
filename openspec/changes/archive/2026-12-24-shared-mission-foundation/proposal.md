# Proposal

## Why

上一轮四个并行变更能成功，靠的是「每个子 Agent 只在互不相交的文件白名单内改动」。但下一轮四个方向（元宝储备交互、东京收取语义、中国航线加密、分享海报与影片）会同时争抢 `src/content.ts`、`src/i18n/zh.ts`、`src/store/missionStats.ts`、`src/components/TelemetrySidebar.tsx`、`src/App.tsx` 以及飞行引擎与航线编排层，直接并行会产生至少 6 处交叉写入，代码极易混乱。

本轮先做一次「共享基座」正式变更：把四个方向共同依赖的文案键、共享状态层、显式到达序号、城市行为类型和引擎事件签名一次性固化并冻结，使后续四个变更可以用互不相交的白名单完全并行。同时解决用户指出的两个隐患：统计是会话内状态刷新即重置，以及用 `frame.nextIndex` 变化推断飞抵会在切航线或设为下一站时误计。

## What Changes

- 新增 `mission-economy` 能力，规定共享状态层、共享文案键、显式到达序号、城市行为类型与文件白名单冻结约束
- 在 `src/content.ts`、`src/i18n/zh.ts` 一次性加齐四个方向所需的全部文案键，之后冻结，禁止并行阶段再改
- 扩展 `src/store/missionStats.ts`：`DeliveryRecord.kind`、统计字段、补充储备 / 手动投放 / 收取 / 产量系数 / 序列化纯函数，之后冻结
- 新增 `src/store/missionStatsStore.ts`：模块级 store、`localStorage` 持久化、订阅与命令入口，之后冻结
- 新增 `src/globe/cityBehavior.ts`：`cityBehavior(city)` 判定 `deliver` / `collect`，之后冻结
- `src/globe/flightArcs.ts` 提供显式 `arrivalSeq`；`src/globe/radarGlobeEngine.ts` 把 `arrived` 事件改为携带到达事件、`drop` 类型化并按行为分支渲染，之后冻结
- `src/globe/beacons.ts` 提供 `drawCollect` 默认实现；`src/App.tsx` 把到达事件接入共享 store；`src/components/TelemetrySidebar.tsx` 改为从共享 store 读取统计
- 不修改四个方向各自独占的文件，不改 `tests/e2e/acceptance.mjs`、`package.json` 与项目文档

## Capabilities

### New Capabilities

- `mission-economy`: 规定共享状态层与持久化、共享文案键冻结、显式到达序号、城市行为类型化、并行白名单隔离等基础约束

### Modified Capabilities

无。本轮只新增基础能力规格，不修改既有 `live-telemetry`、`route-command`、`localized-export` 等能力的要求文本；实现层为共享层提供向后兼容接口。

## Impact

- 新增：`src/store/missionStatsStore.ts`、`src/globe/cityBehavior.ts` 及对应测试
- 修改：`src/content.ts`、`src/i18n/zh.ts`、`src/store/missionStats.ts`、`src/globe/flightArcs.ts`、`src/globe/radarGlobeEngine.ts`、`src/globe/beacons.ts`、`src/App.tsx`、`src/components/TelemetrySidebar.tsx`
- OpenSpec：新增 `openspec/changes/shared-mission-foundation/`，归档后生成 `openspec/specs/mission-economy/spec.md`
