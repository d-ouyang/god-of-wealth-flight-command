# Design

## Context

`openspec/specs/mission-economy/spec.md` 已把东京 `TYO` 定为 `collect`，`RadarGlobeEngine.loop()` 在 `Flight.step()` 返回飞抵城市时设置 `this.drop = { city, at: this.clock, kind }`，渲染阶段计算 `age = this.clock - this.drop.at`，按 `kind === 'collect'` 调用 `drawCollect(ctx, point, age)`，否则调用 `drawDrop(...)`。`t = this.reduced ? 0 : this.clock`，减少动效时场景与飞行姿态走静止帧，但 HUD 的 `drop` 仍按同一 `age` 驱动一次 0-3 秒的到达特效，与现有投放涟漪的行为一致。

`src/globe/beacons.ts` 已有 `round(ctx, x, y, r, fill)`（`beginPath` + `arc` + `fill`/`stroke`）、`star(ctx, x, y, r)` 以及 `TAU`、`Point` 等工具。`drawDrop` 用 `a = (age - j * 0.3) / 2` 得到 3 层错开的进度，半径为 `4 + 48 * a`（随 age 增大），并画一个随 `1 - a` 上浮/落下的红色方形元宝标记。占位版 `drawCollect` 复刻了同样的扩散半径，只是换了金色。

## Goals / Non-Goals

**Goals:**

- 让收取涟漪的方向与投放涟漪相反：半径由大变小、向内收拢，一眼可辨
- 用暖金 / 暗红色板与向心小元宝 / 星点表达「收回元宝」
- 严格保持 `drawDrop` 的既有绘制行为与 `beacons.ts` 其它导出签名
- 用纯 Canvas 调用记录测试覆盖动画、边界与状态隔离，不依赖 WebGL 或真实画布

**Non-Goals:**

- 不改 `cityBehavior.ts`、引擎分支、文案键、统计 store、遥测栏或任何组件
- 不新增文案、国际化内容、依赖、计时器、`requestAnimationFrame` 或持续动画
- 不引入 `openspec archive`、git 操作或主规格写入

## Decisions

### 1. 用同一进度公式反转半径

保留 `a = (age - j * 0.3) / 2` 与 `if (a < 0 || a > 1) continue` 的分层节奏（3 层错开 0.3 秒、有效 0-3 秒），把半径改为 `5 + 47 * (1 - a)`：`a` 从 0 增到 1 时半径从 52 收到 5，每层相位不同，同一帧里形成一圈圈向内收拢的涟漪。`globalAlpha` 与 `lineWidth` 随 `a` 略增，让涟漪接近城市点时更亮更实，形成「汇聚」的落点感。这与 `drawDrop` 的 `4 + 48 * a` 严格反向。

### 2. 暖金 / 暗红分层配色与向心标记

三层 `strokeStyle` 分别取 `#FBBF24`（暖金）、`#8C2F39`（暗红）、`#C8922A`（赭金），与 `visualPalette.ts` 的除夕色板一致。每层在收缩半径的 `0.72` 倍处画 3 个小星点 / 元宝标记，`fillStyle` 取 `#F5C451`，角度按层错开；标记半径随涟漪一起递减，因此是向心运动而非向外飘散。所有绘制都在 `ctx.save()` / `ctx.restore()` 之间，复用 `round()` 与 `star()`，不留 `globalAlpha`、`lineWidth`、`strokeStyle`、`fillStyle` 状态。

### 3. 边界与静止帧

`age < 0 || age > 3 || point.z < 0` 时立即返回，不调用任何绘制方法（也不调用 `save`），避免背面城市或过期帧产生画布状态写入。有效区间内 `save` / `restore` 严格成对。函数本身无内部状态与计时器，减少动效设置下不新增持续动画；基座引擎已用 `clock = 0` / `t = 0` 保持静止帧，本变更不触碰引擎。

### 4. 测试策略

`src/globe/beacons.collect.test.ts` 用一个记录调用的 fake `CanvasRenderingContext2D`：属性读写落到内部 state，每次方法调用记录方法名、参数与当时的 state 快照。测试从 `arc` 调用取半径，断言随 age 递减、同帧 3 层错开、配色落在暖金 / 暗红集合、`z < 0` 与 `age < 0 || age > 3` 零调用、`save`/`restore` 成对；另用同一 fake 断言 `drawDrop` 半径随 age 递增且标记仍存在，防止误改投放视觉。

## Risks / Trade-offs

- `drawCollect` 只接收 `point` 与 `age`，不接收 locale，因此本方向只能用图形表达收取语义，文字标记由基座已冻结的文案层负责
- 视觉调参（半径 52→5、0.72 倍星点位置）是主观选择，用测试锁定方向与色板，不锁死每一帧的像素值
- 与其余三个并行方向完全不相交：只写 `src/globe/beacons.ts`、专属新测试与本变更目录
