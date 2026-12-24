# localized-export Specification

## Purpose

让除夕官方证书、财神巡航影片叠字和下载文件名跟随当前界面语言，同时保留仪表原文和收礼人原名。中文导出必须使用本地可覆盖中文的字体，并保证证书与影片能力在语言切换后继续可用。

## Requirements

### Requirement: 证书仪式用语随界面语言切换
证书上的标题、导语、优先停靠、礼物清单、签署和印章文字 MUST 随界面语言切换。中文证书 MUST 使用对应中文仪式用语，包括除夕官方证书、财神、已放行、除夕。英文证书 MUST 使用对应英文仪式用语，包括 `God of Wealth` 和 `NEW YEAR'S EVE`。证书 MUST NOT 再出现圣诞老人、北极、Santa Claus、`NORTH POLE`。

#### Scenario: 中文界面预览中文证书
- **WHEN** 当前界面语言为中文，访客打开证书导出
- **THEN** 证书预览显示「除夕」「财神」等中文仪式用语，而不是「圣诞老人」「北极」

#### Scenario: 英文界面预览英文证书
- **WHEN** 当前界面语言为英文，访客打开证书导出
- **THEN** 证书预览显示 `God of Wealth` 和 `NEW YEAR'S EVE`，而不是 `Santa Claus`、`NORTH POLE`

### Requirement: 证书上的任务字段按规则显示
证书上的列表城市显示名 MUST 跟随界面语言。已锁定的收礼人、礼物和寄语 MUST 保持原文。默认收礼人 MUST 在中文证书显示「欧阳」，在英文证书显示 `Ouyang`。

#### Scenario: 中文证书显示中文城市名
- **WHEN** 当前界面语言为中文，默认优先城市为上海
- **THEN** 证书上的优先停靠城市显示为「上海」

#### Scenario: 锁定礼物按原文印上证书
- **WHEN** 访客锁定礼物「手写星图」后导出中文证书
- **THEN** 证书礼物栏显示「手写星图」

### Requirement: 影片叠字跟随界面语言
影片叠字中的指挥中心名和优先停靠说明 MUST 跟随界面语言。影片主题 MUST 称为「财神巡航」或 `God of Wealth Cruise`。`LIVE` 这类仪表原文 MUST 保持原样。

#### Scenario: 中文影片叠字显示中文呼号
- **WHEN** 当前界面语言为中文，访客预览财神巡航影片
- **THEN** 叠字中的指挥中心名为中文品牌显示名

#### Scenario: 影片叠字保留 LIVE
- **WHEN** 当前界面语言为中文，访客预览财神巡航影片
- **THEN** 叠字中的在线指示仍为 `LIVE`

### Requirement: 导出文件名随界面语言切换
中文界面下载的证书文件名 MUST 为「除夕官方证书-欧阳.png」，影片文件名 MUST 为「财神巡航-欧阳.webm」。英文界面 MUST 为 `New-Years-Eve-Certificate-Ouyang.png` 和 `God-of-Wealth-Cruise-Ouyang.webm`。文件名中的收礼人后缀 MUST 使用当前任务的收礼人原文。

#### Scenario: 中文界面下载中文文件名
- **WHEN** 当前界面语言为中文，默认收礼人为欧阳，访客下载证书
- **THEN** 下载文件名为「除夕官方证书-欧阳.png」

#### Scenario: 英文界面下载英文文件名
- **WHEN** 当前界面语言为英文，默认收礼人为 `Ouyang`，访客下载证书
- **THEN** 下载文件名为 `New-Years-Eve-Certificate-Ouyang.png`

### Requirement: 中文导出使用可覆盖中文的字体
中文界面的证书和影片叠字 MUST 使用可覆盖中文的自托管字体。导出前 MUST 保证这些字体已可用于绘制。字体 MUST 来自本地构建产物，MUST NOT 依赖外部字体地址。

#### Scenario: 中文证书导出前字体可用
- **WHEN** 当前界面语言为中文，访客下载证书
- **THEN** 证书上的中文以正式中文字体绘出，而不是空白或缺字

#### Scenario: 构建产物包含本地字体
- **WHEN** 站点完成生产构建
- **THEN** 中文字体文件位于本地产物中，页面不请求外部字体地址

### Requirement: 导出能力保持可用
语言切换 MUST NOT 破坏证书 PNG 导出和 20 秒 WebM 导出。浏览器不支持影片录制时，证书导出 MUST 仍可用。

#### Scenario: 切换语言后仍可导出证书
- **WHEN** 访客切换界面语言后打开导出并下载证书
- **THEN** 系统仍生成可下载的 PNG 证书

#### Scenario: 不支持录像时仍可导出证书
- **WHEN** 浏览器不能录制 WebM，访客打开导出
- **THEN** 影片导出不可用，但证书仍可下载
