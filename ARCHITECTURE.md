# 财神除夕飞行指挥中心 — 项目架构文档

本文档根据源码拆解与本地运行核对整理，覆盖项目定位、技术栈、目录结构、运行时架构、功能清单、写死配置、设计规范，以及后续改成个人站点时的修改入口。

- 项目路径：`/Users/ouyangding/Downloads/santa-global-flight-radar-command`
- 当前分支：`feat/god-of-wealth-flight`
- 当前语言：默认中文，可切换英文；语言偏好记在浏览器本地
- 当前默认主题：财神除夕指挥中心 / God of Wealth New Year's Eve Command / 欧阳 / 上海
- 文档用途：先把项目结构和功能固定下来，再按个人信息和目标样式改源码

---

## 1. 项目定位

这是一套纯前端的 Three.js 3D 互动站点，模拟财神在除夕沿地球航线派送。打开页面后可见：

- 发光夜地球、金色城市灯火、极地极光
- 沿大圆航线飞行的飞行器与星尘尾迹
- 右侧航天测控风格遥测 HUD 与 CRT 雷达屏
- 可定制的金色优先停靠站
- 可分享的 `#gift=` 任务链接
- 除夕官方证书 PNG、20 秒财神巡航 WebM 与竖版分享海报

产品气质仍是「复古航天测控中心」：深空底、荧光绿雷达、金色城市灯火。可见文案、飞行形象和品牌图标已完成除夕财神主题；飞行形象为本地透明底的红袍财神踩金元宝素材 `src/assets/caishen-flight.png`，当前尺寸 309×320、约 137KB。

| 项 | 内容 |
|---|---|
| 产品形态 | 单页 3D 互动站点 |
| 运行方式 | 无后端、无外部 API、无账号、无本地持久化数据库 |
| 状态保存 | URL hash：`#gift=`；界面语言偏好：`localStorage` 键 `santa.locale` |
| 构建产物 | `npm run build` 生成静态 `dist/` |
| 托管方式 | 静态文件即可，`vite.config.ts` 使用 `base: './'` |
| 许可证 | VibeFather 模板，CC BY-NC 4.0（非商用） |
| 页脚署名 | 已移除，本轮不保留模板署名 |

默认变量：

| 变量 | 当前默认值 | 作用 |
|---|---|---|
| 指挥中心呼号 | 中文「财神除夕指挥中心」/ 英文 `God of Wealth New Year's Eve Command` | 顶栏、页面标题、证书、影片叠字 |
| 短名 | 中文「财神」/ 英文 `God of Wealth` | 顶栏品牌短名 |
| 收礼人 | 中文「欧阳」/ 英文 `Ouyang` | 金色信标、优先停靠卡、证书 |
| 优先城市 | 上海 `SHA` | 金色信标、默认航线插入点 |
| 礼物清单 | 「老婆的冰激凌和念念的玩偶」 | 中英界面都保留这句中文原文 |
| 调度寄语 | 「今夜月色真美」 | 中英界面都保留这句中文原文 |
| 飞行呼号 | 中文「财神爷」/ 英文 `God of Wealth` | 地球上的飞行器标签 |
| 雷达识别码 | 中文「财神」/ 英文 `GOD OF WEALTH` | HUD 文案字段，当前界面未单独突出展示 |

---

## 2. 技术栈

| 类别 | 选型 |
|---|---|
| 框架 | Vite 5 + React 18 + TypeScript |
| 样式 | Tailwind CSS 3.4 + 手写 CSS（`src/style.css`、`planner.css`、`export.css`） |
| 3D | `three`、`@types/three`，含 `OrbitControls` |
| 图标 | `lucide-react` |
| 字体 | `@fontsource/space-grotesk` 500/600/700、`@fontsource/inter` 400/500/600、`@fontsource/jetbrains-mono` 400/500/600、`@fontsource/noto-sans-sc` 400/500/600/700 |
| 字体范围 | 英文使用 Latin 子集；中文使用本地打包的 Noto Sans SC 简体中文字体 |
| 构建 | `tsc --noEmit && vite build`，`sourcemap: false`，`three` 独立 vendor chunk |
| 音频 | 浏览器 Web Audio API，现场合成，无音频文件 |
| 导出 | Canvas PNG + `MediaRecorder` WebM |

本地命令：

```bash
npm install
npm run dev      # 本地预览，默认 http://localhost:5173/
npm test         # Vitest 单元测试
npm run test:e2e # Playwright 多视口与减少动效验收
npm run build    # 生产构建到 dist/
npm run preview  # 预览构建结果
```

仓库当前是 Git 仓库，基线分支为 `feat/god-of-wealth-flight`。项目使用 Vitest，当前有 40 个测试文件、181 项测试；另有 `npm run test:e2e` 的 Playwright 自动化验收，覆盖 `1440×900`、`1920×1080`、`390×844` 和 `prefers-reduced-motion: reduce`。

---

## 3. 目录结构

```
santa-global-flight-radar-command/
├── index.html                      入口页，标题与 favicon
├── gold-ingot.svg                  金元宝品牌图标
├── package.json                    依赖与脚本
├── vite.config.ts                  base './'、关闭 sourcemap、拆分 three
├── tsconfig.json
├── tailwind.config.cjs             设计色 token
├── postcss.config.cjs
├── prompt.md                       英文原版生成提示词
├── DESIGN.md                       英文设计系统
├── README.md
├── LICENSE.md
├── ARCHITECTURE.md                 本架构文档
└── src/
    ├── main.tsx                    字体打包、挂载 React、设置 document.title
    ├── App.tsx                     总控：机位、速度、音效、弹窗、分享、优先站
    ├── content.ts                  全部界面文案、默认任务、城市问候与天气
    ├── style.css                   主布局、HUD、响应式
    ├── data/
    │   └── worldCities.ts          默认 40 航点、四套路线模式（含中国眷顾线）、16 个新增中国城市（含 8 个边远城市）
    ├── globe/
    │   ├── radarGlobeEngine.ts     地球引擎：循环、机位、拾取、缩放、录像合成
    │   ├── scene.ts                WebGL2 场景 / Canvas2D 降级
    │   ├── earthTextureGen.ts      4096×2048 程序化夜地球贴图
    │   ├── geography.json          大陆、湖泊、国界、聚落点
    │   ├── urbanLights.ts          城市灯火与近似道路
    │   ├── atmosphereShader.ts     地球着色、大气层、极光冠
    │   ├── flightArcs.ts           航线编排、大圆弧、航线绘制
    │   ├── flightBuilder.ts        飞行姿态、尾迹、呼号牌
    │   ├── flightSprite.ts         财神飞行形象绘制
    │   ├── beacons.ts              城市信标、标签、拾取、空投涟漪
    │   ├── polarCurtain.ts         Canvas 极光帷幕
    │   ├── starfield.ts            星空与轨道刻度环
    │   ├── canvasFallback.ts       无 WebGL2 时的正射投影地球
    │   └── math.ts                 经纬度、投影、插值、随机数
    ├── audio/
    │   └── radarAudio.ts           除夕锣鼓 / 鞭炮播放器与录音音轨
    ├── store/
    │   ├── flightStore.ts          默认任务、#gift= 编解码、复制链接
    │   ├── telemetry.ts            HUD 读数格式化（元宝数由共享 store 提供）
    │   ├── missionStats.ts          事件驱动元宝经济纯函数
    │   └── missionStatsStore.ts     模块级 store、持久化与命令入口
    ├── exporters/
    │   ├── certificate.ts          2x 飞行放行证书画稿（含遥测摘要）
    │   ├── poster.ts               1080×1920 竖版分享海报
    │   └── exportRadar.ts          PNG 下载、影片预览、20 秒 WebM 录制
    └── components/
        ├── CommandHeader.tsx       顶栏、机位按钮与键盘快捷键
        ├── GlobeCanvas.tsx         地球画布与舞台叠加控件
        ├── TelemetrySidebar.tsx    右侧/底部遥测 HUD
        ├── CrtRadarScope.tsx       Canvas2D CRT 雷达屏
        ├── CityInfo.tsx            城市详情卡
        ├── FlightManifest.tsx      飞行清单抽屉
        ├── PriorityStopModal.tsx   优先停靠规划器
        ├── ExportModal.tsx         证书 / 影片 / 分享海报三页签弹窗
        ├── PlannerDialog.tsx       通用弹窗/抽屉壳
        ├── planner.css
        └── export.css
```

`src/` 下约 34 个文件、6400+ 行。提示词要求 22+ 模块化 TypeScript 文件，当前实现已经按数据、地球、音频、状态、导出、组件拆开。

---

## 4. 运行时架构

### 4.1 分层

```
index.html
  └─ main.tsx                 字体 + 标题 + 挂载
       └─ App.tsx             UI 状态与业务流程
            ├─ CommandHeader  机位 / 速度 / 音效 / 规划 / 导出 / 快捷键
            ├─ GlobeCanvas    创建并持有 RadarGlobeEngine
            │    └─ RadarGlobeEngine
            │         ├─ RadarScene          WebGL 地球或 Canvas 降级
            │         ├─ Flight              航线推进
            │         ├─ beacons / flight sprite    2D 叠加层
            │         └─ 合成 feed canvas    供影片导出
            ├─ TelemetrySidebar
            │    └─ CrtRadarScope
            ├─ CityInfo
            ├─ FlightManifest
            ├─ PriorityStopModal
            └─ ExportModal
                 ├─ certificate.ts
                 └─ exportRadar.ts
```

职责划分：

| 层 | 文件 | 职责 |
|---|---|---|
| 内容层 | `src/content.ts` | 文案、默认任务、城市名/国家/问候/天气、导出画稿文字 |
| 数据层 | `src/data/worldCities.ts` | 城市坐标、航线集合、可选城市、自定义城市工厂 |
| 状态层 | `src/store/flightStore.ts` | 读写 `#gift=`、默认优先站、复制链接 |
| 遥测层 | `src/store/telemetry.ts` | 把飞行帧换算成 HUD 读数，`instruments(frame, stats?)` 向后兼容 |
| 任务经济层 | `src/store/missionStats.ts`、`src/store/missionStatsStore.ts` | 事件驱动的元宝计数 / 储备纯函数、模块级 store、持久化与命令入口 |
| 引擎层 | `src/globe/*` | 地球、航线、财神飞行形象、信标、机位、拾取；`cityBehavior.ts` 判定投放 / 收取 |
| 音频层 | `src/audio/nyeVoices.ts`、`src/audio/radarAudio.ts` | 除夕锣鼓 / 鞭炮音色描述，并提供录音音轨 |
| 导出层 | `src/exporters/*` | 证书、影片与竖版分享海报 |
| 界面层 | `src/components/*` + `App.tsx` | 布局、弹窗、交互编排 |

### 4.2 启动流程

1. `index.html` 加载 `src/main.tsx`
2. 打包 Latin 字体，引入全局样式
3. `document.title` 取 `content.command.title`
4. `App` 调用 `readPriority()`：有合法 `#gift=` 则还原任务，否则用默认欧阳 / 上海
5. `GlobeCanvas` 创建 `RadarGlobeEngine`，进入动画循环
6. 引擎每帧推进财神飞行形象、更新相机、绘制地球与叠加层，并大约每 100ms 回传一次遥测帧；跨弧段时发出带 `arrivalSeq` 与 `kind` 的到达事件
7. `instruments()` 把飞行帧转成马赫、高度、ETA、经纬度；已派送元宝与储备由共享 store 提供，并按到达序号去重

### 4.3 地球渲染管线

地球舞台由多层 canvas 叠成：

1. 星空层：程序化星点与地球外轨道刻度环
2. 地球层：WebGL2 渲染夜地球、大气层、极光冠；无 WebGL2 时改走 Canvas2D 正射投影
3. HUD 叠加层：极光帷幕、航线、空投涟漪、财神飞行形象、尾迹、城市信标、标签
4. 录像合成层：打开导出时把以上画面合成到 `feed` canvas

关键实现：

- 地球贴图首次生成后缓存，尺寸 4096×2048
- `geography.json` 含 `land`、`lakes`、`borders`、`settlements`；聚落数组长度 49155，即 16385 组点
- WebGL `pixelRatio` 上限 `Math.min(window.devicePixelRatio, 1.5)`
- 财神飞行形象使用本地透明底图 `src/assets/caishen-flight.png`
- 无 WebGL2 时地球走 Canvas2D，飞行形象仍绘制同一张图

### 4.4 飞行与航线

`Flight` 负责闭环航线：

- 基础航线是 20 个 `routeCities`
- 默认路线按 `routeMode.ts` 的模式选择（模式列表由 `routeCitiesByMode` 键派生）：全球巡游 40 城、东亚除夕线 20 城、精简 12 城、中国眷顾线 20 城；也可在 `CityInfo` 中「设为下一站」插入临时锚点
- 若优先城市已在当前路线中，只替换该城数据；否则按「插入后绕行最短」选插入点
- 不再为默认优先站保留 Toronto 的大西洋进近特例
- 每段航线是抬升的大圆 Catmull-Rom 样条
- 单段时长约 38–155 秒，随球面夹角变化
- 抵达城市时返回该城，引擎播放空投动画并触发铃声
- 锁定新优先站后，从当前位置改航飞向该城

### 4.5 UI 状态

`App.tsx` 持有：

| 状态 | 含义 |
|---|---|
| `priority` | 当前优先任务：收礼人、城市、礼物、寄语 |
| `frame` | 当前飞行帧：位置、下一站、进度、ETA、已耗时 |
| `speed` | `1` / `3` / `6` |
| `mode` | 机位 `0` 全球轨道、`1` 财神追焦、`2` 中天视角、`3` 优先停靠 |
| `sound` | 音效开关，默认关闭 |
| `modal` | `planner` / `export` / `manifest` / 空 |
| `city` | 当前打开的城市详情 |
| `toast` | 复制成功或失败提示 |
| `compact` | 宽度 ≤ 800px |
| `reduced` | `prefers-reduced-motion: reduce` |

跨模块事件：

- 点击城市信标 → 打开详情，优先城切到机位 3，其他城切到机位 0
- 锁定优先站 → 写 hash、改航、切优先机位、播放号角、复制链接
- `hashchange` → 重新读取任务并切到优先机位
- 打开导出 → 引擎开始合成 feed；关闭导出 → 停止合成

### 4.6 `#gift=` 编码

载荷为 JSON 数组：

```text
[recipient, destination, gift, note]
```

- 列表城市：`destination` 为城市码，例如 `"YYZ"`
- 自定义城市：`destination` 为 `[name, lat, lng]`
- UTF-8 JSON → Base64 → URL-safe（`+`/`/`/`=` 处理）
- hash 最长 8192；字段超限或解析失败时回退默认任务
- 写入使用 `history.replaceState`，失败则改 `location.hash`
- 复制优先 `navigator.clipboard.writeText`，失败则用隐藏 textarea + `document.execCommand('copy')`

字段上限：

| 字段 | 上限 |
|---|---|
| 收礼人 | 64 |
| 城市名 | 80 |
| 礼物 | 140 |
| 寄语 | 280 |

---

## 5. 功能清单

### 5.1 任务指挥顶栏

- 品牌按钮：金元宝图标 + 指挥中心名称，点击回到全球轨道
- 4 个机位：全球轨道 / 财神追焦 / 中天视角 / 优先停靠
- 飞行速度：`1x` / `2x` / `3x`（对应引擎倍率 `3` / `6` / `9`，默认 `1x` 即 3 倍）
- 音效开关：默认静音，首次打开才创建 `AudioContext`
- 键盘快捷键：1-4 切机位、`+` / `-` 调速、`S` 音效开关、`E` 导出；输入框 / 组合键 / IME 状态下不触发
- `Schedule City`：打开优先停靠规划器
- `Export`：打开证书、影片与分享海报导出
- 桌面单行约 50px
- 宽度 ≤ 800px：品牌缩短，机位条改到地球底部，未选中机位只显示图标

### 5.2 3D 夜地球主舞台

打开即进入全球轨道，可见发光夜地球、航线、飞行中的财神、金色优先信标。

地球与空间：

- 程序化夜地球：大陆、海岸、湖泊、国界、经纬网格
- 金色城市灯火群，含城镇扩散和近似道路连线
- 南北极冰盖
- 自定义 GLSL：地球光照、菲涅尔边缘、北极微光
- 独立大气层网格，蓝色边缘光晕
- 北极极光冠 + Canvas 极光帷幕，主色为暖金 / 暗红，少量冷色保留夜空层次
- 程序化星空与轨道刻度环

交互：

- 拖拽旋转，不可平移
- 滚轮缩放、双指捏合缩放
- 放大 / 缩小 / 复位到全球轨道
- 显示财神飞行形象实时经纬度
- 操作提示：拖拽旋转、滚轮缩放
- 左上角：`LIVE`、`除夕航行`、任务已耗时 `HH:MM:SS`
- HUD 使用任务耗时，不显示真实日历年份或 UTC 日期

城市信标：

- 航线城市为绿色发光点
- 悬停或聚焦时放大并扩散光环
- 金色优先停靠站持续脉动，默认标签形如「上海 · 致 欧阳」
- 标签自动避让财神飞行形象和其他城市名
- 点击信标或标签打开城市详情卡
- 拾取同时覆盖信标点和标签热区，窄屏热区更大

城市详情卡：

- 城市名、国家、机场码、经纬度、模拟天气
- 普通城市显示当地节日问候
- 优先城市显示调度寄语，并提供 `Edit stop`

### 5.3 财神飞行与派送

- 飞行形象是红袍财神，脚下踩着金元宝
- 飞行形象旁显示「财神爷」或 `God of Wealth`
- 沿抬升大圆航线飞行，带金色星尘尾迹
- 飞抵中国区域城市时出现金色涟漪环和下落小礼物并播放投放音效（bells）；飞抵区域外城市时出现向心收拢涟漪并播放收取音效（collect）
- 默认 40 城闭环（全球巡游模式），中国城市 17 个（含哈尔滨、乌鲁木齐、拉萨、昆明、三亚、呼和浩特、兰州、厦门），且在航线中连续成段（`TPE → HKG → SZX → CAN → XMN → HGH → SHA → NKG → SYX → KMG → LXA → URC → LHW → XIY → HET → PEK → HRB`），昆明位于三亚与拉萨之间；四种航线模式可在飞行清单切换
- 进入中国区域（位置穿越或飞抵中国城市）且当前为全球轨道时自动切到追焦并放大到 1.9x，离开 1.5° 滞回后恢复；手动操作优先，减少动效下即时切换
- 锁定新城市或「设为下一站」后从当前位置改航

基础 20 城（现默认 40 城，完整站点与坐标见 `src/data/worldCities.ts` 的 `routeCities`；下表保留原始基础航点）：

| 顺序 | 代码 | 城市 | 坐标 |
|---|---|---|---|
| 1 | NYC | New York | 40.7128, -74.0060 |
| 2 | LON | London | 51.5074, -0.1278 |
| 3 | REK | Reykjavik | 64.1466, -21.9426 |
| 4 | OSL | Oslo | 59.9139, 10.7522 |
| 5 | PAR | Paris | 48.8566, 2.3522 |
| 6 | CAI | Cairo | 30.0444, 31.2357 |
| 7 | CPT | Cape Town | -33.9249, 18.4241 |
| 8 | DXB | Dubai | 25.2048, 55.2708 |
| 9 | BOM | Mumbai | 19.0760, 72.8777 |
| 10 | SIN | Singapore | 1.3521, 103.8198 |
| 11 | SYD | Sydney | -33.8688, 151.2093 |
| 12 | SEL | Seoul | 37.5665, 126.9780 |
| 13 | TYO | Tokyo | 35.6762, 139.6503 |
| 14 | ANC | Anchorage | 61.2181, -149.9003 |
| 15 | YVR | Vancouver | 49.2827, -123.1207 |
| 16 | LAX | Los Angeles | 34.0522, -118.2437 |
| 17 | MEX | Mexico City | 19.4326, -99.1332 |
| 18 | BUE | Buenos Aires | -34.6037, -58.3816 |
| 19 | SAO | São Paulo | -23.5505, -46.6333 |
| 20 | CHI | Chicago | 41.8781, -87.6298 |

默认优先站上海：`SHA`，`31.2304, 121.4737`。Toronto 仍是可选城市。

### 5.4 四种机位

| 机位 | 行为 |
|---|---|
| Global Orbit | 全球构图；默认上海时从东亚一侧看地球 |
| God of Wealth Chase | 镜头跟随飞行器，飞行器放大 |
| Zenith View | 中天视角；镜头俯视当前优先停靠城市上空，默认上海时目标约为 `{ lat: 49.2304, lng: 121.4737 }` |
| Priority Stop | 对准金色优先城市并拉近 |

切换机位约 1.25 秒平滑转向。用户拖拽地球时退回全球轨道。锁定优先站后自动切到 Priority Stop。

### 5.5 遥测 HUD

桌面约 296px 半透明纵栏，贴右侧，不挡地球中心。

- 标题 `Flight Telemetry` + `ONLINE`
- Canvas2D CRT 雷达屏：默认东亚岸线，可切换距离档 `500 / 1000 / 2000 NM` 与扇区 `东亚 / 北大西洋 / 全球`；保留距离圈、中英方位、扫描光束、空域回波点与约 40fps
- `中国投放`：从 `2,418,920,410` 基准起，由真实飞抵中国区域事件累加确定性增量
- `全球搜刮`：从 `0` 起累计区域外城市的收取量
- `速度`：约 8.42 Mach，带轻微波动
- `高度`：约 32,480 ft，带轻微波动
- `金元宝储备`：从 94% 起，每次派送按增量扣减，可由补充储备命令回升
- 最近 3 条派送记录与飞抵 `+XX,XXX` 脉冲；投放脉冲加在「中国投放」，收取脉冲加在「全球搜刮」，记录带「投放 / 收取」标记
- 命令区：「添元宝」（每次 +5%、上限 100%、2s 冷却）与「立即投放」（对下一航点派送）；储备偏低时给出提示
- 已发放计数变化时约 600ms 补间滚动，减少动效下直接跳变
- `Next Waypoint` + `ETA`，点击可追踪下一站
- `Priority Stop` 卡：城市 · 收礼人，旁边可复制任务链接
- `Flight Manifest`：打开航线清单
- 页脚模板署名已移除

元宝计数与储备由 `src/store/missionStatsStore.ts` 的模块级 store 驱动，持久化在独立 `localStorage` 键；飞抵由 `Flight.arrivalSeq` 显式序号去重，`cityBehavior()` 按中国区域判定投放或收取；自动聚焦由 `src/globe/autoFocus.ts` 状态机与 `isChinaPoint()` 位置判定驱动。飞行器缩放由 `flightScale(mode, r, w)` 计算（普通 0.9 / 追焦 1.45，clamp 0.58–1.05）；遥测栏在 900 高等桌面视口压缩留白并以 `overflow-y: auto` 兜底，底部清单按钮不被裁切。其余仪表仍由本地公式模拟，不接真实航班或礼物数据。

兼容公式（`src/store/telemetry.ts`，未传 `stats` 时）：

- 礼物数：`2418920410 + t * 32746 + 1403 * sin(t / 2)`
- 马赫：`8.42 + 0.14 * sin(t * 0.42) + 0.03 * sin(t * 1.65)`
- 高度：`32480 + 425 * sin(t * 0.22) + 45 * sin(t * 0.7)`
- 金元宝储备：`94 - (floor(t / 93) % 21)`
- 数字格式：`en-US`

### 5.6 飞行清单抽屉

- 右侧滑出
- 顶部显示收礼人、优先城市、礼物
- 列出全部航点：序号、城市、天气、状态
- 状态：`En route` / `Departed` / `Priority` / 机场码
- 点击某一站会关闭抽屉并在地球上定位该城
- 打开时自动滚到当前航点

### 5.7 优先停靠规划器

入口：顶栏 `Schedule City`，或优先城市详情卡的 `Edit stop`。

可改字段：

- 收礼人姓名
- 目的城市：60 座列表城市，或自定义城市
- 自定义：城市名 + 纬度 `[-90, 90]` + 经度 `[-180, 180]`
- 秘密礼物清单
- 财神调度寄语（可选）

点击 `Lock Priority Waypoint` 后：

1. 写入 `#gift=` 并更新地址栏
2. 地球重绘金色信标
3. 航线按新城市重算
4. 镜头转到优先站
5. 播放锁定号角
6. 自动复制分享链接并提示

60 座可选城市 = 20 航点 + Toronto + 39 座额外城市：

Amsterdam, Auckland, Bangkok, Barcelona, Beijing, Berlin, Bogotá, Boston, Copenhagen, Delhi, Dublin, Edinburgh, Helsinki, Hong Kong, Honolulu, Istanbul, Jakarta, Lagos, Lima, Lisbon, Madrid, Manila, Melbourne, Miami, Montreal, Nairobi, Prague, Rio de Janeiro, Rome, Rovaniemi, San Francisco, Santiago, Seattle, Shanghai, Stockholm, Taipei, Vienna, Warsaw, Washington D.C., Zurich，以及航线中的 20 城和 Toronto。

每座城都有国家、当地问候语、模拟天气。中国城市在中文界面显示「恭喜发财」，英文界面显示 `Gong Xi Fa Cai`；其他城市使用当地语言的新年问候。自定义城市占位随界面语言切换：中文为「自定义航点 / 等待天气报告 / 恭喜发财」，英文为 `Custom waypoint / Awaiting weather report / Happy New Year`。

### 5.8 `#gift=` 分享

- 打开带 hash 的链接会还原优先站，并切到 Priority Stop
- 非法 hash 回退默认任务
- 复制失败时提示框给出可全选链接
- 已实测：中文收礼人「乐乐」可通过 hash 正确显示；界面语言仍由当前访客偏好或默认中文决定

### 5.9 音效

全部由 Web Audio 现场合成，音色描述集中在 `src/audio/nyeVoices.ts`，播放器为 `src/audio/radarAudio.ts`：

| 音效 | 触发 |
|---|---|
| 轻锣木鱼点 | 约每 4.7 秒一次；点击城市也会响 |
| 短锣与鼓点 | 切机位、改速度、开弹窗、导出成功 |
| 鞭炮连响与小锣 | 切到追焦、飞抵中国区域城市、开始录像 |
| 金属铜钱短音 | 飞抵区域外城市（搜刮收取） |
| 鼓点渐强 + 大锣 + 鞭炮 | 锁定航点 |

音效同时接到 `MediaStreamDestination`。音效开启时，影片可带合成音轨。

到达音效由 `App.tsx` 的 `arrived` 回调按 `event.kind` 经 `arrivalSound()` 分派：`deliver` → `bells()`，`collect` → `collect()`。

### 5.10 导出

弹窗三个页签：飞行证书、财神巡航、分享海报。

飞行证书 PNG：

- 预览即最终画稿
- 2× 分辨率，2400×1600
- 内容：指挥中心名、飞行放行、收礼人、优先城市、经纬度、礼物、金色印章、财神签名，以及底部一行共享 store 遥测摘要（已派送元宝、储备、最近派送数）；中英文案随界面语言切换
- 文件名：中文 `除夕官方证书-{收礼人}.png`，英文 `New-Years-Eve-Certificate-{收礼人}.png`

财神巡航影片 WebM：

- 实时预览地球画面，叠加指挥中心名、LIVE、优先城市、收礼人、下一站 / ETA 与已派送元宝
- 录制约 20 秒、60fps、约 6 Mbps
- 有进度条，可取消
- 录完可回放、重录、下载
- 浏览器不支持 `MediaRecorder` 时仍可导出证书
- 文件名：中文 `财神巡航-{收礼人}.webm`，英文 `God-of-Wealth-Cruise-{收礼人}.webm`

分享海报 PNG：

- 纯 Canvas 竖版 1080×1920，暖金 / 暗红 / 象牙白，含祝福语、优先城市、收礼人、已派送元宝、储备与最近派送
- 遥测数据订阅共享 store 实时重绘；支持下载与复制到剪贴板（不支持时隐藏复制按钮）
- 文件名：中文 `财神海报-{收礼人}.png`，英文 `God-of-Wealth-Poster-{收礼人}.png`

### 5.11 降级、性能与无障碍

- 无 WebGL2 时走 Canvas2D 正射投影地球，仍保留大气边缘
- `prefers-reduced-motion`：降低地球循环频率、雷达扫描停在静止帧、镜头瞬切、CSS 动画缩短
- 弹窗：焦点陷阱、Esc 关闭、点遮罩关闭、锁定背景滚动
- 按钮具备 `aria-label` / `aria-pressed`
- 窄屏可折叠遥测主面板
- 输入框 `dir="auto"`，中文姓名可显示

### 5.12 响应式

- 桌面：顶栏 + 全屏地球 + 右侧 HUD
- 宽度 ≤ 800px：地球在上，机位条叠在地球底部，遥测改成下方卡片网格
- 更窄屏幕继续压缩顶栏按钮
- 大屏且足够高时，HUD 加宽到约 312px
- 本地已在桌面宽度和 390×844 下核对主界面

---

## 6. 写死配置与个人化修改入口

后续要把站点改成自己的信息或自己的样子，优先改下面这些位置。界面句子大多集中在 `src/content.ts`，坐标和航线在 `src/data/worldCities.ts`，少数默认值散落在其他文件。

### 6.1 建议优先改的内容

| 想改的东西 | 主要文件 | 当前值 / 说明 |
|---|---|---|
| 指挥中心名称、短名 | `src/content.ts` → `content.command` | `God of Wealth New Year's Eve Command` / `God of Wealth` |
| 页面 `<title>` 与 `lang` | `index.html`、`src/main.tsx` | 默认中文标题；运行后按界面语言覆盖 |
| 默认收礼人、城市名、礼物、寄语 | `src/content.ts` → `plannerContent.initial` | Ouyang / Shanghai / 中文礼物与寄语原文 |
| 默认优先城市坐标 | `src/data/worldCities.ts` → `shanghai` | `SHA`，31.2304, 121.4737 |
| 默认城市在 `cityContent` 中的显示名 | `src/content.ts` → `cityContent.SHA` | Shanghai |
| 飞行呼号 | `src/content.ts` → `content.stage.callsign` | `God of Wealth`（中文「财神爷」） |
| 雷达识别码 | `src/content.ts` → `content.hud.identifier` | `GOD OF WEALTH` |
| 页脚署名 | 已从界面移除 | 不再显示 Template by VibeFather |
| 品牌图标 | `gold-ingot.svg`，`index.html` favicon | 金元宝图形 |
| 全部按钮、HUD、弹窗、证书、影片叠字 | `src/content.ts`、`src/i18n/zh.ts` | 中英两套文案 |
| 城市英文名、国家、问候、天气 | `src/content.ts` → `cityContent` | 76 条城市内容（含 20 个中国城市） |
| 航线顺序与坐标 | `src/data/worldCities.ts` → `routeCities` / `routeCitiesByMode`、`src/globe/routeMode.ts` | 默认 40 航点（中国 17 城），四模式（40 / 20 / 12 / 20）+ 下一站覆盖 |
| 可选城市列表 | `src/data/worldCities.ts` → `selectableCities` | 按 code 去重排序，含 20 个中国城市 |
| 证书文件名、影片文件名 | `src/content.ts` → `exportContent` | `New-Years-Eve-Certificate` / `God-of-Wealth-Cruise` |
| 证书画面文字 | `src/content.ts` → `exportContent.artwork` | Flight Clearance、CLEARED、NEW YEAR'S EVE 等 |
| npm 包名 | `package.json` | `god-of-wealth-flight-command` |

### 6.2 改默认城市时要一起动的地方

默认优先站目前绑定上海，相关逻辑不止一处：

- `plannerContent.initial.city = 'Shanghai'`
- `worldCities.ts` 导出 `shanghai`
- `flightStore.ts` 的 `defaultPriorityFor()` 使用 `shanghai`
- `flightArcs.ts`：不在 20 航点中的优先城市按最短绕路插入
- `radarGlobeEngine.ts`：默认上海时全球轨道相机看向 `{ lat: 24, lng: 140 }`
- 规划器自定义城市的纬度/经度占位符使用上海坐标

如果默认城市再改，这几处需要一起改，否则信标、航线和初始镜头会对不上。

### 6.3 视觉与体验可调项

| 想调的样子 | 位置 |
|---|---|
| 主色、HUD 宽度、顶栏高度 | `src/style.css` 的 `:root`，以及 `tailwind.config.cjs` |
| 弹窗样式 | `src/components/planner.css`、`export.css` |
| 地球贴图颜色、灯火、冰盖 | `src/globe/earthTextureGen.ts`、`urbanLights.ts` |
| 大气与极光 | `src/globe/atmosphereShader.ts`、`polarCurtain.ts` |
| 航线颜色与虚实 | `src/globe/flightArcs.ts` → `drawRoutes` |
| 信标大小与金色标签 | `src/globe/beacons.ts` |
| 财神飞行形象 | `src/assets/caishen-flight.png`（309×320，约 137KB）、`src/globe/flightSprite.ts`（绘制盒 56×58） |
| 雷达屏外观 | `src/components/CrtRadarScope.tsx` |
| 证书版式 | `src/exporters/certificate.ts` |
| 竖版海报 | `src/exporters/poster.ts` |
| 影片时长与码率 | `src/exporters/exportRadar.ts`：20 秒、60fps、6 Mbps |
| 模拟遥测节奏 | `src/store/telemetry.ts` |
| 中国区域判定 | `src/data/chinaRegion.ts` | 20 个中国城市、18–54°N / 73–135°E、排除朝鲜半岛 |
| 自动聚焦状态机 | `src/globe/autoFocus.ts` | 进入中国区切追焦 1.9x、离开 1.5° 滞回恢复、手动优先 |
| 飞行速度档 | `CommandHeader.tsx`：`1 / 3 / 6` |
| 移动端断点 | `App.tsx` 与 CSS：`800px` |

### 6.4 中文化时要注意

- 当前字体只打包 Latin。中文会落到系统字体，顶栏、证书、地球标签的字形会和英文不一致。
- 地球标签、雷达方位、证书、影片叠字都在 Canvas 上绘制，改文案后要检查是否溢出或截断。金色标签会对城市名和收礼人做长度截断。
- `toLocaleString('en-US')` 会让数字保持 `2,418,920,410` 这种格式。
- 城市下拉按英文名 `localeCompare(..., 'en')` 排序。
- `#gift=` 已支持 UTF-8，中文收礼人、礼物、寄语可以写入链接。

### 6.5 内容文件约定

提示词要求把文案、图片路径和链接集中放在一个内容文件中。当前对应文件是 `src/content.ts`，按区块分为：

- `content.command`：顶栏
- `content.stage`：地球舞台
- `content.hud`：遥测
- `content.footer`：历史模板页脚字段，当前界面不再渲染
- `plannerContent`：规划器与清单
- `exportContent`：导出与证书画稿
- `cityContent`：城市名、国家、问候、天气

组件侧应继续从这里取文案，避免再把新句子写回组件。

---

## 7. 设计规范

来源：仓库内 `DESIGN.md`、`prompt.md`，以及当前 CSS / 着色器中的实际用色。

### 7.1 色彩

| 名称 | 色值 | 用途 |
|---|---|---|
| 轨道深空 | `#040A12` | 太空背景、`theme-color` |
| 战术岩蓝 | `#0B1826` | 遥测卡片、雷达边框、清单抽屉 |
| 雷达翡翠绿 | `#34F5A4` | CRT 扫描、激活航线、ONLINE |
| 信标红 | `#F43F5E` | 飞行应答、LIVE 指示 |
| 优先停靠金 | `#FBBF24` | 优先信标、城市灯火、证书印章 |
| 大气青蓝 | `#60A5FA` / `#93C5FD` | 菲涅尔边缘与极光。`DESIGN.md` 写 `#60A5FA`，提示词正文和 CSS `--blue` 使用 `#93C5FD` |
| 仪表雪白 | `#EDF6FF` | 读数与城市标签 |

### 7.2 字体

| 用途 | 字体 | 字重 |
|---|---|---|
| 顶栏、城市横幅、证书标题 | Space Grotesk | 500 / 600 / 700 |
| 抽屉、清单、规划器 | Inter | 400 / 500 / 600 |
| 计数、马赫、坐标、雷达读数 | JetBrains Mono | 400 / 500 / 600 |

字体本地打包，无 CDN。

### 7.3 布局与圆角

- 目标构图：1440×900 全视口指挥中心
- 顶栏约 50px
- 桌面右侧 HUD 约 296px
- 移动端 390×844：地球在上，遥测与优先停靠在下
- 圆角：面板约 6px，玻璃卡片约 10px，状态胶囊 999px

### 7.4 动效

- 财神沿发光大圆航线持续飞行，带星光尾迹
- CRT 雷达光束扫掠
- 飞掠城市时金色脉冲环扩散
- 锁定优先城市时镜头平滑转向

### 7.5 图像与图标

- 地球、航线、雷达、证书程序化生成
- 财神飞行形象使用本地透明底图
- 图标使用 `lucide-react`
- 品牌图形使用本地 `gold-ingot.svg`

---

## 8. 提示词约束

这些约束来自模板提示词，当前源码基本按此实现：

- 静态构建，无后端、无外部 API
- `vite.config.ts`：`base: './'`，`sourcemap: false`，`three` 独立 chunk
- HUD 不显示日历年份或真实 UTC 日期，使用任务耗时 / 除夕航行表述
- HUD 保持纤细并贴边，不遮挡地球中心
- 品牌或导航不使用 `<a href="./">` 或 `<a href=".">`
- 不使用真实品牌名或外部 CDN；字体、图标、音频、着色器打进本地包
- WebGL `pixelRatio` 上限 1.5
- 无 WebGL2 时提供 Canvas2D 地球降级

页脚模板署名已从界面移除。许可证仍为 CC BY-NC 4.0，非商用；商用需另行获得授权。

---

## 9. 提示词与现状的差异

| 提示词描述 | 当前实现 |
|---|---|
| 界面按英文模板生成 | 默认中文，可切换英文，并记忆访客语言偏好 |
| 30+ 可选城市 | 实际 60 座，另支持自定义坐标 |
| 22+ 模块化 TypeScript 文件 | 已拆分，且多于 22 个源文件 |
| Playwright 多视口测试 | 已通过 `tests/e2e/acceptance.mjs` 自动化覆盖三视口与减少动效 |
| 大气色 | 文档间存在 `#60A5FA` 与 `#93C5FD` 两种写法 |
| 打开即全球轨道 | 无 hash 时如此；带 `#gift=` 打开会直接进入优先停靠机位 |

提示词五大能力均已落地：

1. 3D 夜地球、大气、极光、城市信标、金色优先站
2. 财神飞行形象、尾迹、空投涟漪、4 机位
3. HUD、CRT 雷达、元宝计数、马赫 / 高度 / ETA / 金元宝储备、飞行清单
4. 定制城市与 `#gift=` 分享
5. 程序化音效、证书 PNG、竖版海报、20 秒 WebM

实现中额外还有：城市详情卡、飞行清单抽屉、缩放控件、任务耗时、移动端折叠 HUD、WebGL 降级、复制失败兜底。

---

## 9.1 语言系统

本轮已落地完整双语切换：

- 默认界面语言为中文，不跟随浏览器语言
- 顶栏提供 `中文` / `EN`，手机顶栏同样保留
- 访客切换后写入 `santa.locale`，刷新后沿用
- `#gift=` 不携带语言
- 文案按 `zh` / `en` 分册，由 `src/i18n/messages.ts` 读取，缺句回退英文
- 列表城市的名称、国家、天气随语言切换
- 中国城市问候：中文「恭喜发财」，英文 `Gong Xi Fa Cai`；其他城市使用当地语言新年问候
- 未锁定时默认收礼人写法随语言切换，默认礼物和寄语保持中文原文；锁定后的用户填写内容保持原文
- `--header`、`--gutter`、`--hud` 放在全局，不随界面语言失效；中英切换后顶栏高度保持 50px
- 中文界面使用本地 Noto Sans SC
- 页脚署名已移除

---

## 10. 本地核对记录

本地预览地址：`http://localhost:5173/`

已核对：

- 全球轨道、财神追焦、中天视角、优先停靠 4 个机位
- 规划器的列表选城与自定义经纬度
- 证书预览与影片预览
- 上海作为默认优先站时的 21 航点清单
- 默认打开为中文：财神除夕指挥中心、欧阳、上海、除夕航行
- 切换英文后指挥名称、收礼人写法、城市名改为英文，礼物寄语仍为中文原文
- 桌面和约 390px 宽度下，中英切换后顶栏高度保持 50px
- 旧 `#gift=` 链接仍还原 Leo / Toronto，界面语言仍由本地偏好决定
- 页脚不再出现 `Template by VibeFather`

---

## 11. 后续改版建议顺序

在改成个人信息站点时，建议按这个顺序动，避免漏改默认任务：

1. 确定指挥中心名称、默认收礼人、默认城市、礼物和寄语；页脚模板署名保持移除
2. 改 `src/content.ts`、`src/i18n/zh.ts` 与 `index.html` 的标题、语言和默认任务
3. 若默认城市不是上海，同步改 `worldCities.ts`、`flightArcs.ts`、`radarGlobeEngine.ts`
4. 保留现有中英双语和本地 Noto Sans SC，并检查 Canvas 标签与证书排版
5. 按需要调整航线城市、可选城市、配色、飞行呼号、证书文案
6. 本地跑通：默认打开、规划器锁定、`#gift=` 分享、证书导出、移动端布局

把提示词和设计 MD 定稿后，可以按该文档逐项替换上述写死配置。
