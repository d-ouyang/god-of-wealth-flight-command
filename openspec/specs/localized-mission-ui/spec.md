# localized-mission-ui Specification

## Purpose

让指挥界面、城市信息、地球标签和雷达方位按当前界面语言展示，同时保留不该翻译的名字、问候和仪表原文。

## Requirements

### Requirement: 品牌显示名随界面语言切换
现有默认呼号 MUST 提供中英两套品牌显示名。中文 MUST 为「北极星飞行指挥中心」和「北极星」。英文 MUST 为 `Northstar Flight Command` 和 `Northstar`。

#### Scenario: 中文界面显示中文呼号
- **WHEN** 当前界面语言为中文
- **THEN** 顶栏显示「北极星」及「飞行指挥中心」对应的中文品牌显示名

#### Scenario: 英文界面显示英文呼号
- **WHEN** 当前界面语言为英文
- **THEN** 顶栏显示 `Northstar Flight Command`

### Requirement: 默认收礼人本轮保持 Leo
默认收礼人在本轮 MUST 仍为 `Leo`。中英文界面 MUST 都显示 `Leo`，MUST NOT 将其翻译成人名以外的词。

#### Scenario: 中文界面仍显示 Leo
- **WHEN** 当前界面语言为中文，且任务仍是默认优先停靠
- **THEN** 优先停靠卡和证书上的收礼人为 `Leo`

#### Scenario: 英文界面显示 Leo
- **WHEN** 当前界面语言为英文，且任务仍是默认优先停靠
- **THEN** 优先停靠卡上的收礼人为 `Leo`

### Requirement: 未锁定默认任务文案随语言切换
访客尚未锁定规划器时，默认礼物和默认寄语 MUST 随界面语言切换。英文礼物 MUST 为 `Wooden Astronomy Telescope & Cocoa Kit`，英文寄语 MUST 为 `Look for a golden trail in the sky. Merry Christmas!`。中文礼物 MUST 为「木质天文望远镜与热可可礼盒」，中文寄语 MUST 为「抬头寻找天上的金色轨迹。圣诞快乐！」。

#### Scenario: 中文默认任务显示中文礼物
- **WHEN** 访客首次以中文打开站点，且尚未锁定规划器
- **THEN** 默认礼物为「木质天文望远镜与热可可礼盒」

#### Scenario: 未锁定时切换语言更新默认寄语
- **WHEN** 访客尚未锁定规划器，并把界面语言从中文切换到英文
- **THEN** 默认寄语变为 `Look for a golden trail in the sky. Merry Christmas!`

### Requirement: 已锁定用户填写内容保持原文
访客一旦锁定任务，收礼人、礼物、寄语和自定义城市名 MUST 成为用户填写内容。之后切换界面语言 MUST NOT 改写这些原文。

#### Scenario: 锁定后礼物不随语言改写
- **WHEN** 访客锁定礼物「手写星图」，随后把界面语言切换为英文
- **THEN** 任务中的礼物仍为「手写星图」

#### Scenario: 自定义城市名保持原文
- **WHEN** 访客锁定自定义城市「海边小镇」，随后切换界面语言
- **THEN** 该城市名仍显示「海边小镇」

### Requirement: 列表城市信息随界面语言切换
全部 60 座列表城市 MUST 提供中英两套城市显示名、国家显示名和天气描述。列表城市即使已经锁定为优先停靠，这些显示信息 MUST 仍跟随界面语言。

#### Scenario: 中文界面显示中文城市名
- **WHEN** 当前界面语言为中文，默认优先城市为 Toronto
- **THEN** 优先停靠卡和地球标签中的城市显示名为「多伦多」

#### Scenario: 锁定后城市名仍跟语言走
- **WHEN** 访客锁定列表城市 Toronto，随后把界面语言从中文切换到英文
- **THEN** 城市显示名从「多伦多」变为 `Toronto`

### Requirement: 节日问候保持原文
当地节日问候 MUST 保持原文，MUST NOT 因界面语言改写成中文或英文。

#### Scenario: 中文界面仍显示当地问候
- **WHEN** 当前界面语言为中文，访客打开 Reykjavik 的城市详情
- **THEN** 节日问候仍为 `Gleðileg jól!`

#### Scenario: 英文界面仍显示当地问候
- **WHEN** 当前界面语言为英文，访客打开 Paris 的城市详情
- **THEN** 节日问候仍为 `Joyeux Noël!`

### Requirement: 自定义城市占位随语言切换
自定义城市的国家、天气和问候占位 MUST 随界面语言切换。中文问候占位 MUST 为「圣诞快乐！」。

#### Scenario: 中文自定义城市显示中文占位
- **WHEN** 当前界面语言为中文，访客查看已锁定的自定义城市
- **THEN** 问候占位为「圣诞快乐！」

#### Scenario: 英文自定义城市显示英文占位
- **WHEN** 当前界面语言为英文，访客查看已锁定的自定义城市
- **THEN** 问候占位为 `Merry Christmas!`

### Requirement: 城市列表按当前语言排序
规划器城市列表在中文界面 MUST 按中文城市显示名排序，在英文界面 MUST 按英文城市显示名排序。

#### Scenario: 中文列表按中文名排序
- **WHEN** 当前界面语言为中文，访客打开规划器城市列表
- **THEN** 列表按中文城市显示名排序

#### Scenario: 英文列表按英文名排序
- **WHEN** 当前界面语言为英文，访客打开规划器城市列表
- **THEN** 列表按英文城市显示名排序

### Requirement: 地球标签和雷达方位随语言切换
地球上的城市标签和优先信标标签 MUST 跟随界面语言。默认任务下，英文优先信标标签 MUST 为 `Toronto · FOR LEO`，中文 MUST 为「多伦多 · 致 LEO」。雷达方位在中文界面 MUST 为「北/东/南/西」，在英文界面 MUST 为 `N/E/S/W`。

#### Scenario: 中文优先信标
- **WHEN** 当前界面语言为中文，默认优先停靠可见
- **THEN** 金色信标标签为「多伦多 · 致 LEO」

#### Scenario: 中文雷达方位
- **WHEN** 当前界面语言为中文
- **THEN** 雷达屏方位显示「北」「东」「南」「西」

### Requirement: 仪表原文保持不翻译
数字分组以及 `Mach`、`ETA`、`LIVE`、`SANTA-01`、`ft`、`NM` MUST 保持原样，MUST NOT 随界面语言改写。其余 HUD 说明文字 MUST 随界面语言切换。

#### Scenario: 中文界面保留仪表原文
- **WHEN** 当前界面语言为中文
- **THEN** 速度单位仍显示 `Mach`，礼物计数仍使用 `2,418,920,410` 这类数字分组

#### Scenario: 中文界面翻译 HUD 说明
- **WHEN** 当前界面语言为中文
- **THEN** 「Gifts Delivered」「Next Waypoint」等说明文字显示为对应中文

### Requirement: 移除页脚署名
界面 MUST 移除页脚署名 `Template by VibeFather` 及其链接。本轮 MUST NOT 用其他页脚替换它。

#### Scenario: 页面不再显示模板署名
- **WHEN** 访客打开站点
- **THEN** 页面上不出现 `Template by VibeFather`

#### Scenario: 遥测栏底部不再保留署名链接
- **WHEN** 访客查看遥测栏底部
- **THEN** 那里没有指向模板来源的署名链接

### Requirement: 既有指挥能力保持可用
语言切换 MUST NOT 破坏四机位、速度、音效、城市点选、规划器锁定、`#gift=` 分享、WebGL 降级和减少动效。本轮 MUST NOT 把默认收礼人改为「欧阳」，MUST NOT 替换默认城市或指挥中心为新的个人信息。

#### Scenario: 切换语言后仍可锁定优先停靠
- **WHEN** 访客切换界面语言后打开规划器并锁定优先停靠
- **THEN** 地球更新金色信标，并生成可分享的任务链接

#### Scenario: 本轮默认城市仍为 Toronto
- **WHEN** 访客首次打开站点且没有任务链接
- **THEN** 默认优先城市仍对应 Toronto，只是按当前语言显示城市名
