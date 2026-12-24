---
name: "God of Wealth New Year's Eve Command"
colors:
  orbital_void: "#040A12"
  tactical_slate: "#0B1826"
  radar_emerald: "#34F5A4"
  beacon_red: "#F43F5E"
  priority_gold: "#FBBF24"
  aurora_gold: "#F5C451"
  aurora_ochre: "#C8922A"
  aurora_crimson: "#8C2F39"
  atmosphere_cyan: "#60A5FA"
  instrument_white: "#EDF6FF"
typography:
  mission_command_header_city_waypoint_banners_certificate_titles: { family: "Space Grotesk / Noto Sans SC", weights: [500, 600, 700] }
  drawer_controls_manifest_cards_priority_stop_editor: { family: "Inter / Noto Sans SC", weights: [400, 500, 600] }
  live_gifts_counter_mach_speed_lat_lng_coordinates_radar_readouts: { family: "JetBrains Mono / Noto Sans SC", weights: [400, 500, 600] }
spacing: "Full-bleed 1440x900 aerospace tracking center: crisp 50px top command bar, dominant interactive 3D Night-Earth Globe viewport, translucent right Telemetry Strip with mini CRT Radar Scope, live Ingots Delivered counter, God of Wealth Mach/Altitude, Next Waypoint and Priority Stop card. On 390x844, the globe stacks above compact telemetry cards."
radius: "Aerospace instrumentation: 6px chamfered-feel bordered panels, 10px glass cards, 999px transponder status pills."
---

# 财神除夕飞行指挥中心 — Design System

## 主题

当前产品是除夕财神主题的复古航天测控中心。界面保留深空、雷达绿、信标红、优先金和仪表白形成的仪器感，同时用红袍财神、金元宝、暖金极光和暗红层次替换原圣诞模板的视觉符号。

可见文案使用「财神除夕指挥中心 / 财神」与 `God of Wealth New Year's Eve Command / God of Wealth`。内部代码标识可以继续沿用历史名称，但不作为可见产品语言。

## Colors

- **Orbital Void** `#040A12` — 深空背景和地球外框
- **Tactical Slate** `#0B1826` — 遥测卡、雷达边框和清单抽屉
- **Radar Emerald** `#34F5A4` — CRT 扫描、活跃航线和在线仪表
- **Beacon Red** `#F43F5E` — 信标红、实时拦截指示和关键警示
- **Priority Gold** `#FBBF24` — 优先停靠信标、城市灯火、证书印章和主要极光暖色
- **Aurora Gold** `#F5C451` — 极光冠与帷幕的浅金高光
- **Aurora Ochre** `#C8922A` — 极光暖金过渡色
- **Aurora Crimson** `#8C2F39` — 极光暗红底层和除夕氛围
- **Atmosphere Cyan** `#60A5FA` — 大气边缘与少量夜空冷色层次
- **Instrument White** `#EDF6FF` — 仪表读数、城市标签和清晰正文
- **Collection Teal** `#8FE3C2` — 「全球搜刮」读数、收取脉冲与收取记录标记

## Typography

- **指挥顶栏、城市航点横幅、证书标题** — 英文 Space Grotesk，中文 Noto Sans SC，weights 500/600/700，全部本地打包
- **抽屉控件、清单卡片、规划器** — 英文 Inter，中文 Noto Sans SC，weights 400/500/600
- **礼物计数、马赫、经纬度、雷达读数** — 英文 JetBrains Mono，中文 Noto Sans SC，weights 400/500/600
- `Mach`、`ETA`、`LIVE`、`ft`、`NM` 等仪表原文保持不翻译

## 布局与形状

- 1440×900：约 50px 顶栏、全屏夜地球、右侧约 296px 遥测栏
- 顶栏保留四机位、`1x/2x/3x`（倍率 3/6/9）、音效、规划器、导出和 `中文 / EN`
- 390×844：地球在上，机位条叠在地球底部，遥测改为下方紧凑卡片
- 面板采用 6px 仪器边框、10px 玻璃卡片和 999px 状态胶囊
- 中英切换只改字体和文案，不改变顶栏高度与共用布局尺寸

## Motion

- 财神沿大圆航线连续飞行，带金色尾迹、轻晃和追焦放大
- 切换机位约 1.25 秒平滑转向；拖拽后返回全球轨道
- 进入中国区域自动切到追焦并放大到 1.9x，离开 1.5° 滞回后恢复；用户手动切机位 / 拖拽 / 缩放后本轮不再自动接管
- 音效默认静音，开启后使用本地合成的除夕锣鼓、鼓点与鞭炮质感，保留影片录音音轨；飞抵中国区域城市播放鞭炮 + 小锣投放音效，飞抵区域外城市播放金属铜钱收取音效
- CRT 雷达保持扫描光束、距离圈、方位字和约 40fps 动效
- 减少动效时降低循环频率，雷达停在静止帧，镜头瞬切

## Imagery

- 程序化 Three.js 夜地球：大陆、湖泊、国界、城市灯火、南北极冰盖
- 本地透明底红袍财神踩金元宝飞行素材，默认朝右，向左飞时水平翻转
- 自定义 GLSL 大气边缘与暖金 / 暗红极光冠
- Canvas2D 极光帷幕与 WebGL 使用一致色板
- Canvas2D CRT 雷达使用现有地理矢量显示东亚扇区
- 证书和影片使用本地中文字体绘制

## Tone

精确、克制、带除夕暖意。雷达绿和仪表白维持测控中心的理性感，优先金、财神红袍和暖金 / 暗红极光负责节日氛围。界面不再使用圣诞老人、雪橇、驯鹿、胡萝卜、北极或 Santa 等可见说法。

## License

CC BY-NC 4.0，非商用。页脚模板署名已从界面移除。
