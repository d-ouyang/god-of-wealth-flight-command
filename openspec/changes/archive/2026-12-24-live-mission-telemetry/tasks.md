# Tasks

## 1. 编排与规格

- [x] 1.1 完成 `proposal.md`、`design.md`、`specs/live-telemetry/spec.md` 与 `tasks.md`，中文正文保留英文结构标题与 MUST/SHALL，新能力规格含 50 字以上 `## Purpose` 和带 WHEN/THEN 的 `#### Scenario:`
- [x] 1.2 运行 `openspec validate live-mission-telemetry --strict`，确认规格增量结构合法

## 2. 纯函数统计与读数兼容（TDD）

- [x] 2.1 先新增 `src/store/missionStats.test.ts`，覆盖 `initialStats()`、`arrivalYield()`、`applyArrival()`、`recentDeliveries()` 的确定性增量、优先加成、储备扣减与三条上限；运行测试确认失败原因是模块不存在
- [x] 2.2 新增 `src/store/missionStats.ts` 最小实现，使 2.1 全部通过
- [x] 2.3 先新增 `src/store/telemetry.test.ts`，覆盖 `instruments(frame)` 的向后兼容公式与 `instruments(frame, stats)` 使用真实 `stats.gifts`/`stats.reserve` 且其余字段不变；运行测试确认失败原因是 `stats` 参数未生效
- [x] 2.4 修改 `src/store/telemetry.ts`，为 `instruments` 增加可选第二参数 `stats`，跑绿 2.3

## 3. 遥测栏飞抵检测与展示（TDD）

- [x] 3.1 在 `src/store/telemetry.test.ts` 先补 `TelemetrySidebar` 集成测试：用真实 `Flight` 推进飞抵，断言 `frame.nextIndex` 变化后派送计数、储备、`aria-valuenow`、`+XX,XXX` 脉冲、最近 3 条记录、中文/英文标题与定时消失；运行测试确认失败
- [x] 3.2 修改 `src/components/TelemetrySidebar.tsx`，用 `frame.nextIndex` 变化检测飞抵并调用 `applyArrival`，展示 `instruments(frame, stats)` 读数、最近 3 条派送记录与短暂脉冲；只复用现有 class 和有限内联样式，不改 `src/style.css`
- [x] 3.3 跑绿 3.1 并确认 `TelemetrySidebar.footer.test.tsx` 等既有测试与仪表原文、无障碍属性保持通过

## 4. 全量验证

- [x] 4.1 运行 `npm test`，确认全部测试通过且无回归
- [x] 4.2 运行 `npm run build`，确认 TypeScript 与 Vite 构建通过
- [x] 4.3 再次运行 `openspec validate live-mission-telemetry --strict`，核对白名单内改动并逐项勾选本任务清单
