# Spec Delta

## Purpose

同步顶栏快捷键要求中的速度档位为 `1x/2x/3x`（实际倍率 3/6/9），其余快捷键与无障碍约束不变。

## MODIFIED Requirements

### Requirement: 顶栏键盘快捷键与无障碍保持

`CommandHeader` MUST 用 `useEffect` 绑定并在清理时移除 `keydown` 监听：数字键 1-4 触发 `view(0..3)`，`+`/`-` 在速度档位间切换并调用 `setSpeed`，`S` 触发 `toggle()`，`E` 触发 `openExport()`。焦点位于 input、textarea、select 或 contenteditable 内时 MUST NOT 触发快捷键，且 MUST NOT 新增 prop。

#### Scenario: 数字键切换机位
- **WHEN** 页面焦点在主体上并按下数字键 1 至 4
- **THEN** 依次以 0 至 3 调用 `view`，其他动作不被触发

#### Scenario: 速度档位切换
- **WHEN** 按下 `+` 或 `-`
- **THEN** `setSpeed` 收到 `1x/2x/3x` 对应实际值 `3/6/9` 中的相邻值且不会越界

#### Scenario: 音效与导出
- **WHEN** 按下 `S` 或 `E`
- **THEN** 分别调用 `toggle()` 或 `openExport()`

#### Scenario: 文本输入豁免与双语仪表
- **WHEN** 焦点位于输入框、文本域、下拉框或 contenteditable 元素内并按下这些键
- **THEN** 快捷键不触发，顶栏中英切换、`Mach` / `ETA` / `LIVE` / `ft` / `NM` 原文与储备计量器 `aria-valuenow` 均不受影响
