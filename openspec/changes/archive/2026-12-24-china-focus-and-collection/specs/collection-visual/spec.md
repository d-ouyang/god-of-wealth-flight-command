# Spec Delta

## Purpose

修订收取涟漪的分支归属：由「东京收取、其余投放」改为「中国区域城市投放、区域外城市收取」，保留向心收拢与向外扩散的反向视觉、状态隔离与减少动效约束。

## MODIFIED Requirements

### Requirement: 东京飞抵分支与减少动效约束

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
