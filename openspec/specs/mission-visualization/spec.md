# mission-visualization Specification

## Purpose

规定财神除夕任务舞台在飞行素材、中天镜头、雷达扇区和极光氛围上的可观察行为，确保视觉收尾后仍保持现有指挥中心能力，并让 WebGL 与 Canvas 降级路径给出一致体验。

## Requirements

### Requirement: 本地财神飞行素材满足体积与尺寸预算

系统 MUST 使用本地打包的财神飞行素材，MUST 保持透明底、红袍财神和脚下金元宝可见。素材长边 MUST 在 256px 到 320px 之间，文件体积 MUST 小于 180KB。PNG 或带透明通道的 WebP 均可，MUST NOT 使用外部图片地址。

#### Scenario: 素材预算满足要求
- **WHEN** 构建产物包含财神飞行素材
- **THEN** 素材文件存在、可本地读取、长边在 256px 到 320px 之间且小于 180KB

#### Scenario: 素材主体保持财神造型
- **WHEN** 访客查看地球上的飞行形象
- **THEN** 可见形象为透明底的红袍财神踩金元宝

### Requirement: 飞行素材保持现有绘制盒与航向翻转

系统 MUST 保持飞行素材的现有绘制盒，高度 MUST 为 58，宽度 MUST 大于 50 且小于 70。素材默认朝右，向左飞行时 MUST 水平翻转。路线推进、轻晃、追焦放大、金色尾迹和呼号牌 MUST 保持不变。

#### Scenario: 绘制盒保持不变
- **WHEN** 应用绘制财神飞行素材
- **THEN** 绘制盒高度为 58，宽度大于 50 且小于 70

#### Scenario: 向左飞行时翻转
- **WHEN** 飞行方向为向左
- **THEN** 财神素材相对航向水平翻转，且尾迹和呼号牌继续显示

### Requirement: 中天视角俯视当前优先停靠城市

「中天视角」MUST 俯视当前优先停靠城市上空，MUST NOT 固定看向北极点附近。默认上海任务下，镜头纬度 MUST 明显低于 70，经度 MUST 落在东亚范围。镜头 MUST 保留约 1.25 秒平滑转向、拖拽后返回全球轨道以及现有缩放行为。

#### Scenario: 默认上海使用中天视角
- **WHEN** 访客在默认上海任务下切换到「中天视角」
- **THEN** 镜头目标纬度低于 70，经度位于东亚，且不再使用北极点坐标

#### Scenario: 自定义优先停靠更新中天目标
- **WHEN** 访客锁定新的优先停靠城市后切换到「中天视角」
- **THEN** 镜头目标对应该城市，并保持既有平滑转向和缩放

### Requirement: CRT 雷达默认显示东亚扇区

CRT 雷达底图 MUST 使用现有地理矢量显示东亚扇区，默认任务下 MUST 能看到中国东部和上海附近岸线。雷达 MUST 保留 CRT 扫描、距离圈、方位字、`500 NM`、约 40fps 和减少动效时的静止帧。中文方位 MUST 为「北/东/南/西」，英文方位 MUST 为 `N/E/S/W`。

#### Scenario: 默认雷达显示东亚岸线
- **WHEN** 访客首次打开默认上海任务
- **THEN** 右侧雷达底图显示东亚扇区，而不是北大西洋扇区

#### Scenario: 切换界面语言更新雷达方位
- **WHEN** 访客在中文和英文之间切换
- **THEN** 雷达方位在「北/东/南/西」与 `N/E/S/W` 之间切换，扫描与距离圈保持可用

### Requirement: 极光氛围使用除夕暖金与暗红主色

系统 MUST 保留极光冠和极光帷幕图层，但其主色 MUST 从圣诞青绿 / 冷蓝调整为暖金和暗红。主色 MUST 接近 `#FBBF24`、`#F5C451`、`#C8922A`，可保留少量冷色作为夜空层次。WebGL 与 Canvas 降级路径 MUST 使用一致的色板。

#### Scenario: WebGL 极光使用暖金暗红
- **WHEN** 支持 WebGL2 的浏览器渲染极光冠
- **THEN** 极光主色偏暖金和暗红，不再以圣诞青绿或冷蓝作为主色

#### Scenario: Canvas 极光与 WebGL 一致
- **WHEN** 浏览器回退到 Canvas2D 地球
- **THEN** 极光帷幕使用与 WebGL 一致的暖金 / 暗红色板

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

### Requirement: 证书中文长文本不溢出

证书中的中文指挥名称、收礼人、城市名、礼物清单与仪式用语 MUST 在 2400×1600 画稿内排版，不越出边框或印章区域。超过可用宽度或行数的文本 MUST 自动换行或省略，不得只依赖画布横向压缩或截断半字。

#### Scenario: 长礼物清单分行显示
- **WHEN** 访客锁定一段超过单行宽度的中文礼物清单并导出中文证书
- **THEN** 礼物清单在证书礼物栏内分行显示，超长部分以省略号收尾且不越出边框

#### Scenario: 长收礼人与城市名完整可读
- **WHEN** 访客锁定较长中文收礼人姓名或自定义城市名并导出中文证书
- **THEN** 对应文字在证书内缩放或省略到可用宽度内，不出现半字裁切或压盖印章

### Requirement: 静止镜头下 WebGL 极光冠持续缓慢流动

系统 MUST 在镜头静止且未开启减少动效时，仍按量化时间推进 WebGL 极光冠的 `uTime` 并持续重绘，使 `earth.material.uniforms.uTime` 与 `lights.material.uniforms.uTime` 随时间更新。量化更新节奏 MUST 为每秒 8 至 12 次，MUST NOT 在每个 `requestAnimationFrame` 都重绘整个 WebGL 场景。镜头视角、半径或移动状态变化时 MUST 立即按新缓存键重绘，MUST NOT 因时间量化而延迟。

#### Scenario: 镜头静止时极光冠仍在流动
- **WHEN** 未开启减少动效且镜头保持静止（`moving = false`）并持续推进 `time`
- **THEN** 渲染缓存键随量化时间变化，WebGL `uTime` 得到更新，极光冠持续缓慢流动

#### Scenario: 量化时间控制重绘频率
- **WHEN** 时间在同一量化步长内推进，或跨过一个量化步长
- **THEN** 同一量化步长内缓存键保持不变，跨步后缓存键变化，静止镜头的 WebGL 重绘频率不超过每秒 12 次

#### Scenario: 视角、半径或移动状态变化立即重绘
- **WHEN** 相机视角、半径或移动状态发生变化而时间保持不变
- **THEN** 渲染缓存键变化并立即触发重绘

### Requirement: 减少动效与 Canvas2D 降级保持静止帧和渲染预算

`prefers-reduced-motion: reduce` 下引擎传入的 `time` MUST 固定为 0，此时渲染缓存键 MUST 恒定，WebGL 场景 MUST 继续输出完全静止帧。WebGL `pixelRatio` 上限 MUST 仍为 `Math.min(window.devicePixelRatio, 1.5)`；Canvas2D 降级路径 MUST NOT 因时间量化增加额外重绘或改变绘制结果。

#### Scenario: 减少动效下输出完全静止帧
- **WHEN** `prefers-reduced-motion: reduce` 生效且引擎传入 `time = 0`
- **THEN** 渲染缓存键恒定，WebGL `uTime` 与画面不随时间变化，页面保持完全静止帧

#### Scenario: Canvas2D 降级与像素比上限不变
- **WHEN** 浏览器不支持 WebGL2，或设备像素比高于 1.5
- **THEN** Canvas2D 降级路径仅按视角、半径和移动状态重绘，WebGL `pixelRatio` 不超过 1.5
