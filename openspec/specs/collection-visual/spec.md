# collection-visual Specification

## Purpose

规定财神除夕指挥中心在区域外收取航点飞抵时，HUD 画布上的「收取」涟漪应当如何以向心收拢的方式区别于普通城市的投放涟漪：明确半径随时间的反向变化、三层错开的节奏、暖金与暗红配色、向心小元宝或星点标记、有效 age 区间与背面城市跳过规则、画布状态隔离，以及中国区域投放 / 区域外收取分支与减少动效下不新增持续动画的约束。目的是让已冻结的引擎、文案与统计层保持不变的前提下，只用图形把「元宝被收回」表达清楚。

## Requirements

### Requirement: 收取涟漪 MUST 与投放涟漪方向相反

`src/globe/beacons.ts` 的 `drawCollect(ctx, point, age)` MUST 绘制 3 层时间错开的涟漪，每层半径 MUST 随 `age` 增大由大变小并向 `point` 收拢；`drawDrop` 的半径由小变大向外扩散的行为 MUST 原样保留。收取涟漪 MUST 使用暖金 / 暗红系配色，MUST 复用文件内 `round()`、`star()`、`TAU` 与 `Point`，可加向心移动的小元宝或星点标记，且 MUST NOT 改其它导出签名或引入新依赖。

#### Scenario: 半径随时间收缩
- **WHEN** 用递增的 `age` 依次调用 `drawCollect` 并记录 `arc` 半径
- **THEN** 同一层的半径严格递减，且与同 `age` 下 `drawDrop` 的递增半径方向相反，同帧三层半径互不相同

#### Scenario: 暖金暗红与向心标记
- **WHEN** 财神飞抵收取城市后绘制收取特效
- **THEN** 描边颜色取自暖金 / 暗红色板，且小标记随涟漪一起向城市点靠近，不向外飘散

### Requirement: 绘制边界与画布状态 MUST 隔离

`drawCollect` 的 `age` 有效区间 MUST 为 0 到 3 秒；`point.z < 0` 或 `age < 0 || age > 3` 时 MUST 跳过，不产生任何画布方法调用。有效区间内 MUST 使用 `ctx.save()` 与 `ctx.restore()` 成对包裹，`globalAlpha`、`lineWidth`、`strokeStyle`、`fillStyle` 等状态 MUST NOT 泄漏到调用方。

#### Scenario: 背面城市与过期帧
- **WHEN** 传入背面点 `point.z < 0`，或传入 `age < 0`、`age > 3`
- **THEN** 记录的画布调用为空，不出现 `save`、`arc`、`stroke`、`fill` 或 `fillRect`

#### Scenario: 状态成对还原
- **WHEN** 在有效区间内多次调用 `drawCollect` 并调整透明度与线宽
- **THEN** 每次调用的 `save` 与 `restore` 数量相等，调用方原有状态不受影响

### Requirement: 中国区域投放与非中国区域收取分支约束

中国区域城市（`deliver`）的飞抵 MUST 由 `RadarGlobeEngine` 走 `drawDrop` 投放涟漪分支，区域外城市（`collect`，如东京、巴黎、首尔）MUST 走 `drawCollect` 向心收拢分支。收取视觉 MUST 仅为按 `age` 绘制的瞬时特效，MUST NOT 新增计时器、订阅或持续动画；减少动效设置下 MUST NOT 新增动画，引擎 `clock = 0` 的静止帧处理保持不变。

#### Scenario: 东京飞抵显示收拢特效
- **WHEN** 财神飞抵东京、巴黎等区域外城市并在随后 0-3 秒内渲染 HUD
- **THEN** 引擎调用 `drawCollect` 显示向内收拢涟漪

#### Scenario: 中国区域城市保持投放涟漪
- **WHEN** 财神飞抵上海、北京等中国区域城市
- **THEN** 引擎调用 `drawDrop` 显示向外扩散的投放涟漪

#### Scenario: 减少动效设置
- **WHEN** 系统启用 `prefers-reduced-motion: reduce`
- **THEN** 收取涟漪不引入新的持续动画，静止帧行为与投放涟漪保持一致
