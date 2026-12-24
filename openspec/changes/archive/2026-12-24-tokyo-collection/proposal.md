# Proposal

## Why

共享基座 `shared-mission-foundation` 已经把东京 `TYO` 判定为 `collect`，让 `RadarGlobeEngine` 在飞抵时按 `kind` 分派 `drawCollect` / `drawDrop`，并让统计与遥测栏区分「收取」与「投放」；文案键也已一次性加齐并冻结。但 `src/globe/beacons.ts` 中的 `drawCollect` 只是为避免编译失败而提供的占位实现：它的涟漪与 `drawDrop` 一样向外扩散，视觉上完全看不出「元宝被收回、储备回升」的含义，观众会把东京飞抵误读成又一次投放。

本变更只负责把这份占位实现改造成真正的收拢动画，并把语义约束写入新能力规格。引擎、文案、统计、组件都在冻结清单中，本变更不碰。

## What Changes

- 新增 `collection-visual` 能力，规定收取涟漪的方向、配色、分层、绘制边界、状态隔离，以及东京飞抵分支与减少动效静止帧约束
- 改造 `src/globe/beacons.ts` 的 `drawCollect`：3 层错开的涟漪半径随时间由大变小、向城市点收拢，暖金 / 暗红系配色，并加入随涟漪向心移动的小星点 / 元宝标记
- 复用文件内已有的 `round()`、`star()`、`TAU` 与 `Point` 类型；`drawDrop` 原样保留，其它导出签名不变，不引入新依赖
- 新增 `src/globe/beacons.collect.test.ts`，用记录调用的 fake `CanvasRenderingContext2D` 断言半径递减、分层错开、配色、越界与 `z < 0` 跳过、`save/restore` 成对，并锁定 `drawDrop` 的既有扩散行为
- 不修改冻结文件、既有测试、`openspec/specs/**`、`tests/e2e/**`、`package.json` 与项目文档；不执行 `openspec archive` 或任何 git 操作

## Capabilities

### New Capabilities

- `collection-visual`: 规定东京「收取」飞抵在 HUD 画布上的收拢涟漪视觉、绘制状态隔离与减少动效约束

### Modified Capabilities

无。基座产出的 `mission-economy` 只要求 `drawCollect` 与 `drawDrop` 同签名可编译，本变更不改写其规格文本，只在该接口内完成视觉实现。

## Impact

- 修改：`src/globe/beacons.ts`（仅 `drawCollect` 函数体）
- 新增：`src/globe/beacons.collect.test.ts`
- 新增：`openspec/changes/tokyo-collection/` 下的 proposal / design / `specs/collection-visual/spec.md` / tasks
- 运行时：无新增依赖、无新增持续动画；`drawCollect` 仍由引擎以 `clock` 派生的 `age` 每帧调用，减少动效时引擎已用 `clock = 0` 处理静止帧
