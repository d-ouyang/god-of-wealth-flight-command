# Design

## Context

见 `proposal.md` 的 Why。`RadarGlobeEngine.loop()` 每帧计算 `t = this.reduced ? 0 : this.clock` 并传给 `RadarScene.render(camera, w, h, r, t, moving)`；`scene.ts` 当前用 `[view.lat.toFixed(2), view.lng.toFixed(2), r.toFixed(1), moving]` 做缓存键。镜头静止时 `moving=false`，`uTime` 停止更新，WebGL 极光冠变成静态贴图。Canvas2D 降级路径的 `CanvasEarth.render()` 自身按视角、尺寸缓存，不消费 `uTime`。

现有约束：纯前端静态站点；`prefers-reduced-motion: reduce` 时引擎传入 `time = 0` 且必须保持静止帧；WebGL `pixelRatio` 上限为 `Math.min(window.devicePixelRatio, 1.5)`；无 WebGL2 时继续使用 Canvas2D 地球；不改动 `radarGlobeEngine.ts` 及其他 UI / 内容文件。

## Goals / Non-Goals

**Goals:**

- 让镜头静止且未开启减少动效时，WebGL 极光冠持续缓慢流动，肉眼可见换色后的动画
- 用量化时间把静止镜头的 WebGL 重绘控制在约 12fps，避免每个 `requestAnimationFrame` 都重绘整场景
- 保证 `time = 0` 时缓存键恒定、输出完全静止帧，不破坏减少动效验收
- 锁定 WebGL `pixelRatio` 上限与 Canvas2D 降级路径不变
- 用纯函数单元测试覆盖时间推进、静止时间和视角 / 半径变化

**Non-Goals:**

- 不修改 `atmosphereShader.ts` 的着色器公式、极光几何或色板
- 不修改 `radarGlobeEngine.ts`、`polarCurtain.ts` 与 `canvasFallback.ts`
- 不提高量化频率到 60fps，也不引入局部重绘或离屏分层
- 不改变减少动效下引擎的时钟与 `time = 0` 语义

## Decisions

### 1. 抽取纯函数 `renderKey()` 并纳入量化时间

在 `src/globe/renderCache.ts` 导出：

```ts
renderKey(view: { lat: number; lng: number }, r: number, moving: boolean, time: number): string
```

保留原有 `view.lat.toFixed(2)`、`view.lng.toFixed(2)`、`r.toFixed(1)`、`moving` 四项，追加 `Math.floor(time * 12)` 作为量化时间项。`time` 每推进约 1/12 秒键才变化一次，静止镜头下 WebGL 以约 12fps 更新 `uTime` 并重绘；视角、半径或 `moving` 变化则与原来一样立即触发重绘。

备选：每帧直接调用 `renderer.render()` 并更新 `uTime`。否决原因是静止镜头下会持续以 60fps 重绘整个 WebGL 场景，GPU 开销过高，与「约 8–12fps 量级的量化时间更新」目标不符。

### 2. 减少动效由 `time === 0` 天然保持静止帧

`radarGlobeEngine.ts` 在减少动效下始终传入 `t = 0`，`Math.floor(0 * 12) === 0`，因此 `renderKey()` 的时间项恒定；相机与半径不变时键完全不变，`scene.ts` 直接 `return`，继续输出完全静止帧，无需在 `scene.ts` 额外读取 `matchMedia`。

### 3. Canvas2D 降级路径不消费量化时间

`scene.ts` 仅在 WebGL 分支把 `time` 传给 `renderKey()`；Canvas2D 降级路径以 `time = 0` 计算键，保持与原来一致的「仅视角 / 半径 / 移动状态变化时重绘」行为，`CanvasEarth` 内部缓存不被时间项打散。WebGL `pixelRatio` 仍由 `radarGlobeEngine.ts` 与 `scene.ts` 的 `Math.min(window.devicePixelRatio, 1.5)` 控制，本变更不改该上限。

### 4. 先写失败测试，再做最小实现

先新增 `renderCache.test.ts`，在 `renderCache.ts` 尚不存在时确认失败原因是模块缺失；再实现 `renderKey()` 跑绿；最后把 `scene.ts` 的内联 key 替换为 `renderKey()` 并运行完整测试、构建与严格校验。

## Risks / Trade-offs

- [12fps 量化带来轻微阶梯感] → 极光本身是缓慢流动的背景层，量化步长约 83ms，波动频率系数为 `uTime * 0.28`，视觉上仍连续；若观感不足可在后续变更中调整量化步长
- [静止镜头仍持续占用 GPU] → 每个量化步才重绘一次，相比每帧重绘降低约 80% 的 WebGL 提交次数；不影响 HUD 层原有绘制节奏
- [减少动效被破坏] → `time = 0` 时键恒定，`renderCache.test.ts` 显式锁定该不变量，且既有浏览器验收包含 reduced 场景
- [Canvas2D 降级被意外加速] → 降级分支固定以 `time = 0` 计算缓存键，行为与变更前一致
