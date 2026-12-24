# Spec Delta

## ADDED Requirements

### Requirement: 静止镜头下 WebGL 极光冠持续缓慢流动

系统 MUST 在镜头静止且未开启减少动效时，仍按量化时间推进 WebGL 极光冠的 `uTime` 并持续重绘，使 `earth.material.uniforms.uTime` 与 `lights.material.uniforms.uTime` 随时间更新。量化更新节奏 MUST 为每秒 8 至 12 次，MUST NOT 在每个 `requestAnimationFrame` 都重绘整个 WebGL 场景。镜头视角、半径或移动状态变化时 MUST 立即按新缓存键重绘，MUST NOT 因时间量化而延迟。

#### Scenario: 镜头静止时极光冠仍在流动
- **WHEN** 未开启减少动效且镜头保持静止（`moving = false`）并持续推进 `time`
- **THEN** 渲染缓存键随量化时间变化，WebGL `uTime` 得到更新，极光冠持续缓慢流动

#### Scenario: 量化时间控制重绘频率
- **WHEN** 时间在同一量化步长内推进，或跨过一个量化步长
- **THEN** 同一量化步长内缓存键保持不变，跨步后缓存键变化，静止镜头的 WebGL 重绘频率不超过每秒 12 次

#### Scenario: 视角、半径或移动状态变化立即重绘
- **WHEN** 相机视角、半径或移动状态发生变化而时间保持不变
- **THEN** 渲染缓存键变化并立即触发重绘

### Requirement: 减少动效与 Canvas2D 降级保持静止帧和渲染预算

`prefers-reduced-motion: reduce` 下引擎传入的 `time` MUST 固定为 0，此时渲染缓存键 MUST 恒定，WebGL 场景 MUST 继续输出完全静止帧。WebGL `pixelRatio` 上限 MUST 仍为 `Math.min(window.devicePixelRatio, 1.5)`；Canvas2D 降级路径 MUST NOT 因时间量化增加额外重绘或改变绘制结果。

#### Scenario: 减少动效下输出完全静止帧
- **WHEN** `prefers-reduced-motion: reduce` 生效且引擎传入 `time = 0`
- **THEN** 渲染缓存键恒定，WebGL `uTime` 与画面不随时间变化，页面保持完全静止帧

#### Scenario: Canvas2D 降级与像素比上限不变
- **WHEN** 浏览器不支持 WebGL2，或设备像素比高于 1.5
- **THEN** Canvas2D 降级路径仅按视角、半径和移动状态重绘，WebGL `pixelRatio` 不超过 1.5
