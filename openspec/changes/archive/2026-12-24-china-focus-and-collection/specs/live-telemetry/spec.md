# Spec Delta

## Purpose

为「中国投放、他处搜刮」补充两个分开的元宝累计读数：中国投放与全球搜刮分别累计、分别显示、分别脉冲，延续基准线与持久化语义，并保持既有仪表、无障碍与中英双语约束不变。

## ADDED Requirements

### Requirement: 中国投放与全球搜刮两个数值分开显示

遥测栏 MUST 分开显示「中国投放」与「全球搜刮」两个独立读数：「中国投放」MUST 取 `stats.gifts`（`2,418,920,410` 基准线 + 中国区域投放增量），「全球搜刮」MUST 取 `stats.collected`（`0` 起累计收取量），两者 MUST 使用 `en-US` 千分位格式且 MUST NOT 混算。新增文案键 `hud.chinaDelivered`（`Delivered in China` / `中国投放`）与 `hud.collectedGifts`（`Collected Worldwide` / `全球搜刮`）；旧 `hud.gifts` 键 MUST 保留但不再作为主标签。投放脉冲 MUST 加在「中国投放」，收取脉冲 MUST 加在「全球搜刮」，约 2.6 秒自动消失。其余仪表、储备计量器 `aria-valuenow`、最近派送记录、中英切换与持久化恢复 MUST 保持。

#### Scenario: 初始两个数值
- **WHEN** 首次打开且没有持久化统计
- **THEN** 中国投放显示 `2,418,920,410`，全球搜刮显示 `0`

#### Scenario: 投放与收取各自累计
- **WHEN** 财神先飞抵中国区域城市再飞抵区域外城市
- **THEN** 中国投放只增加投放增量并出现对应脉冲，全球搜刮只增加收取量并出现对应脉冲，两者互不影响

#### Scenario: 刷新后恢复
- **WHEN** 已有投放与收取记录后刷新页面
- **THEN** 两个数值从持久化统计恢复，不回到基准线与 0

#### Scenario: 英文界面文案
- **WHEN** 访客切换到英文界面
- **THEN** 两个读数标签分别为 `Delivered in China` 与 `Collected Worldwide`

#### Scenario: 旧文案键保留
- **WHEN** 检查 `getMessages('zh')` 与 `getMessages('en')` 的 `content.hud`
- **THEN** `gifts` 键仍存在且中英均有值，侧栏主标签使用 `chinaDelivered` 与 `collectedGifts`
