# Spec Delta

## Purpose

将飞行呼号由「财神-01 / God of Wealth-01」改为「财神爷 / God of Wealth」，同时保留飞行者称为财神与飞行形象要求。

## MODIFIED Requirements

### Requirement: 飞行者文案称为财神

界面上飞行的那位 MUST 称为「财神」或 `God of Wealth`。呼号 MUST 为「财神爷」或 `God of Wealth`（不带编号），并跟随界面语言。飞行形象 MUST 为财神脚下踩金元宝的外形，可见文案 MUST NOT 再称雪橇、驯鹿或 Santa。

#### Scenario: 中文界面显示财神呼号
- **WHEN** 当前界面语言为中文，飞行者出现在地球上
- **THEN** 呼号牌显示「财神爷」

#### Scenario: 英文界面显示 God of Wealth 呼号
- **WHEN** 当前界面语言为英文，飞行者出现在地球上
- **THEN** 呼号牌显示 `God of Wealth`
