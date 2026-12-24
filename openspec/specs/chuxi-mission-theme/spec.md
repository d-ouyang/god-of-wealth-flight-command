# chuxi-mission-theme Specification

## Purpose

让站点以除夕财神送宝为主题展示指挥名称、飞行文案、默认任务和城市问候，并在界面上去掉圣诞、平安夜及相关说法。

## Requirements

### Requirement: 指挥中心使用财神除夕名称
指挥中心 MUST 提供中英两套名称。中文全称 MUST 为「财神除夕指挥中心」，短名 MUST 为「财神」。英文全称 MUST 为 `God of Wealth New Year's Eve Command`，短名 MUST 为 `God of Wealth`。英文 MUST NOT 使用拼音 `Caishen`。

#### Scenario: 中文界面显示财神除夕指挥中心
- **WHEN** 当前界面语言为中文
- **THEN** 顶栏和页面标题显示「财神除夕指挥中心」或短名「财神」

#### Scenario: 英文界面显示 God of Wealth 名称
- **WHEN** 当前界面语言为英文
- **THEN** 顶栏显示 `God of Wealth New Year's Eve Command`，且不出现 `Caishen`

### Requirement: 飞行者文案称为财神
界面上飞行的那位 MUST 称为「财神」或 `God of Wealth`。呼号 MUST 为「财神-01」或 `God of Wealth-01`，并跟随界面语言。飞行形象 MUST 为财神脚下踩金元宝的外形，可见文案 MUST NOT 再称雪橇、驯鹿或 Santa。

#### Scenario: 中文界面显示财神呼号
- **WHEN** 当前界面语言为中文，飞行者出现在地球上
- **THEN** 呼号牌显示「财神-01」

#### Scenario: 英文界面显示 God of Wealth 呼号
- **WHEN** 当前界面语言为英文，飞行者出现在地球上
- **THEN** 呼号牌显示 `God of Wealth-01`

### Requirement: 默认任务改为欧阳与上海
没有任务链接时，默认优先停靠 MUST 使用已确认的个人信息。中文收礼人 MUST 为「欧阳」，英文收礼人 MUST 为 `Ouyang`。默认城市 MUST 为上海，城市码 `SHA`。默认礼物 MUST 为「老婆的冰激凌和念念的玩偶」，默认寄语 MUST 为「今夜月色真美」。礼物和寄语在中英界面 MUST 都保留这两句中文原文。

#### Scenario: 中文首次打开显示欧阳上海
- **WHEN** 访客以中文首次打开站点，且没有任务链接
- **THEN** 默认收礼人为「欧阳」，默认城市显示「上海」，礼物和寄语为上述中文原文

#### Scenario: 英文首次打开显示 Ouyang 与 Shanghai
- **WHEN** 访客以英文首次打开站点，且没有任务链接
- **THEN** 默认收礼人为 `Ouyang`，默认城市显示 `Shanghai`，礼物和寄语仍为上述中文原文

#### Scenario: 未锁定时切换语言只改默认收礼人写法
- **WHEN** 访客尚未锁定规划器，并把界面语言从中文切换到英文
- **THEN** 默认收礼人从「欧阳」变为 `Ouyang`，礼物和寄语仍为中文原文

### Requirement: 上海作为默认优先停靠进入航线
默认优先城市为上海时，飞行清单 MUST 把上海作为优先停靠加入航线。开场全球轨道 MUST 能看到东亚一侧的默认优先停靠。

#### Scenario: 默认清单包含上海优先停靠
- **WHEN** 访客首次打开站点且没有任务链接
- **THEN** 飞行清单中的优先停靠为上海，而不是 Toronto

#### Scenario: 开场能看到上海优先停靠
- **WHEN** 访客首次打开站点且没有任务链接
- **THEN** 全球轨道构图朝向东亚一侧，金色优先信标对应上海

### Requirement: 界面去掉圣诞和平安夜说法
可见界面文案、证书、影片叠字和导出文件名 MUST NOT 再出现圣诞、圣诞老人、平安夜、圣诞快乐、雪橇、驯鹿、胡萝卜、北极、Santa、Christmas、North Pole、`SANTA-01`、`NORTHSTAR`、`Caishen`。原北极机位的可见名称 MUST 改为「中天视角」或 `Zenith View`。

#### Scenario: 中文主界面不再出现圣诞说法
- **WHEN** 当前界面语言为中文，访客查看顶栏、舞台标题、遥测和规划器
- **THEN** 这些位置不出现「圣诞」「平安夜」「雪橇」「驯鹿」「胡萝卜」「北极」

#### Scenario: 中天视角替换北极视角名称
- **WHEN** 当前界面语言为中文
- **THEN** 原北极机位显示为「中天视角」

### Requirement: 遥测改用金元宝说法
遥测中的派送计数 MUST 显示为「已派送元宝」或 `Ingots Delivered`。原胡萝卜储备 MUST 显示为「金元宝储备」或 `Gold Ingot Reserve`。

#### Scenario: 中文遥测显示元宝
- **WHEN** 当前界面语言为中文
- **THEN** 遥测显示「已派送元宝」和「金元宝储备」

#### Scenario: 英文遥测显示 Ingots
- **WHEN** 当前界面语言为英文
- **THEN** 遥测显示 `Ingots Delivered` 和 `Gold Ingot Reserve`

### Requirement: 城市问候改为新年或恭喜发财
北京、上海、香港、台北 MUST 视为中国城市。中国城市在中文界面 MUST 显示「恭喜发财」，在英文界面 MUST 显示 `Gong Xi Fa Cai`。其他列表城市 MUST 显示当地语言的新年问候，MUST NOT 再显示圣诞问候。自定义城市问候占位在中文界面 MUST 为「恭喜发财」，在英文界面 MUST 为 `Happy New Year`。

#### Scenario: 中文界面上海显示恭喜发财
- **WHEN** 当前界面语言为中文，访客打开上海的城市详情，且该城不是带寄语的优先停靠
- **THEN** 问候显示「恭喜发财」

#### Scenario: 英文界面上海显示 Gong Xi Fa Cai
- **WHEN** 当前界面语言为英文，访客打开上海的城市详情，且该城不是带寄语的优先停靠
- **THEN** 问候显示 `Gong Xi Fa Cai`

#### Scenario: 巴黎显示当地新年问候
- **WHEN** 访客打开 Paris 的城市详情
- **THEN** 节日问候为当地语言的新年问候，而不是 `Joyeux Noël!`

#### Scenario: 中文自定义城市占位为恭喜发财
- **WHEN** 当前界面语言为中文，访客查看已锁定的自定义城市
- **THEN** 问候占位为「恭喜发财」
