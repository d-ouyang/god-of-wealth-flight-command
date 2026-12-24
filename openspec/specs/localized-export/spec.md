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

### Requirement: 证书画稿显示遥测摘要

`drawCertificate()` MUST 从 `getMissionStats()` 读取 `gifts`、`reserve` 与 `recentDeliveries()`，并在画稿底部增加一行遥测摘要，使用 `exportContent.statsGifts`、`statsReserve`、`statsRecent` 文案，`gifts` MUST 以 `en-US` 千分位显示、`reserve` MUST 以百分比显示。现有调用方 MUST NOT 需要改签名或传参。

#### Scenario: 中文证书带遥测摘要
- **WHEN** 中文界面预览或下载证书
- **THEN** 画稿出现「已派送元宝」「金元宝储备」与格式化数值，既有仪式用语与签署不受影响

#### Scenario: 遥测随共享 store 变化
- **WHEN** 共享统计 store 的已派送元宝增加后再打开证书预览
- **THEN** 摘要数值与 `getMissionStats()` 一致，而不是硬编码基准值

### Requirement: 影片叠字携带动态任务信息

`previewFilm()` MUST 保持现有调用兼容并接受可选 `frame` 与 `stats` 参数，在叠字中显示下一站、`ETA` 与已派送元宝；`stats` 缺省时 MUST 从 `getMissionStats()` 读取。叠字 MUST 继续跟随界面语言并保留 `LIVE` 等仪表原文，`filmSeconds`、`frameRate`、`filmType()` 与 `interceptFilm()` 录制流程 MUST NOT 改变。

#### Scenario: 传入帧与遥测
- **WHEN** 以带 `frame` 与 `stats` 的可选参数预览影片
- **THEN** 叠字出现下一站城市、`ETA` 计时与 `en-US` 千分位元宝数

#### Scenario: 既有调用不受影响
- **WHEN** 现有代码仅传入四个原有参数调用 `previewFilm()`
- **THEN** 叠字仍正常绘制并额外显示共享 store 的已派送元宝，不抛异常

### Requirement: 录制起止播放号角音效

`ExportModal` MUST 用现有 `audio` prop 在 `interceptFilm()` 录制开始与成功结束时调用 `fanfare()`，MUST NOT 新增组件 props 或改动录制时长、进度条与失败提示。

#### Scenario: 录制完成
- **WHEN** 访客开始录制 20 秒影片并等到影片就绪
- **THEN** 开始与结束时各有一次号角音效，进度条与错误提示行为保持原样
