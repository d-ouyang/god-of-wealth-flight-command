# Tasks

## 1. OpenSpec 变更文档

- [x] 1.1 编写 `openspec/changes/aurora-live-motion/proposal.md`，说明极光冠冻结根因、量化时间缓存键方案、影响范围与 `mission-visualization` 增量定位
- [x] 1.2 编写 `openspec/changes/aurora-live-motion/design.md`，锁定 `renderKey()` 签名、12fps 量化节奏、`time = 0` 静止帧、Canvas2D 降级与 `pixelRatio` 上限不变
- [x] 1.3 编写 `openspec/changes/aurora-live-motion/specs/mission-visualization/spec.md`，以 `## ADDED Requirements` 描述静止镜头极光流动、量化频率、减少动效与降级约束，每个场景含 WHEN / THEN

## 2. 先失败测试再最小实现

- [x] 2.1 新增 `src/globe/renderCache.test.ts`，断言时间推进时键变化、同一量化步长内键稳定、`time = 0` 时键恒定、视角 / 半径 / 移动状态变化时键变化；确认在 `renderCache.ts` 实现前失败且原因为模块缺失
- [x] 2.2 新建 `src/globe/renderCache.ts`，导出纯函数 `renderKey(view, r, moving, time)`，以 `Math.floor(time * 12)` 将量化时间纳入原有缓存键，并让 2.1 全部用例转绿
- [x] 2.3 修改 `src/globe/scene.ts`，在 `RadarScene.render()` 中用 `renderKey()` 替换内联 key；WebGL 分支传入 `time`，Canvas2D 降级分支以 `time = 0` 保持原有重绘节奏，`pixelRatio` 上限不变

## 3. 验证与交付

- [x] 3.1 运行 `npm test`，确认原有 21 个文件 / 60 项用例全部通过且新增测试通过
- [x] 3.2 运行 `npm run build` 与 `openspec validate aurora-live-motion --strict`，确认三项验证全部通过
- [x] 3.3 逐项勾选本清单，核对改动仅落在白名单文件内，未改动 `openspec/specs/` 与其他变更目录
