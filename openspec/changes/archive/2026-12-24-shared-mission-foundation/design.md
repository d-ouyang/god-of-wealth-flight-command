# Design

## Context

见 `proposal.md` 的 Why。当前项目是 Vite + React + TypeScript + Three.js 纯前端 SPA，无后端；模块级 store 已有先例（`src/globe/routeMode.ts` 用 `state` + `Set<listener>` + `subscribeRouteMode`）。`RadarGlobeEngine` 在 `loop()` 中调用 `Flight.step()`，跨弧段时返回刚送达的城市，随后触发 `events.arrived(delivered)` 并设置 `this.drop`；`App.tsx` 的 `arrived` 回调目前只播放 `audio.bells()`；`TelemetrySidebar` 用组件内 `useState(initialStats)` 维护统计，靠 `frame.nextIndex` 变化推断飞抵。

## 冲突矩阵（本轮核心决策依据）

若不做基座直接把四个方向分给四个子 Agent，以下文件会被多方同时写入：

| 共享文件 | A 元宝储备交互 | B 东京收取 | C 中国航线 | D 海报与影片 |
|---|---|---|---|---|
| `src/content.ts` / `src/i18n/zh.ts` | 新按钮文案 | 「收取」文案 | 新城市文案 | 海报 / 导出文案 |
| `src/store/missionStats.ts` | 产量系数、命令 | 收取逻辑 | — | 读取统计注入证书 |
| `src/components/TelemetrySidebar.tsx` | 按钮、补间 | 记录类型区分 | — | — |
| `src/App.tsx` | 手动投放 / 快捷键 | — | — | 传入统计到导出 |
| `src/globe/flightArcs.ts` / `radarGlobeEngine.ts` | 显式到达序号 | 城市行为分支 | — | — |
| `src/data/worldCities.ts` / `routeMode.ts` | — | 收取城市配置 | 加密航线 | — |
| `openspec/specs/**` | 归档写入 | 归档写入 | 归档写入 | 归档写入 |

**结论**：直接并行有 6 处以上交叉写入，不可接受。基座完成后，并行阶段白名单按下表划分，两两不相交：

| 变更 | 独占白名单 |
|---|---|
| `ingot-reserve-commands` (A) | `src/components/TelemetrySidebar.tsx`、`src/components/CommandHeader.tsx`、新建其专属测试 |
| `tokyo-collection` (B) | `src/globe/beacons.ts`、新建其专属测试 |
| `china-route-favor` (C) | `src/data/worldCities.ts`、新建其专属测试 |
| `share-poster-and-film` (D) | `src/exporters/poster.ts`（新）、`src/components/ExportModal.tsx`、`src/exporters/exportRadar.ts`、`src/exporters/certificate.ts`、`src/components/export.css`、新建其专属测试 |

基座阶段由单人完成，不存在并发写；基座归档并提交后，上述共享文件全部冻结，子 Agent 禁止改动 `src/content.ts`、`src/i18n/zh.ts`、`src/i18n/messages.ts`、`src/store/missionStats.ts`、`src/store/missionStatsStore.ts`、`src/globe/cityBehavior.ts`、`src/globe/flightArcs.ts`、`src/globe/radarGlobeEngine.ts`、`src/globe/routeMode.ts`、`src/App.tsx`、`src/components/GlobeCanvas.tsx`、`src/components/FlightManifest.tsx`、`openspec/specs/**`、`tests/e2e/**`、`package.json` 与项目文档，且禁止执行 `openspec archive` 与任何 git 操作。

C 方向新增中国城市时只需在 `src/data/worldCities.ts` 引用已预置的 code 与坐标；城市的中英文案、`zhCityNames` 与 `chineseCityCodes` MUST 由基座一次写好，C 方向 MUST NOT 写入文案或 `messages.ts`。`FlightManifest.tsx` 的模式选项改为按 `routeModes` 数量渲染、用 `stage.routeModes[i]` 取标签，保证模式数与标签数不一致时不会出现重复 key。

## Goals / Non-Goals

**Goals:**

- 一次性固化四个方向共同依赖的共享层，冻结后并行阶段零交叉写入
- 提供显式到达序号，消除切航线 / 设为下一站导致的飞抵误计
- 提供可持久化的共享统计 store，使交互成果刷新后不丢失
- 提供城市行为类型化，让「投放」与「收取」可并行实现而不抢文件
- 保持既有测试、中英双语、仪表原文、无障碍属性与减少动效约束不回归

**Non-Goals:**

- 不实现四个方向的业务 UI（补充储备按钮、反向涟漪、新城市、海报页签），这些留给后续变更
- 不改变 `flightRoute`、`routeCitiesByMode` 的现有航线内容与默认 27 城
- 不改动 `instruments(frame, stats?)` 的兼容签名
- 不引入后端、外部 API 或新运行时依赖

## Decisions

### 1. 共享文案键一次性加齐并冻结

`src/content.ts` 与 `src/i18n/zh.ts` 在本轮把四个方向需要的全部文案键写入：`hud` 下的补充储备、手动投放、储备回补、收取标记与提示；`stage.routeModes` 增加第四个模式名；`exportContent` 下的海报、复制图片、复制成功/失败、录制时长、遥测标签；`artwork` 下的海报标题、副标题、祝福语与签发说明。新增键 MUST 中英一一对应且形状一致，避免 `getMessages()` 返回结构不一致。

同时基座 MUST 预置 C 方向要用的八个中国城市（`CAN` 广州、`SZX` 深圳、`CTU` 成都、`HGH` 杭州、`XIY` 西安、`CKG` 重庆、`WUH` 武汉、`NKG` 南京）在 `cityContent`、`zhCityNames` 与 `chineseCityCodes` 中的条目，并把 `TPE` 的英文 country 与中文侧「中国台湾」保持一致。C 方向只负责在 `worldCities.ts` 补坐标与路线数据。

备选：让每个子 Agent 自己加键。否决原因是四个方向同时写同两个文件，必然冲突或相互覆盖。

### 2. `missionStats.ts` 扩展为共享纯函数层

保留 `initialStats()`、`applyArrival()`、`recentDeliveries()`、`arrivalYield()`、`reserveCost()`、`isPriorityCity()` 的既有导出与语义，新增：

- `DeliveryRecord.kind: 'deliver' | 'collect'`、`amount` 保持带符号语义由调用方决定展示
- `applyResupply(stats, percent)`：储备 `+percent` 钳制 `[0,100]`，不增加已发放计数
- `applyManualDelivery(stats, city, priorityCity)`：复用 `applyArrival` 语义，标记来源为手动
- `applyCollection(stats, city)`：储备回升、不增加已发放计数、插入 `kind: 'collect'` 记录
- `yieldMultiplier(reserve)`：储备低于阈值时返回产量折扣系数
- `serializeStats` / `deserializeStats`：只持久化可序列化的数值与记录摘要，忽略城市对象，读取时按 code 还原

备选：把逻辑分散到四个方向各自实现。否决原因是会重复修改同一文件。

### 3. 模块级 `missionStatsStore.ts` 承载持久化与命令

仿照 `routeMode.ts`：`state` + `Set<listener>` + `subscribeMissionStats` + `getMissionStats`，提供 `noteArrival(city, seq, priorityCity)`、`resupply(percent)`、`manualDeliver(...)`、`collect(...)` 命令入口。`noteArrival` 用 `arrivalSeq` 去重，同一序号只处理一次；根据 `cityBehavior(city)` 自动分派 `applyArrival` 或 `applyCollection`。持久化使用独立 `localStorage` 键（不与 `santa.locale`、优先任务键冲突），写入失败时静默降级为会话内状态。

备选：用 React Context 提升状态。否决原因是会大改 `App.tsx` 与组件树，且导出弹窗与地球引擎都要读取，模块级 store 更贴合现有架构。

### 4. 显式到达序号与类型化引擎事件

`Flight` 增加 `arrivalSeq` 计数，只在 `step()` 真正跨弧段时递增；`FlightFrame` 增加 `arrivalSeq` 字段。`RadarEvents.arrived` 改为接收 `ArrivalEvent`（含 `city`、`seq`、`kind`），`RadarGlobeEngine` 的 `drop` 扩展为 `{ city, at, kind }`，渲染时按 `kind` 调用 `drawDrop` 或 `drawCollect`。`App.tsx` 在事件回调里调用 `missionStatsStore.noteArrival(...)`，并保留 `audio.bells()`。

`TelemetrySidebar` 去掉本地 `useState(initialStats)` 与 `frame.nextIndex` 推断，改为订阅共享 store；`instruments(frame, stats)` 仍用可选第二参数，向后兼容不变。这样 A 方向之后只在该组件内追加按钮，不再承担飞抵检测。

### 5. `cityBehavior.ts` 与 `drawCollect` 默认实现

`cityBehavior(city)` 返回 `'collect'` 当且仅当城市 code 在收取白名单内（基座内置东京 `TYO`），否则 `'deliver'`。`beacons.ts` 增加导出 `drawCollect(ctx, point, age)`，基座给出与 `drawDrop` 同签名的最小实现（保证引擎分支可编译），B 方向之后独占该文件把它改成收拢涟漪。

### 6. 航线模式列表由数据派生

`routeMode.ts` 的 `routeModes` 改为 `Object.keys(routeCitiesByMode)`，使 C 方向在 `worldCities.ts` 增加新模式数据后自动生效，无需修改 `routeMode.ts`；基座冻结该文件。

### 7. 测试先行

先写 `cityBehavior.test.ts`、`missionStatsStore.test.ts` 与 `arrivalSeq` 相关断言，确认失败原因正确后再写最小实现；最后跑全量 `npm test`、`npm run build`、`npm run test:e2e` 与 `openspec validate --all --strict`。

## Risks / Trade-offs

- [基座改动面较大] → 由单人串行完成、无并发写；每完成一组改动即跑测试，避免累积回归
- [`TelemetrySidebar` 现有集成测试依赖 `nextIndex` 推断] → 改为 store 订阅后需同步更新测试断言为显式序号，保证既有行为不回退
- [localStorage 持久化可能与分享链接语义混淆] → 使用独立键名，且只存统计数值，不参与 `#gift=` 编码
- [`arrived` 事件签名变化影响 `GlobeCanvas` 与 `App.tsx`] → 两处同轮一并更新并冻结，后续方向禁止再改
- [冻结共享文件后子 Agent 需要新文案键] → 基座预留足量键；确需新增时由协调者统一追加，不允许子 Agent 自行写入

## Migration Plan

纯前端静态站点，无数据迁移。共享 store 首次读取无持久化数据时回落到 `initialStats()`；新增导出与事件字段均为可选或向后兼容。若需回滚，恢复本轮冻结文件即可，不影响其他能力。
