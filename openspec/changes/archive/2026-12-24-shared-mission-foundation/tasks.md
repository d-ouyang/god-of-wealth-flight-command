# Tasks

## 1. 编排与规格

- [x] 1.1 完成 `proposal.md`、`design.md`、`specs/mission-economy/spec.md` 与 `tasks.md`，中文正文保留英文结构标题与 MUST/SHALL，新能力规格含 50 字以上 `## Purpose` 和带 WHEN/THEN 的 `#### Scenario:`
- [x] 1.2 运行 `openspec validate shared-mission-foundation --strict`，确认规格增量结构合法

## 2. 共享文案键一次加齐

- [x] 2.1 在 `src/content.ts` 与 `src/i18n/zh.ts` 一次性加齐四个方向所需文案键（补充储备、手动投放、收取标记、海报与导出、录制选项、第四个航线模式名），保证中英一一对应且形状一致
- [x] 2.2 把 `src/globe/routeMode.ts` 的 `routeModes` 改为由 `routeCitiesByMode` 键派生，使后续方向只加数据即自动生效

## 3. 共享统计纯函数与 store（TDD）

- [x] 3.1 先补齐 `src/store/missionStats.test.ts` 的新用例：`DeliveryRecord.kind`、`applyResupply`、`applyManualDelivery`、`applyCollection`、`yieldMultiplier`、序列化 / 反序列化；运行测试确认失败原因是导出不存在
- [x] 3.2 扩展 `src/store/missionStats.ts`，保留既有导出与语义，实现新增纯函数，跑绿 3.1
- [x] 3.3 新增 `src/globe/cityBehavior.ts` 与 `src/globe/cityBehavior.test.ts`，锁定东京为 `collect`、其余为 `deliver`
- [x] 3.4 先新增 `src/store/missionStatsStore.test.ts`，覆盖订阅、命令、`arrivalSeq` 去重、行为分派、持久化恢复与存储不可用降级；运行测试确认失败
- [x] 3.5 新增 `src/store/missionStatsStore.ts` 最小实现，跑绿 3.4

## 4. 显式到达序号与引擎事件类型化（TDD）

- [x] 4.1 先补 `src/globe/flightArcs.test.ts` 断言 `arrivalSeq` 仅在真跨弧段时递增、切航线或重排不递增；运行测试确认失败
- [x] 4.2 修改 `src/globe/flightArcs.ts`，为 `Flight` 与 `FlightFrame` 增加 `arrivalSeq`，跑绿 4.1
- [x] 4.3 修改 `src/globe/radarGlobeEngine.ts`：`RadarEvents.arrived` 改收 `ArrivalEvent`，`drop` 带 `kind`，按 `kind` 分支调用 `drawDrop` / `drawCollect`
- [x] 4.4 在 `src/globe/beacons.ts` 新增 `drawCollect` 默认实现并补最小测试，保证引擎分支可编译
- [x] 4.5 修改 `src/App.tsx`，把 `arrived` 事件接入 `missionStatsStore.noteArrival()` 并保留 `audio.bells()`；同步更新 `src/components/GlobeCanvas.tsx` 的转发签名

## 5. 遥测栏改订阅共享 store

- [x] 5.1 修改 `src/components/TelemetrySidebar.tsx`，去掉本地 `useState(initialStats)` 与 `frame.nextIndex` 推断，改为 `subscribeMissionStats`，保留 `instruments(frame, stats)`、最近记录、脉冲、双语与无障碍属性
- [x] 5.2 更新 `src/store/telemetry.test.ts` 的 `TelemetrySidebar` 集成测试，改用显式到达序号驱动，确认既有仪表与展示行为不回归

## 6. 全量验证与归档准备

- [x] 6.1 运行 `npm test`，确认全部测试通过且无回归
- [x] 6.2 运行 `npm run build`，确认 TypeScript 与 Vite 构建通过
- [x] 6.3 运行 `npm run test:e2e`，确认 5 个视口 / 减少动效场景通过
- [x] 6.4 运行 `openspec validate --all --strict`，确认全库规格合法
- [x] 6.5 浏览器核对：默认中文 / 欧阳 / 上海、四机位、中英切换、雷达控件、航线模式、证书与影片预览、窄屏无横向溢出、控制台无报错
- [x] 6.6 逐项勾选本任务清单，确认冻结文件集合与 `design.md` 白名单一致
