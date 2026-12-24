# china-region Specification

## Purpose

规定财神除夕指挥中心如何用一处共享定义把中国区域与其他区域完全区分开：中国区域城市投放金元宝、区域外所有城市收取金元宝，并在财神进入中国区域时自动切到追焦并放大、离开后恢复；同时保留用户手动操作的优先权、减少动效约束与既有接口兼容。目的是解决中国城市加密后全局视角下飞行器与城市点挤在一起的观感问题，并落实「中国投放、他处收取」的新叙事。

## Requirements

### Requirement: 中国区域定义与判定

系统 MUST 提供 `src/data/chinaRegion.ts`，导出 `chinaCityCodes` 共 20 个中国城市 code（原 `SHA`、`PEK`、`HKG`、`TPE`、`CAN`、`SZX`、`CTU`、`HGH`、`XIY`、`CKG`、`WUH`、`NKG` 加新增 `HRB`、`URC`、`LXA`、`KMG`、`SYX`、`HET`、`LHW`、`XMN`）、`chinaBounds`（南 18、北 54、西 73、东 135）、`chinaExclusions`（至少排除朝鲜半岛 `33.5–40.5°N / 124–130.5°E`）、`isChinaPoint(lat, lng, margin?)` 与 `isChinaCity(city)`。`isChinaCity` 对 20 个 code 返回 `true`，对自定义城市 `CST` 按 `isChinaPoint` 坐标判定，对其余 code 一律返回 `false`。首尔 `SEL` 与东京 `TYO` MUST 判定为区域外。

#### Scenario: 二十个中国城市全部在区域内
- **WHEN** 对 20 个中国 code 依次调用 `isChinaCity`
- **THEN** 全部返回 `true`，且 `isChinaPoint` 对其坐标在 `margin = 0` 与 `margin = 1.5` 下均为 `true`，含 `SYX`（18.25°N）与 `URC`（87.62°E）

#### Scenario: 首尔与东京被排除
- **WHEN** 以首尔 `SEL`（37.57, 126.98）与东京 `TYO`（35.68, 139.65）调用 `isChinaCity` 与 `isChinaPoint`
- **THEN** 两者都返回 `false`，首尔不因落在矩形内被误判

#### Scenario: 自定义城市按坐标判定
- **WHEN** 访客自定义一个位于上海附近与一个位于巴黎附近的城市并调用 `isChinaCity`
- **THEN** 前者返回 `true`，后者返回 `false`

### Requirement: 中国区域投放与区域外收取

`cityBehavior(city)` MUST 当且仅当 `isChinaCity(city)` 时返回 `'deliver'`，否则 MUST 返回 `'collect'`。到达中国区域城市 MUST 走派送增量（累加「已派送元宝」并扣减储备），到达区域外城市 MUST 走收取（不增加「已派送元宝」、累积已收取数量并回升储备）。非中国城市的优先停靠 MUST 按收取处理且 MUST NOT 获得优先加成。

#### Scenario: 中国城市投放
- **WHEN** 财神飞抵上海、北京或任何一个中国区域城市
- **THEN** 统计按 `applyArrival` 累加已派送元宝、扣减储备，记录 `kind` 为 `deliver`

#### Scenario: 区域外城市收取
- **WHEN** 财神飞抵东京、巴黎、首尔、新加坡或任何非中国区域城市
- **THEN** 统计按 `applyCollection` 处理，已派送元宝不变、已收取数量增加、储备回升，记录 `kind` 为 `collect`

#### Scenario: 非中国优先城市不享加成
- **WHEN** 优先停靠城市设在区域外且财神飞抵该城市
- **THEN** 仍按收取处理，不累加派送增量，也不追加优先加成

### Requirement: 进入中国区域自动追焦放大

`RadarGlobeEngine` MUST 在 `mode === 0`、无 `focus`、自动聚焦已武装且未激活时，遇到「位置从区域外进入区域内」或「飞抵中国区域城市」后自动切到 `mode 1`（财神追焦）并把目标缩放设为 `1.9`。切换 MUST 复用现有 1250ms 平滑过渡，`prefers-reduced-motion: reduce` 时 MUST 即时到位。自动切换 MUST 发出 `events.mode(1)` 同步顶栏高亮，MUST NOT 调用 `App.view()` 或播放切机位音效。初始加载已在中国区域时 MUST NOT 立即触发。

#### Scenario: 从区域外进入中国区域
- **WHEN** 财神沿航线从区域外飞入中国区域且当前处于全球轨道
- **THEN** 机位自动切到财神追焦、目标缩放为 1.9，顶栏追焦按钮高亮

#### Scenario: 首屏保持全球轨道
- **WHEN** 默认上海任务加载完成且起点已在中国区域内
- **THEN** 首屏保持全球轨道，直到首次飞抵中国城市或先离开再进入才触发自动追焦

#### Scenario: 减少动效即时切换
- **WHEN** 在 `prefers-reduced-motion: reduce` 下触发自动追焦
- **THEN** 机位与缩放立即到位，不产生新的持续动画

### Requirement: 离开恢复与手动接管优先

自动聚焦激活后，财神位置离开中国区域扩展边界 `1.5°` 时 MUST 恢复进入前的机位与缩放并发出 `events.mode(prevMode)`，每次进入只触发一次；用户执行 `setView()`、拖拽地球或 `zoomBy()` 后 MUST 取消自动聚焦、不再自动恢复，并把武装标记置为 `false` 直到离开中国区域；`mode !== 0`、中天与优先停靠机位 MUST NOT 被自动接管；`setPriority()` 与航线重建 MUST 清空自动聚焦状态。

#### Scenario: 离开中国区域恢复原机位
- **WHEN** 财神离开中国区域超过 1.5° 滞回边界
- **THEN** 机位恢复进入前的模式与缩放，顶栏机位高亮同步，停止自动接管

#### Scenario: 用户手动操作后不再抢镜头
- **WHEN** 自动追焦期间用户点击任意机位、拖拽地球或滚轮缩放
- **THEN** 机位保持用户操作结果，离开中国区域前不再自动切换

#### Scenario: 非全球机位不被接管
- **WHEN** 用户已手动选中中天视角、优先停靠或财神追焦后财神进入中国区域
- **THEN** 当前机位保持不变，不触发自动切换

### Requirement: 自动聚焦与既有约束兼容

自动聚焦 MUST NOT 改动城市顺序、`routeCitiesByMode`、`pose()` 的追焦放大系数或 `instruments(frame, stats?)` 签名，MUST NOT 新增计时器、外部依赖或文案键；`telemetry`、`select`、`arrived` 事件载荷保持可用。减少动效下静止帧规则与 Canvas2D 降级路径 MUST 保持。

#### Scenario: 既有接口不变
- **WHEN** 现有调用方读取 `Flight.frame()`、调用 `instruments(frame)` 或监听 `arrived` 事件
- **THEN** 返回值与载荷字段保持可用，不抛出类型或运行时错误

#### Scenario: 减少动效静止帧
- **WHEN** 系统启用 `prefers-reduced-motion: reduce` 并处于静止镜头
- **THEN** 自动聚焦只做即时切换，极光与叠加层的静止帧行为保持不变
