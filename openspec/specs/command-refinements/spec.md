# command-refinements Specification

## Purpose

规定财神除夕指挥中心的呼号改为「财神爷」、默认全球航线让 17 个中国城市连续成段、飞行器相对航段比例缩小、右侧遥测栏在主流视口完整展示，以及速度档位改为 `1x/2x/3x`（实际倍率 3/6/9），同时保留既有布局与交互约束。

## Requirements

### Requirement: 飞行呼号为财神爷

`stage.callsign` MUST 为中文「财神爷」、英文 `God of Wealth`（不带编号），`flightBadgeLabel(locale)` 与地球呼号牌 MUST 读取该键并跟随界面语言。`hud.identifier` MUST 保持「财神」/ `GOD OF WEALTH` 不变。

#### Scenario: 中文界面显示财神爷呼号
- **WHEN** 当前界面语言为中文且飞行者出现在地球上
- **THEN** 呼号牌显示「财神爷」，不再出现「财神-01」

#### Scenario: 英文界面显示 God of Wealth 呼号
- **WHEN** 当前界面语言为英文且飞行者出现在地球上
- **THEN** 呼号牌显示 `God of Wealth`，不再出现 `God of Wealth-01`

### Requirement: 国内城市连续航段

默认 `global` 路线 MUST 使 17 个中国城市在站点序列中连续相邻、MUST NOT 被任何非中国城市分隔；连续顺序 MUST 为 `TPE → HKG → SZX → CAN → XMN → HGH → SHA → NKG → SYX → KMG → LXA → URC → LHW → XIY → HET → PEK → HRB`，`KMG` 前邻 MUST 为 `SYX`、后邻 MUST 为 `LXA`。总站点数 MUST 保持 40，`BKK → SIN → SYD → TPE → HKG → SHA → PEK → SEL → TYO` 相对顺序 MUST 递增；允许国内航段出现路线交叉。

#### Scenario: 国内城市连成一段
- **WHEN** 读取默认 `global` 路线的全部站点 code
- **THEN** 17 个中国城市占连续索引区间，区间内无 `BKK`、`SIN`、`SYD`、`SEL` 等非中国城市

#### Scenario: 昆明不再直接连接曼谷
- **WHEN** 查看 `KMG` 在默认全球航线中的前后邻站
- **THEN** 前邻为 `SYX`、后邻为 `LXA`，不再是 `DEL` 或 `BKK`

#### Scenario: 原九站顺序仍递增
- **WHEN** 读取默认全球航线中 `BKK` 至 `TYO` 九站的索引
- **THEN** 索引严格递增，与既有东亚 / 大洋洲顺序约束一致

### Requirement: 飞行器相对航段比例缩小

`pose()` MUST 改用 `flightScale(mode, r, w)`：普通模式乘子 `0.9`、追焦模式乘子 `1.45`，乘以 `Math.max(0.58, Math.min(1.05, r / 300, w / 435))`。绘制盒 `56×58`、朝向翻转与 `mode === 1` 追焦跟随 MUST 保持不变。

#### Scenario: 桌面比例缩小
- **WHEN** 在 1440 宽度、半径约 385 的舞台上计算 `flightScale`
- **THEN** 普通模式约 `0.95`、追焦模式约 `1.52`，均不超过 `1.6`

#### Scenario: 窄屏仍可辨识
- **WHEN** 在 390×844 舞台上计算 `flightScale`
- **THEN** 普通模式约 `0.52`、追焦模式约 `0.84`，仍大于 `0.45`

### Requirement: 遥测侧栏完整展示

`TelemetrySidebar` MUST 在 `1440×900`、`1440×820` 与 `390×844` 下完整展示全部区块，桌面视口下 `.panel.manifest` 底部 MUST 不大于视口高度；`.telemetry` MUST 设置 `min-height: 0` 与 `overflow-y: auto` 作为兜底。压缩 MUST NOT 删除「中国投放」「全球搜刮」「金元宝储备」「添元宝」「立即投放」与最近派送任一部分。

#### Scenario: 1440×900 底部清单可见
- **WHEN** 以 1440×900 视口打开默认页面
- **THEN** 遥测栏底部「飞行清单」按钮完整落在视口内

#### Scenario: 1440×820 仍不裁切
- **WHEN** 以 1440×820 视口打开默认页面
- **THEN** 遥测栏底部不被裁切，必要时侧栏可滚动

### Requirement: 速度档位 1x 2x 3x 与倍率分离

顶栏速度按钮 MUST 显示 `1x`、`2x`、`3x`，对应引擎实际倍率 MUST 为 `3`、`6`、`9`；默认档位 MUST 为 `1x`（倍率 3）。`aria-pressed` 与 `+/-` 快捷键 MUST 基于实际倍率 `[3, 6, 9]` 切换且不越界。新 `1x` MUST 等于旧 `3x` 的飞行速度。

#### Scenario: 默认以三倍倍率运行
- **WHEN** 页面以默认状态加载
- **THEN** 引擎速度为 `3`，且 `1x` 按钮 `aria-pressed` 为真

#### Scenario: 切换二倍与三倍
- **WHEN** 访客点击 `2x` 或 `3x`
- **THEN** 引擎速度分别为 `6` 或 `9`，对应按钮选中

#### Scenario: 快捷键在档位间切换
- **WHEN** 按 `+` 或 `-`
- **THEN** `setSpeed` 收到 `3`、`6`、`9` 中的相邻值，首档不降到 `3` 以下、末档不升到 `9` 以上
