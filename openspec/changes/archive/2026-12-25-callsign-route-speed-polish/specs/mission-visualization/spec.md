# Spec Delta

## Purpose

修订视觉能力中与呼号和速度档相关的描述：速度档改为 `1x/2x/3x`（倍率 3/6/9），呼号示例改为「财神爷 / God of Wealth」。

## MODIFIED Requirements

### Requirement: 视觉收尾保持既有指挥能力

本轮视觉改变 MUST NOT 破坏四机位、速度 `1x/2x/3x`（倍率 3/6/9）、音效开关、城市点选、规划器锁定、`#gift=` 分享、证书预览、影片预览和 Canvas 降级。HUD MUST 继续显示任务耗时，MUST NOT 显示真实日历年份或 UTC 日期。

#### Scenario: 四机位与任务能力仍可用
- **WHEN** 访客完成视觉收尾后的页面切换机位、速度、语言并打开规划器和导出预览
- **THEN** 四机位、任务锁定、分享和导出预览继续可用

#### Scenario: Canvas 降级仍可操作
- **WHEN** 浏览器没有 WebGL2
- **THEN** 页面继续显示可交互的 Canvas2D 地球，并显示暖金 / 暗红极光帷幕

### Requirement: 小屏 Canvas 标签不出界

地球舞台上的城市标签、金色优先停靠标签和财神呼号牌在 390px 等窄舞台下 MUST 完整留在画布内，不得被左右边界裁切。长城市名或长收礼人姓名 MUST 先按小屏规则缩短，必要时再缩字号，中文与英文界面均适用。

#### Scenario: 390px 舞台呼号牌完整可见
- **WHEN** 浏览器视口为 390px 且显示「财神爷」或 `God of Wealth` 呼号牌
- **THEN** 呼号牌完整落在舞台画布内，左右不裁切

#### Scenario: 390px 舞台优先信标标签完整可见
- **WHEN** 视口为 390px 且默认上海「致 欧阳」或英文 `Shanghai · FOR OUYANG` 信标标签可见
- **THEN** 标签完整落在舞台画布内，长收礼人姓名按小屏规则缩短
