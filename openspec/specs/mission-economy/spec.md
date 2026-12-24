# mission-economy Specification

## Purpose

规定财神除夕指挥中心在多个并行变更之前必须建立的共享基础层：一处集中管理且可持久化的元宝统计状态、一次加齐并冻结的中英文案键、由飞行引擎给出的显式到达序号、投放与收取的城市行为类型，以及互不重叠的文件白名单约束。目的是让后续四个方向可以完全并行实施而不产生交叉写入，同时消除会话内统计刷新丢失与按航段序号推断飞抵造成的误计。

## Requirements

### Requirement: 共享统计状态由模块级 store 管理并持久化

系统 MUST 提供 `src/store/missionStatsStore.ts` 模块级 store，导出 `getMissionStats()`、`subscribeMissionStats()` 与命令入口 `noteArrival()`、`resupply()`、`manualDeliver()`、`collect()`。统计 MUST 从 `initialStats()` 的基准值出发，MUST 写入独立的 `localStorage` 键并在重新加载后恢复；存储不可用或数据损坏时 MUST 静默回落到会话内状态，且 MUST NOT 影响 `#gift=` 分享链接与既有语言偏好键。

`src/store/missionStats.ts` MUST 保留既有导出与语义，并新增补充储备、手动投放、收取、产量折扣系数与序列化 / 反序列化纯函数。序列化 MUST 只保存数值与记录摘要，MUST NOT 直接写入城市对象。

#### Scenario: 刷新后恢复统计
- **WHEN** 访客补充过元宝储备或累计过派送后刷新页面
- **THEN** 已发放计数、储备与最近记录从持久化数据恢复，不回到初始基准值

#### Scenario: 存储不可用时降级
- **WHEN** 浏览器禁用或写满 `localStorage`
- **THEN** 指挥中心仍正常运行，统计退化为会话内状态且不抛出异常

#### Scenario: 不影响分享链接
- **WHEN** 访客使用 `#gift=` 分享链接打开页面
- **THEN** 统计持久化读写不改变链接编码内容，优先任务仍按链接还原

### Requirement: 中英文案键一次性加齐并冻结

`src/content.ts` 与 `src/i18n/zh.ts` MUST 在本轮一次性加齐后续方向所需的全部文案键，覆盖补充储备、手动投放、收取标记与提示、海报与导出、录制选项以及第四个航线模式名；并 MUST 预置航线加密方向所需的中国城市文案（`cityContent`、`zhCityNames`、`chineseCityCodes`）。同一键 MUST 在中英两侧一一对应且形状一致，地区与国家归属表述 MUST 中英一致。基座归档后这些文案文件 MUST 冻结，并行变更 MUST NOT 再写入；确需新增键时 MUST 由协调者统一追加。

#### Scenario: 中英两侧键形状一致
- **WHEN** 分别读取 `getMessages('en')` 与 `getMessages('zh')`
- **THEN** 本轮新增的每个文案键在两侧都存在且类型一致

#### Scenario: 界面语言切换
- **WHEN** 访客在中文与英文之间切换界面
- **THEN** 新增文案按当前语言显示，不出现缺失键或英文原文泄漏到中文界面

### Requirement: 飞抵由显式到达序号驱动

`Flight` MUST 维护 `arrivalSeq`，且 MUST 仅在 `step()` 真正跨过弧段终点时递增；`FlightFrame` MUST 暴露 `arrivalSeq`。`RadarEvents.arrived` MUST 接收包含 `city`、`seq` 与 `kind` 的到达事件，`RadarGlobeEngine` MUST 在飞抵时发出该事件并把 `drop` 扩展为带 `kind` 的记录。共享 store 的 `noteArrival()` MUST 用 `arrivalSeq` 去重，同一序号 MUST NOT 被重复计入统计。

遥测栏 MUST NOT 再用 `frame.nextIndex` 变化推断飞抵，改为订阅共享 store。

#### Scenario: 切换航线模式不产生误计
- **WHEN** 访客切换航线模式或「设为下一站」导致航段索引变化
- **THEN** 已发放计数与储备保持不变，`arrivalSeq` 不递增

#### Scenario: 真飞抵只计一次
- **WHEN** 财神跨过弧段终点飞抵一座城市
- **THEN** `arrivalSeq` 递增一次，统计恰好累加一次该城市的增量

#### Scenario: 重复事件被去重
- **WHEN** 同一 `seq` 的到达事件被重复送入 store
- **THEN** 第二次及后续事件不再改变统计或最近记录

### Requirement: 城市行为类型化支持投放与收取

系统 MUST 提供 `src/globe/cityBehavior.ts`，导出 `cityBehavior(city)` 返回 `'deliver'` 或 `'collect'`，收取白名单 MUST 至少包含东京 `TYO`。`DeliveryRecord` MUST 带 `kind` 字段；`RadarGlobeEngine` MUST 按 `kind` 分支调用 `drawDrop` 或 `drawCollect`，共享 store MUST 按行为分派派送或收取逻辑。`src/globe/beacons.ts` MUST 导出与 `drawDrop` 同签名的 `drawCollect`，使引擎分支可编译运行。

#### Scenario: 飞抵普通城市
- **WHEN** 财神飞抵行为为 `deliver` 的城市
- **THEN** 引擎走投放涟漪分支，统计按派送增量累加并扣减储备，记录 `kind` 为 `deliver`

#### Scenario: 飞抵收取城市
- **WHEN** 财神飞抵行为为 `collect` 的东京
- **THEN** 引擎走 `drawCollect` 分支，统计不按派送增量累加已发放计数，记录 `kind` 为 `collect`

### Requirement: 并行变更使用互不相交的文件白名单

基座归档后的共享文件 MUST 冻结，完整清单见本变更 `design.md` 的冲突矩阵。四个后续变更 MUST 各自只在互不相交的白名单内改动，且 MUST NOT 执行 `openspec archive`、`git commit` 或写入 `openspec/specs/**`；归档 MUST 由协调者串行执行。

#### Scenario: 四个方向并行改动
- **WHEN** 四个子变更同时实施各自的业务功能
- **THEN** 任意两个变更的改动文件集合交集为空，冻结文件保持不变，无写入冲突

#### Scenario: 归档集中执行
- **WHEN** 四个子变更全部完成并通过各自校验
- **THEN** 由协调者依次执行归档并同步主规格，子变更不产生主规格写入

### Requirement: 向后兼容与既有约束保持

基座 MUST 保持 `instruments(frame, stats?)` 的可选第二参数语义、`Flight.frame()` 既有字段、`RadarScene` 渲染缓存行为、中英双语、仪表原文 `Mach` / `ETA` / `LIVE` / `ft` / `NM`、储备计量器 `aria-valuenow` 与 `prefers-reduced-motion` 静止帧约束。既有测试 MUST 全部通过，MUST NOT 引入新的运行时依赖或后端服务。

#### Scenario: 既有调用方不受影响
- **WHEN** 现有代码只传入 `frame` 调用 `instruments(frame)` 或读取 `Flight.frame()`
- **THEN** 返回值与改动前一致，不抛出类型错误

#### Scenario: 减少动效设置
- **WHEN** 系统启用 `prefers-reduced-motion: reduce`
- **THEN** 基座引入的订阅与事件处理不产生新的持续动画，静止帧行为保持
