# Proposal

## Why

除夕暖金 / 暗红极光换色后，用户反馈「没有动画」。根因已定位在 `src/globe/scene.ts` 的 `RadarScene.render()`：缓存键为 `[view.lat, view.lng, r, moving]`，不包含时间。镜头静止时 `moving=false`，整层 WebGL 直接 `return`，`earth.material.uniforms.uTime` 与 `lights.material.uniforms.uTime` 不再更新，导致 `atmosphereShader.ts` 的极光冠冻结；HUD 层 Canvas 帷幕 `polarCurtain()` 虽仍按时间绘制，但观感很淡。本变更只恢复 WebGL 极光冠在静止镜头下的缓慢流动，不改变减少动效、像素比上限与 Canvas2D 降级行为。

## What Changes

- 新增纯函数 `renderKey(view, r, moving, time)`，把量化时间纳入 WebGL 渲染缓存键
- `RadarScene.render()` 使用 `renderKey()` 替换原有内联 key，镜头静止且时间推进时以约 12fps 的量化节奏更新 `uTime` 并重绘 WebGL 场景
- `time === 0`（`prefers-reduced-motion: reduce`）时缓存键恒定，继续输出完全静止帧
- WebGL `pixelRatio` 上限保持 `Math.min(window.devicePixelRatio, 1.5)`，Canvas2D 降级路径不因时间量化增加重绘
- 新增单元测试锁定量化时间推进、`time=0` 恒定以及视角 / 半径变化对缓存键的影响

## Capabilities

### Modified Capabilities

- `mission-visualization`: 增加静止镜头下 WebGL 极光冠持续缓慢流动的可观察要求，同时约束量化重绘频率、减少动效静止帧与 Canvas2D 降级行为

## Impact

- `src/globe/renderCache.ts`（新建）、`src/globe/renderCache.test.ts`（新建）、`src/globe/scene.ts`
- OpenSpec：`openspec/changes/aurora-live-motion/`，以 `## ADDED Requirements` 增量扩展 `mission-visualization`，不修改 `openspec/specs/` 主规格
