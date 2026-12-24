# Spec Delta

## Purpose

同步双语仪表要求中的飞行呼号：中文「财神爷」、英文 `God of Wealth`，其余仪表原文保持不翻译。

## MODIFIED Requirements

### Requirement: 仪表原文保持不翻译

数字分组以及 `Mach`、`ETA`、`LIVE`、`ft`、`NM` MUST 保持原样，MUST NOT 随界面语言改写。飞行呼号 MUST 跟随界面语言：中文为「财神爷」，英文为 `God of Wealth`。其余 HUD 说明文字 MUST 随界面语言切换。

#### Scenario: 中文界面保留仪表原文
- **WHEN** 当前界面语言为中文
- **THEN** 速度单位仍显示 `Mach`，元宝计数仍使用 `2,418,920,410` 这类数字分组

#### Scenario: 中文界面翻译 HUD 说明
- **WHEN** 当前界面语言为中文
- **THEN** 「Ingots Delivered」「Next Waypoint」等说明文字显示为对应中文
