# Spec Delta

## Purpose

扩展既有本地化导出能力：证书画稿增加一行实时遥测摘要，财神巡航影片叠字显示下一站、ETA 与已派送元宝，并让录制起止播放已有号角音效。所有新增信息 MUST 复用预置中英文案键与共享遥测 store，MUST NOT 改变 `downloadName()`、`filmSeconds`、`frameRate`、`saveCertificate()` 与 `interceptFilm()` 的既有契约。

## ADDED Requirements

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
