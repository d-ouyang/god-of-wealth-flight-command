# Design

## Context

见 `proposal.md` 的 Why。当前 `flightRoute(p)` 只基于 `routeCities` 做最短绕路插入，组件与引擎通过 `App.tsx` 的 `priority`、`route`、`frame` 单向获取路线状态；本轮要求在不修改 `App.tsx`、文案文件和样式文件的前提下提供可切换的航线模式与「设为下一站」覆盖。

约束：纯前端静态站点；`#gift=` 编码格式与 `localStorage` 行为不变；中文默认、欧阳 / 上海、四机位和现有 E2E 断言不受影响；新增文案直接读取协调者已预置的 `messages.content.command.routeMode`、`messages.content.stage.routeModes` 与 `messages.content.stage.setNextStop`。

## Goals / Non-Goals

**Goals:**

- 默认航线扩至 26–28 城，东亚段加密并保持大圆顺序合理
- 三种模式可切换，且路线、清单与飞行弧线同步更新
- 「设为下一站」把城市插到当前航段之后，重复点击或切换模式可清除
- 引擎重建 `Flight` 时保持当前 `priority` 与机位不变，飞行不跳变

**Non-Goals:**

- 不引入后端、真实航班或持久化
- 不修改 `#gift=` 编码、不写 `localStorage`
- 不改动 `App.tsx`、文案文件、样式文件、场景渲染与其他变更目录

## Decisions

### 1. 模块级航线 store 与订阅

新增 `src/globe/routeMode.ts`，以模块级不可变快照 `RouteState = { mode, override }` 管理 `global | east-asia | express` 与下一站覆盖，提供 `subscribeRouteMode`、`getRouteModeState`、`setRouteMode`、`setNextStop`、`clearNextStop`、`setRouteLegProvider`。组件使用 React `useSyncExternalStore` 订阅，引擎在构造函数订阅并在 `dispose()` 取消订阅；不经过 `App.tsx` 状态。

### 2. 路线由单一函数计算

`src/data/worldCities.ts` 导出 `routeCities`（27 城）、`eastAsiaCities`（12 城）与 `expressCities`（12 城），以及 `routeCitiesByMode`。`flightRoute(p)` 读取当前模式与覆盖：先对模式基础路线做优先城市最短绕路插入或替换，再按覆盖的锚点插入下一站；覆盖城市若已在路线中则移动而非重复。这样 `App.tsx` 传入的 `route`、清单显示与 `Flight` 使用同一来源。

### 3. 下一站锚定当前航段终点

引擎注册 `setRouteLegProvider` 返回当前 `frame().from` 与 `frame().next`。`setNextStop(city)` 调用时记录 `afterCode = frame.next.code`，把覆盖城市稳定插在该航段终点之后；再次点击同一城市（按 `code` 与经纬度判定）切换为清除覆盖，切换模式也清空覆盖。无引擎时退化为最短绕路插入，便于纯单元测试。

### 4. 飞行重建保持连续

引擎收到订阅通知后先记下当前 `frame().next`，构造新 `Flight(this.priority)`；若新路线仍含该下一站，则把 `index` 定位到该站前一段并沿用 `progress` 与 `elapsed`，否则保留 `Flight` 默认起点。重建过程不触碰 `mode`、`focus`、`motion`、`zoom` 与 `priority`。

## Risks / Trade-offs

- 模块级 store 为进程内状态，刷新页面后回到默认 `global` 模式；这是刻意选择，避免影响 `#gift=` 与 `localStorage` 语义
- 27 城路线使弧线绘制数量增加约 35%，绘制仍为原有 2D Canvas 路径批量循环，复杂度和单帧开销可控
- 模式切换后原先正在飞行的下一站可能不在新路线中，此时飞行从新路线默认航段继续，机位不变但目标会切换
