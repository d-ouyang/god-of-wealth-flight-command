# radar-controls Specification

## Purpose

规定财神除夕指挥中心 CRT 雷达屏的距离档与扇区交互行为，确保访客可以在东亚、北大西洋与全球之间切换地理取样范围，并在 500 NM、1000 NM、2000 NM 之间调整距离圈刻度，同时完整保留既有 CRT 扫描、方位字、中英双语、约 40fps 动画、减少动效静止帧及 390px 窄屏布局。

## ADDED Requirements

### Requirement: 雷达屏提供紧凑的距离档与扇区控件

系统 MUST 在雷达屏区域内提供两组紧凑按钮，分别对应共享文案 `messages.content.hud.rangeOptions`（`500 NM / 1000 NM / 2000 NM` 或 `500 NM / 1000 NM / 2000 NM`）与 `messages.content.hud.sectors`（`东亚 / 北大西洋 / 全球` 或 `East Asia / North Atlantic / Global`）。控件按钮 MUST 使用当前界面语言文案，MUST 通过 `aria-pressed` 标明当前选中项，并 SHALL 只作用于雷达区域，不得改变顶栏高度、全局按钮尺寸或 390px 窄屏横向布局。

#### Scenario: 默认档位与文案

- **WHEN** 访客首次打开默认上海任务，界面分别为中文与英文
- **THEN** 距离档默认选中 `500 NM`、扇区默认选中 `东亚` / `East Asia`，所有按钮文案来自共享文案键且选中按钮 `aria-pressed="true"`

#### Scenario: 390px 窄屏不溢出

- **WHEN** 浏览器视口宽度为 390px
- **THEN** 雷达控件完整留在雷达区域内，页面无横向溢出，顶栏高度与全局按钮尺寸不变

### Requirement: 距离档改变距离圈间距与角标文字

系统 MUST 提供可测试纯函数 `radarRange(index = 0)`，默认返回 `500 NM`，索引 `0 / 1 / 2` 分别对应 `500 / 1000 / 2000` 海里。距离档 SHALL 按每圈 125 NM 改变距离圈像素间距：4 / 8 / 16 圈（半径 `r` 对应 `pitch = r / 4`、`r / 8`、`r / 16`），并 MUST 同步更新雷达角标文字为所选距离档。网格线间距 MUST 与距离圈一致。

#### Scenario: 切换距离档更新刻度与角标

- **WHEN** 访客在雷达控件中依次选择 `500 NM`、`1000 NM`、`2000 NM`
- **THEN** 距离圈与网格按 `r / 4`、`r / 8`、`r / 16` 排列，左下角角标依次显示 `500 NM`、`1000 NM`、`2000 NM`

#### Scenario: 距离档纯函数默认行为

- **WHEN** 不传参数调用 `radarRange()`
- **THEN** 返回 500 海里档位，且三档的圈数依次为 4、8、16

### Requirement: 扇区改变地理矢量取样中心与经度跨度

系统 MUST 将 `radarSector(index = 0)` 扩展为接收扇区索引的纯函数，默认索引 0 返回东亚 `{ lat: 31, lng: 121, longitudeSpan: 120 }`；索引 1 返回北大西洋 `{ lat: 45, lng: -40, longitudeSpan: 120 }`；索引 2 返回全球 `{ lat: 20, lng: 0, longitudeSpan: 360 }`。`radarMapOffset(index = 0)` MUST 使用所选扇区并沿用现有南纬为正的 `-4096 * 4 * (90 + lat) / 360` 投影约定；海岸线 MUST 继续从现有 `geography.json` 按所选 `longitudeSpan` 取样。

#### Scenario: 默认东亚扇区与上海岸线

- **WHEN** 访客未切换扇区并查看雷达底图
- **THEN** `radarSector()` 对应东亚中心 `{ lat: 31, lng: 121 }`、`longitudeSpan: 120`，且上海位于扇区内

#### Scenario: 切换北大西洋与全球扇区

- **WHEN** 访客依次选择北大西洋与全球
- **THEN** 雷达矢量取样中心分别变为 `{ lat: 45, lng: -40, longitudeSpan: 120 }` 与 `{ lat: 20, lng: 0, longitudeSpan: 360 }`，且 `radarMapOffset()` 随扇区更新并保持南纬为正的投影公式

### Requirement: 切换控件后保留 CRT 效果与动效约束

系统 MUST 在距离档与扇区切换后继续绘制 CRT 扫描、距离圈、方位字（中文「北/东/南/西」、英文 `N/E/S/W`）与信号点；动画 MUST 保持约 40fps 节流，在 `prefers-reduced-motion` 下 MUST 只绘制静止帧而不启动动画循环。

#### Scenario: 切换后方位字随语言更新

- **WHEN** 访客切换扇区或距离档后再切换中英文界面
- **THEN** 方位字在「北/东/南/西」与 `N/E/S/W` 之间切换，扫描、距离圈和控件继续可用

#### Scenario: 减少动效时保持静止帧

- **WHEN** 浏览器开启 `prefers-reduced-motion: reduce` 且访客切换距离档或扇区
- **THEN** 雷达重绘对应底图与刻度后停在静止帧，不启动 `requestAnimationFrame` 动画循环
