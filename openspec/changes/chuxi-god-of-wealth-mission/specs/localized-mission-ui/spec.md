# Spec Delta

## MODIFIED Requirements

### Requirement: 品牌显示名随界面语言切换
现有默认呼号 MUST 提供中英两套品牌显示名。中文 MUST 为「财神除夕指挥中心」和「财神」。英文 MUST 为 `God of Wealth New Year's Eve Command` 和 `God of Wealth`。英文 MUST NOT 使用拼音 `Caishen`。

#### Scenario: 中文界面显示中文呼号
- **WHEN** 当前界面语言为中文
- **THEN** 顶栏显示「财神」及「除夕指挥中心」对应的中文品牌显示名

#### Scenario: 英文界面显示英文呼号
- **WHEN** 当前界面语言为英文
- **THEN** 顶栏显示 `God of Wealth New Year's Eve Command`

### Requirement: 未锁定默认任务文案随语言切换
访客尚未锁定规划器时，默认收礼人写法 MUST 随界面语言切换：中文为「欧阳」，英文为 `Ouyang`。默认礼物和默认寄语 MUST 在中英界面都保持「老婆的冰激凌和念念的玩偶」和「今夜月色真美」，MUST NOT 再随语言改回圣诞礼物或圣诞寄语。

#### Scenario: 中文默认任务显示中文礼物
- **WHEN** 访客首次以中文打开站点，且尚未锁定规划器
- **THEN** 默认礼物为「老婆的冰激凌和念念的玩偶」

#### Scenario: 未锁定时切换语言更新默认寄语
- **WHEN** 访客尚未锁定规划器，并把界面语言从中文切换到英文
- **THEN** 默认收礼人变为 `Ouyang`，默认寄语仍为「今夜月色真美」

### Requirement: 列表城市信息随界面语言切换
全部 60 座列表城市 MUST 提供中英两套城市显示名、国家显示名和天气描述。列表城市即使已经锁定为优先停靠，这些显示信息 MUST 仍跟随界面语言。

#### Scenario: 中文界面显示中文城市名
- **WHEN** 当前界面语言为中文，默认优先城市为上海
- **THEN** 优先停靠卡和地球标签中的城市显示名为「上海」

#### Scenario: 锁定后城市名仍跟语言走
- **WHEN** 访客锁定列表城市上海，随后把界面语言从中文切换到英文
- **THEN** 城市显示名从「上海」变为 `Shanghai`

### Requirement: 自定义城市占位随语言切换
自定义城市的国家、天气和问候占位 MUST 随界面语言切换。中文问候占位 MUST 为「恭喜发财」。英文问候占位 MUST 为 `Happy New Year`。

#### Scenario: 中文自定义城市显示中文占位
- **WHEN** 当前界面语言为中文，访客查看已锁定的自定义城市
- **THEN** 问候占位为「恭喜发财」

#### Scenario: 英文自定义城市显示英文占位
- **WHEN** 当前界面语言为英文，访客查看已锁定的自定义城市
- **THEN** 问候占位为 `Happy New Year`

### Requirement: 地球标签和雷达方位随语言切换
地球上的城市标签和优先信标标签 MUST 跟随界面语言。默认任务下，英文优先信标标签 MUST 为 `Shanghai · FOR OUYANG`，中文 MUST 为「上海 · 致 欧阳」。雷达方位在中文界面 MUST 为「北/东/南/西」，在英文界面 MUST 为 `N/E/S/W`。

#### Scenario: 中文优先信标
- **WHEN** 当前界面语言为中文，默认优先停靠可见
- **THEN** 金色信标标签为「上海 · 致 欧阳」

#### Scenario: 中文雷达方位
- **WHEN** 当前界面语言为中文
- **THEN** 雷达屏方位显示「北」「东」「南」「西」

### Requirement: 仪表原文保持不翻译
数字分组以及 `Mach`、`ETA`、`LIVE`、`ft`、`NM` MUST 保持原样，MUST NOT 随界面语言改写。飞行呼号 MUST 跟随界面语言：中文为「财神-01」，英文为 `God of Wealth-01`。其余 HUD 说明文字 MUST 随界面语言切换。

#### Scenario: 中文界面保留仪表原文
- **WHEN** 当前界面语言为中文
- **THEN** 速度单位仍显示 `Mach`，元宝计数仍使用 `2,418,920,410` 这类数字分组

#### Scenario: 中文界面翻译 HUD 说明
- **WHEN** 当前界面语言为中文
- **THEN** 「Ingots Delivered」「Next Waypoint」等说明文字显示为对应中文

### Requirement: 既有指挥能力保持可用
语言切换 MUST NOT 破坏四机位、速度、音效、城市点选、规划器锁定、`#gift=` 分享、WebGL 降级和减少动效。本轮默认收礼人 MUST 改为中文「欧阳」和英文 `Ouyang`，默认城市 MUST 改为上海。

#### Scenario: 切换语言后仍可锁定优先停靠
- **WHEN** 访客切换界面语言后打开规划器并锁定优先停靠
- **THEN** 地球更新金色信标，并生成可分享的任务链接

#### Scenario: 本轮默认城市仍为 Toronto
- **WHEN** 访客首次打开站点且没有任务链接
- **THEN** 默认优先城市对应上海，而不是 Toronto，并按当前语言显示城市名

#### Scenario: 本轮默认城市为上海
- **WHEN** 访客首次打开站点且没有任务链接
- **THEN** 默认优先城市对应上海，并按当前语言显示城市名

## REMOVED Requirements

### Requirement: 默认收礼人本轮保持 Leo
**Reason**: 默认收礼人已改为中文「欧阳」、英文 `Ouyang`，不再保持 `Leo`。
**Migration**: 使用新要求「默认收礼人按界面语言显示写法」。

### Requirement: 节日问候保持原文
**Reason**: 圣诞问候已全部替换。中国城市问候改为随界面语言显示「恭喜发财」或 `Gong Xi Fa Cai`，其他城市改为当地新年问候。
**Migration**: 使用新要求「节日问候按城市与语言规则显示」。

## ADDED Requirements

### Requirement: 默认收礼人按界面语言显示写法
没有任务链接且尚未锁定时，默认收礼人 MUST 按界面语言显示：中文「欧阳」，英文 `Ouyang`。这是同一名字的两种写法，MUST NOT 译成其他含义。

#### Scenario: 中文界面显示欧阳
- **WHEN** 当前界面语言为中文，且任务仍是默认优先停靠
- **THEN** 优先停靠卡和证书上的收礼人为「欧阳」

#### Scenario: 英文界面显示 Ouyang
- **WHEN** 当前界面语言为英文，且任务仍是默认优先停靠
- **THEN** 优先停靠卡上的收礼人为 `Ouyang`

### Requirement: 节日问候按城市与语言规则显示
北京、上海、香港、台北的问候 MUST 随界面语言切换：中文「恭喜发财」，英文 `Gong Xi Fa Cai`。其他列表城市的新年问候 MUST 保持当地语言原文，MUST NOT 因界面语言改写成中文或英文。

#### Scenario: 中文界面上海显示恭喜发财
- **WHEN** 当前界面语言为中文，访客打开上海的城市详情，且该城不是带寄语的优先停靠
- **THEN** 节日问候为「恭喜发财」

#### Scenario: 英文界面仍显示当地新年问候
- **WHEN** 当前界面语言为英文，访客打开 Paris 的城市详情
- **THEN** 节日问候仍为当地语言的新年问候
