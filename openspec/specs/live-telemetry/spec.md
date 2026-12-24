# live-telemetry Specification

## Purpose

规定财神除夕飞行遥测中的「中国投放」「全球搜刮」「金元宝储备」和最近派送记录必须由航程中真实飞抵事件驱动，使仪表数字与财神实际送达的城市保持一致，并在飞抵时给出可核对的增量提示；同时保留既有仪表原文、中英双语、无障碍属性与向后兼容的读数接口。

## Requirements

### Requirement: 派送计数与储备由真实飞抵事件驱动

遥测中的「已派送元宝」计数与「金元宝储备」百分比 MUST 由真实飞抵事件更新，MUST NOT 仅按任务经过时间自行增长或循环下降。每次飞抵 MUST 以刚送达的城市计算一次确定性的元宝增量并累加到「已派送元宝」，同时按该次增量扣减「金元宝储备」。储备 MUST 保持在 `0` 到 `100` 之间且为整数。未发生飞抵时，数值 MUST 保持不变。

`instruments(frame, stats?)` MUST 保持向后兼容：省略 `stats` 时沿用既有基于 `frame.elapsed` 的公式与 `Readout` 形状；提供 `stats` 时 MUST 使用 `stats.gifts` 与 `stats.reserve` 生成读数，其余马赫、高度、经纬度、耗时与 ETA 字段 MUST 不受影响。

#### Scenario: 未飞抵时读数保持稳定
- **WHEN** 财神仍在同一个航段上飞行，尚未到达下一城市
- **THEN** 「已派送元宝」与「金元宝储备」不随 `frame.elapsed` 变化而增减

#### Scenario: 飞抵后累加派送并扣减储备
- **WHEN** `frame.nextIndex` 发生变化，表示财神刚飞抵 `frame.from` 对应城市
- **THEN** 「已派送元宝」增加该城市对应的确定性增量，「金元宝储备」相应扣减且仍落在 `0` 到 `100` 之间

#### Scenario: 不传统计参数时保持旧接口
- **WHEN** 现有调用方只传入 `frame` 调用 `instruments(frame)`
- **THEN** 读数与改动前一致，不抛出错误且 `Readout` 字段类型不变

### Requirement: 优先停靠城市获得一次额外加成

当飞抵城市与当前优先停靠城市相同时，该次飞抵 MUST 在常规城市增量之外追加一次额外加成，且加成 MUST 只作用于该次飞抵。非优先停靠城市 MUST NOT 获得该加成。优先城市判定 MUST 兼容界面语言切换后的城市对象以及自定义城市坐标。

#### Scenario: 飞抵优先停靠城市
- **WHEN** 财神飞抵当前优先停靠城市
- **THEN** 该次「已派送元宝」增量高于普通城市，并包含优先停靠额外加成

#### Scenario: 下一站不是优先停靠城市
- **WHEN** 财神随后飞抵普通城市
- **THEN** 仅按普通城市增量累加，不重复套用优先停靠加成

### Requirement: 遥测栏保留最近 3 条派送记录

遥测栏 MUST 显示最近 3 条派送记录，每条 MUST 包含按当前界面语言显示的城市名与本次元宝增量。记录 MUST 按时间倒序排列，最多保留 3 条，超出时淘汰最早记录。区域标题 MUST 使用已预置的 `h.recentDeliveries` 文案：中文「最近派送」、英文 `Recent Deliveries`。尚未发生飞抵时 MUST NOT 伪造派送记录。

#### Scenario: 连续飞抵后显示最近三条
- **WHEN** 财神已连续飞抵四座城市
- **THEN** 遥测栏按倒序显示最近三座城市的名称与各自元宝增量，最早一条不再出现

#### Scenario: 中英切换更新记录城市名
- **WHEN** 访客已有派送记录并切换界面语言
- **THEN** 记录标题在「最近派送」与 `Recent Deliveries` 之间切换，城市名按当前语言显示

### Requirement: 飞抵时显示短暂增量脉冲并保留仪表与无障碍约束

每次飞抵后，「已派送元宝」数字旁 MUST 短暂显示 `+XX,XXX` 形式的增量脉冲提示，并在约 2.6 秒后自动消失。脉冲与记录中的数字 MUST 使用 `en-US` 千分位分组。遥测栏 MUST 继续使用 `h.gifts` 与 `h.ingotReserve` 文案，保留 `Mach`、`ETA`、`LIVE`、`ft`、`NM` 仪表原文，并让储备计量器 `aria-valuenow` 始终等于当前储备数值。

#### Scenario: 飞抵瞬间显示增量脉冲
- **WHEN** 财神刚飞抵一座城市
- **THEN** 「已派送元宝」数字旁出现 `+XX,XXX` 增量提示，储备计量器的 `aria-valuenow` 更新为扣减后的储备

#### Scenario: 脉冲在短时间内消失
- **WHEN** 增量脉冲显示约 2.6 秒后
- **THEN** 脉冲提示自动消失，最近派送记录与仪表读数继续保留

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
