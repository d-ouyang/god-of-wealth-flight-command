# Spec Delta

## Purpose

规定共享任务经济基座在界面侧的可操作形态：让访客能主动补充金元宝储备、向下一航点立即投放、在储备偏低时得到明确反馈，并让 24 亿基数上的增量通过短时数字补间变得可见；同时为顶栏常用操作提供键盘等价路径。目的是把已冻结的命令与文案基座真正转化为可用、可测试、双语且尊重减少动效设置的交互，而不改动基座本身或侵入其他并行方向的文件白名单。

## ADDED Requirements

### Requirement: 补充储备命令与冷却反馈

遥测栏 MUST 提供「添元宝」按钮，点击调用共享 store 的 `resupply()`；文案 MUST 取自 `h.resupply` 与 `h.resupplyHint`，并 MUST 带 `aria-label` 与 `title`。储备已满时 MUST 禁用并提示 `h.reserveFull`；成功补充 MUST 显示 `h.resupplied`，约 2 秒冷却期内 MUST 显示 `h.cooldown` 且 MUST NOT 再次执行命令。`prefers-reduced-motion` 下 MUST NOT 引入过渡动画，只保留文字反馈。

#### Scenario: 补充储备并进入冷却
- **WHEN** 储备未满的访客点击「添元宝」并在约 2 秒内再次点击
- **THEN** 首次点击令储备按基座默认增量上升并显示「储备已补充」，按钮进入冷却并显示「冷却中」，第二次点击不产生新的补充

#### Scenario: 冷却结束恢复可用
- **WHEN** 补充后的约 2 秒冷却结束且储备仍未满
- **THEN** 按钮恢复可点击状态并再次显示「添元宝」文案

#### Scenario: 储备已满
- **WHEN** 储备达到或超过 100
- **THEN** 按钮被禁用，提示「储备已满」，点击不调用补充命令

#### Scenario: 减少动效设置
- **WHEN** 系统启用 `prefers-reduced-motion: reduce` 且访客点击「添元宝」
- **THEN** 只出现文字状态反馈，不新增 CSS 过渡或持续动画

### Requirement: 立即投放与低储备提示

遥测栏 MUST 提供「立即投放」按钮，文案取自 `h.manualDeliver` 与 `h.manualDeliverHint`，点击 MUST 以 `frame.next` 和 `priority.city` 调用 `manualDeliver()`，产生 `manual: true` 的派送记录。当 `getMissionStats().reserve < reserveLowThreshold` 时 MUST 显示 `h.reserveLow`；产量折扣 MUST NOT 在界面层重复实现。

#### Scenario: 手动投放产生记录
- **WHEN** 访客点击「立即投放」
- **THEN** 共享 store 新增一条城市为当前下一航点、带 `manual` 标记的派送记录，已发放计数按基座规则增长

#### Scenario: 储备偏低反馈
- **WHEN** 共享储备低于 `reserveLowThreshold`
- **THEN** 遥测栏显示「储备偏低」，且储备计量器 `aria-valuenow` 仍反映真实数值

#### Scenario: 收取记录保持区分
- **WHEN** 最近记录中同时存在投放与收取
- **THEN** 界面继续按 `record.kind` 显示 `h.deliverMark` / `h.collectMark` 与各自颜色，不被新按钮改写

### Requirement: 已发放计数短时补间

`gifts` 变化时 UI MUST 从旧值在约 600ms 内补间到新值，使大基数上的增量可见；实现 MUST 使用 `requestAnimationFrame` 并在卸载或目标变化时清理动画。`reduced` 为真时 MUST 直接跳变到新值。`instruments(frame, stats)` 的调用方式 MUST NOT 改变。

#### Scenario: 计数增长可见
- **WHEN** 已发放计数因派送增加且未启用减少动效
- **THEN** 显示值在约 600ms 内由旧值逐步逼近新值，最终等于新值的格式化文本

#### Scenario: 减少动效直接跳变
- **WHEN** `reduced` 为真且已发放计数变化
- **THEN** 显示值立即等于新值，不启动 `requestAnimationFrame` 循环

#### Scenario: 卸载清理
- **WHEN** 补间尚未结束时组件卸载
- **THEN** 动画帧被取消，不产生卸载后状态更新

### Requirement: 顶栏键盘快捷键与无障碍保持

`CommandHeader` MUST 用 `useEffect` 绑定并在清理时移除 `keydown` 监听：数字键 1-4 触发 `view(0..3)`，`+`/`-` 在既有速度档位间切换并调用 `setSpeed`，`S` 触发 `toggle()`，`E` 触发 `openExport()`。焦点位于 input、textarea、select 或 contenteditable 内时 MUST NOT 触发快捷键，且 MUST NOT 新增 prop。

#### Scenario: 数字键切换机位
- **WHEN** 页面焦点在主体上并按下数字键 1 至 4
- **THEN** 依次以 0 至 3 调用 `view`，其他动作不被触发

#### Scenario: 速度档位切换
- **WHEN** 按下 `+` 或 `-`
- **THEN** `setSpeed` 收到既有 `1x/3x/6x` 档位中的相邻值且不会越界

#### Scenario: 音效与导出
- **WHEN** 按下 `S` 或 `E`
- **THEN** 分别调用 `toggle()` 或 `openExport()`

#### Scenario: 文本输入豁免与双语仪表
- **WHEN** 焦点位于输入框、文本域、下拉框或 contenteditable 元素内并按下这些键
- **THEN** 快捷键不触发，顶栏中英切换、`Mach` / `ETA` / `LIVE` / `ft` / `NM` 原文与储备计量器 `aria-valuenow` 均不受影响
