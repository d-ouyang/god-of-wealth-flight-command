# Design

## Context

见 `proposal.md` 的 Why。`App.tsx` 每次遥测事件都调用 `instruments(frame)`，并把 `frame` 与 `telemetry` 一起传给 `TelemetrySidebar`；`Flight.step()` 跨过弧段终点时返回刚送达的城市，下一帧的 `frame.from` 就是该城市，`frame.nextIndex` 同时推进到下一航段。

现有约束：纯前端、无后端或真实航班接口；保留 `instruments(frame)` 签名与 `Readout` 形状，使 `App.tsx`、`GlobeCanvas` 和现有测试不受影响；中英双语、仪表原文（`Mach`、`ETA`、`LIVE`、`ft`、`NM`）、`aria-valuenow` 与减少动效设置 MUST 保持；不得改动 `src/style.css` 与并行 Agent 拥有的文件。

## Goals / Non-Goals

**Goals:**

- 让「已派送元宝」和「金元宝储备」随真实飞抵事件跳变，而不是按时间自走
- 按城市给出可复现的派送增量，并在优先停靠城市给一次额外加成
- 在遥测栏保留最近 3 条派送记录，并在飞抵时短暂显示 `+XX,XXX`
- 用纯函数与组件渲染测试锁定增量、储备扣减、记录上限、双语与无障碍行为

**Non-Goals:**

- 不修改 `App.tsx`、`RadarGlobeEngine` 或 `Flight` 类
- 不持久化统计到 `localStorage`，刷新页面后从基准值重新开始
- 不接入真实航班、汇率、天气或后端服务
- 不改动全局样式表、文案键和其他并行变更

## Decisions

### 1. 用纯状态模块 `missionStats.ts` 承载飞抵统计

`initialStats()` 返回 `{ gifts: 2418920410, reserve: 94, deliveries: [], arrivals: 0 }`，与现有初始展示值一致。`arrivalYield(city, priorityCity)` 由城市经纬度派生 12,000–21,999 的整数增量；命中优先停靠时追加 60,000，得到 72,000–81,999。`applyArrival(stats, city, priorityCity)` 返回新对象，不修改入参，扣减储备 `clamp(round(amount / 4000), 1, 10)` 并钳制在 `[0, 100]`，同时把新记录插到 `deliveries` 头部并截断到 3 条。`recentDeliveries(stats)` 返回最近 3 条只读视图。

优先城市判定先比 `code`（自定义城市 `CST` 除外），再按 `0.0001` 经纬度容差比较，兼容 `localizeCity()` 生成的新对象和自定义城市。

备选：把统计塞进 `Flight`。否决原因是 `Flight` 属于并行 Agent 不可改的 `src/globe/**`，且纯函数更利于测试。

### 2. `instruments(frame, stats?)` 向后兼容

新增可选第二参数 `stats?: MissionStats`。提供时 `gifts` 取 `stats.gifts.toLocaleString('en-US')`、`reserve` 取 `stats.reserve`；省略时完全沿用原公式。`mach`、`altitude`、`location`、`elapsed`、`eta` 不受影响，`Readout` 类型不变，因此 `App.tsx` 现有调用和地球 HUD 继续工作。

备选：破坏性替换 `instruments` 签名并修改 `App.tsx`。否决原因是超出文件白名单且会牵动并行变更。

### 3. 在 `TelemetrySidebar` 内用 `frame.nextIndex` 检测飞抵

组件用 `useRef` 记住上次的 `nextIndex`；当 `frame.nextIndex` 变化且已有上次记录时，认定发生飞抵，以 `frame.from` 作为刚送达城市，调用 `applyArrival`。在调用前即更新 ref，避免重复渲染或严格模式双调用重复计数。组件随后用 `instruments(frame, stats)` 计算展示用 `gifts` 与 `reserve`；`aria-valuenow={readout.reserve}` 保持数值型。

飞抵时设置短暂脉冲状态，通过 `setTimeout` 在约 2.6 秒后清空，卸载或新飞抵时清理旧定时器；`reduced` 为真时仅显示文字，不引入额外动画。最近记录按当前 `locale` 调用 `localizeCity(record.city, locale).name` 渲染，确保切换语言后城市名同步更新。

备选：在 `App.tsx` 监听 `arrived` 回调。否决原因是 `App.tsx` 在白名单之外，且本轮要求由遥测栏自行检测。

### 4. 测试用例先行

先写 `src/store/missionStats.test.ts` 与 `src/store/telemetry.test.ts`，断言初始统计、增量与优先加成、储备扣减、记录上限、`instruments` 向后兼容，以及 `TelemetrySidebar` 在 `nextIndex` 变化后的 UI 表现；确认失败原因正确后再写最小实现并跑绿。

## Risks / Trade-offs

- [纯本地状态刷新后重置] → 本轮不引入持久化，符合纯前端无后端约束；规格中说明为会话内统计
- [reroute 可能改变 `nextIndex` 而被误判为飞抵] → 当前按 `nextIndex` 变化统一识别飞抵，不在本轮改动 `Flight.reroute()`；若发现误计，可在后续变更中由引擎提供显式到达序号
- [新增记录与脉冲占用侧栏空间] → 只在首次飞抵后出现，复用现有 `instrument-label` 与少量内联样式，不修改全局 `style.css`
- [脉冲提示与最近记录同时显示相同增量文本] → 用独立标记区分两处，便于无障碍朗读与测试定位

## Migration Plan

纯前端静态站点，无数据迁移。新增 `instruments` 的可选参数不影响既有调用方；重新构建即可。若需回滚，仅恢复白名单内文件即可。
