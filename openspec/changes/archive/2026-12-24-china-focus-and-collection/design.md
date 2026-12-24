# Design

## Context

见 `proposal.md` 的 Why。现状要点（已核对源码）：

- `src/globe/cityBehavior.ts` 目前只有 `collectionCodes = new Set(['TYO'])`，其余全为 `deliver`；`missionStatsStore.noteArrival()` 已按 `cityBehavior` 分派 `applyArrival` / `applyCollection`，`RadarGlobeEngine` 已按 `event.kind` 调用 `drawDrop` / `drawCollect`，`TelemetrySidebar` 已按 `record.kind` 显示「投放 / 收取」标记。
- `src/audio/nyeVoices.ts` 已有 `ping`、`chime`、`fanfare`、`bells` 四个 cue；`RadarAudio` 对应四个方法；`App.tsx` 的 `arrived` 回调目前无条件 `audio.bells()`。
- `src/globe/radarGlobeEngine.ts` 有 `CameraMode = 0 | 1 | 2 | 3`（global / chase / zenith / priority）、`setView()`（带 1250ms 平滑 `motion`，`reduced` 时即时）、`targetZoom`（`zoomBy` 钳制 `0.62–3.5`，手动 `setView` 的追焦目标 `1.76`）、`loop()` 中的 `frame.pos`（单位球面方向）与 `move()` 拖拽时回退 `mode 0` 的分支；`pose()` 在 `mode === 1` 时把飞行器按 `1.76` 放大。
- `src/data/worldCities.ts`：当前中国城市 code 共 12 个（`SHA`、`PEK`、`HKG`、`TPE`、`CAN`、`SZX`、`CTU`、`HGH`、`XIY`、`CKG`、`WUH`、`NKG`），其中默认 `global` 32 城含 9 个（`CTU`、`CKG`、`WUH` 仅在可选城市与 `china-focus` 路线）；首尔 `SEL`（37.57, 126.98）落在粗略中国矩形内，必须显式排除。本变更把中国城市扩到 20 个（新增 8 个见决策 7）。
- `tests/e2e/acceptance.mjs` 的 `default` 步骤在加载后 350ms 内检查，随后 `cameras` 步骤点击每个机位并在 120ms 后断言 `aria-pressed`。

## Goals / Non-Goals

**Goals:**

- 用一处共享定义（`chinaRegion`）把「中国区域」同时提供给行为分派、视觉分支、音效分派与自动镜头，避免四处各写一套判定
- 中国区域城市投放（`deliver`），区域外所有城市收取（`collect`），音效明显不同
- 进入中国区域时自动切到追焦并放大，让密集的中国城市群与飞行器不再挤在一起；离开后恢复
- 用户手动操作优先，自动聚焦不与用户抢镜头；减少动效设置下不新增持续动画
- 「中国投放」与「全球搜刮」两个元宝累计值分开统计、分开显示、各有各的增量脉冲
- 中国城市从 12 个扩到 20 个（新增 8 个含边远地区的城市），并让默认全球线、东亚线、中国眷顾线同步加密

**Non-Goals:**

- 不做经济数值再平衡（不调整 `arrivalYield`、`collectionAmount`、`reserveCost`、`resupplyPercent`）
- 不改四模式数量与 `expressCities` 12 城，不改 `#gift=` 编码，不新增独立机位档（复用追焦 `mode 1`）
- 不接真实航班或外部音频；不新增后端；不新增自动聚焦文案键
- 不给「中国投放」另起一套累计公式：仍沿用 `stats.gifts`（`2,418,920,410` 基准线 + 投放增量）

## Decisions

### 1. 中国区域定义放 `src/data/chinaRegion.ts`

导出：

- `chinaCityCodes: ReadonlySet<string>`：20 个中国城市 code（原 12 个 + 决策 7 新增 8 个，含 `HKG`、`TPE`）
- `chinaBounds = { south: 18, north: 54, west: 73, east: 135 }`
- `chinaExclusions = [{ south: 33.5, north: 40.5, west: 124, east: 130.5 }]`（朝鲜半岛；用于排除 `SEL`）
- `isChinaPoint(lat, lng, margin = 0)`：落在扩展后的 `chinaBounds` 且不在任何排除区内
- `isChinaCity(city)`：`chinaCityCodes.has(city.code)`；`code === 'CST'`（自定义城市）时回退 `isChinaPoint(city.lat, city.lng)`；其余 code 一律 `false`

理由：仅用矩形会把首尔误判为中国区；仅用 code 集合无法表达自定义城市与镜头位置判定。`margin` 专供自动镜头退出滞回使用（`1.5°`）。

### 2. 行为分派反转，优先加成只对投放

`cityBehavior(city)` 改为 `isChinaCity(city) ? 'deliver' : 'collect'`。`missionStatsStore.noteArrival()` 与 `RadarGlobeEngine` 的分支无需改动，自动反转。`applyCollection` 保持 `priority: false` 语义：非中国优先城市到达时按收取处理，不加 `gifts`、不享 `priorityBonus`。数值影响如实记录在 Risks。

### 3. 收取音效 `nyeCues.collect` 与 `RadarAudio.collect()`

新增一个独立 cue：以高频短促金属音（约 `1180–1760Hz` 的 `triangle` / `sine` 下滑短音，叠一个低频柔和 `sine` 与少量高频 `noise`）模拟「元宝回收入袋」的清脆叮当，与 `bells()`（鞭炮 + 小锣 + 低频）听感明显区分；所有 voice 的 `volume` 保持 `≤ 0.32`、`start ≥ 0`、`length > 0`，继续满足既有全 cue 安全约束测试。`RadarAudio.collect()` 与 `bells()` 同构。`App.tsx` 的 `arrived` 回调按 `event.kind` 分派：`deliver` → `bells()`，`collect` → `collect()`。

### 4. 自动聚焦状态机（纯函数 + 引擎接入）

新增 `src/globe/autoFocus.ts` 纯状态机，输入 `{ active, armed, mode, inside, stillInside, arrivedChina }`，输出 `'enter' | 'exit' | 'hold'`，便于单测；引擎在 `loop()` 中从 `frame.pos` 反算经纬度（`lat = asin(y)`，`lng = atan2(-z, x)`）并调用。

- **触发**（仅 `mode === 0` 且无 `focus`、`armed`、`!active`）：位置从区域外进入区域（跨越），或飞抵中国城市（`kind === 'deliver'`）。初始加载已在中国区域时**不立即**触发，等到首次飞抵中国城市或先离开再进入；这样首屏保留全球轨道全景，也让既有 e2e 的 `default` / `cameras` 步骤稳定。
- **动作**：记录进入前的 `prevMode` / `prevZoom`；切 `mode = 1`、目标 `targetZoom = 1.9`，用现有 1250ms `motion` 平滑（`reduced` 时即时）；发 `events.mode(1)` 让顶栏机位同步高亮，不走 `App.view()`，因此不播放切机位音效。
- **退出**：`!stillInside`（1.5° 滞回）时恢复 `prevMode` 与 `prevZoom`，发 `events.mode(prevMode)`，`active = false`、`armed = true`。
- **手动优先**：`setView()`、拖拽回退、`zoomBy()`（滚轮 / 捏合）任一发生即视为用户接管：若 `active` 则取消自动（不回滚用户操作），并置 `armed = false`，直到离开中国区域后才重新武装。`setPriority()` / `rebuildRoute()` 清空自动状态。
- 1.9 的放大与 `pose()` 在 `mode === 1` 下的 1.76 飞行器放大叠加，解决「密集 + 图像未按比例缩放」的观感，不改 `pose()` 系数。

### 5. 测试与验收

- TDD 补：`src/data/chinaRegion.test.ts`（12 code、首尔排除、东京/马尼拉/新加坡边界外、CST 自定义城市内外、margin 滞回）、`src/globe/autoFocus.test.ts`（状态迁移）、`src/audio/nyeVoices.test.ts` + `radarAudio.test.ts`（`collect` cue 与调度）
- 更新受行为反转影响的既有断言：`cityBehavior.test.ts`、`missionStatsStore.test.ts`、`beacons.collect.test.ts`
- `tests/e2e/acceptance.mjs`：在既有场景中增加一处 6x 等速下等待「进入中国区后机位切到追焦」的断言，随后手动点回全球轨道，保证后续步骤稳定；其余 5 场景保持通过

### 6. 双数值：中国投放 vs 全球搜刮

- **数据**：`stats.gifts` = 中国投放累计（`2,418,920,410` 基准线 + 中国城市的投放增量）；`stats.collected` = 全球搜刮累计（`0` 起 + `collectionAmount` 累计）。已有 `applyCollection` 与 `serializeStats` / `deserializeStats` 覆盖 `collected`，无需新增字段；不改 `instruments(frame, stats?)` 签名与 `Readout` 形状。
- **文案**：新增 `hud.chinaDelivered`（`Delivered in China` / `中国投放`）与 `hud.collectedGifts`（`Collected Worldwide` / `全球搜刮`），在 `content.ts` 与 `zh.ts` 同步新增；保留旧 `hud.gifts` 键但不再用作主标签。
- **UI**：`TelemetrySidebar` 把「中国投放」与「全球搜刮」作为两块独立读数显示（`en-US` 千分位；`collected` 初始显示 `0`）。`delivery-pulse` 按最近记录 `kind` 分派到对应读数：投放脉冲加在中国投放，收取脉冲加在全球搜刮；2.6 秒自动消失、`aria-live="polite"`、`reserve` 计量器 `aria-valuenow`、`Mach` / `ETA` / `RECENT` 与省缺/恢复语义保持不变。
- **测试**：`telemetry.test.ts` 的 `Ingots Delivered` 断言改为新文案并新增双数值 / 脉冲分派断言；`TelemetrySidebar.footer.test.tsx` 的 `已派送元宝` 改 `中国投放`；`missionStatsStore.test.ts` 断言 gifts 与 collected 互不影响。备选：把 `collected` 并入 `instruments` 返回 `Readout`——否决，Readout 被地球 HUD 共用，改动会牵连 `GlobeCanvas` 与既有断言。

### 7. 中国城市扩容（含边远地区）

新增 8 个中国城市（中国 code 12 → 20）：

| code | 城市 | 坐标 | 中国区域 |
|---|---|---|---|
| `HRB` | 哈尔滨 Harbin | 45.8038, 126.5349 | 东北 |
| `URC` | 乌鲁木齐 Urumqi | 43.8256, 87.6168 | 西北 |
| `LXA` | 拉萨 Lhasa | 29.6520, 91.1721 | 青藏 |
| `KMG` | 昆明 Kunming | 25.0389, 102.7183 | 西南 |
| `SYX` | 三亚 Sanya | 18.2528, 109.5119 | 海南 |
| `HET` | 呼和浩特 Hohhot | 40.8426, 111.7492 | 华北 |
| `LHW` | 兰州 Lanzhou | 36.0611, 103.8343 | 西北 |
| `XMN` | 厦门 Xiamen | 24.4798, 118.0894 | 东南 |

- **落点**：`content.ts` 的 `cityContent` 加 8 条英文条目（country `China`、greeting `chinese`、简短天气）；`zh.ts` 的 `zhCityNames` 加 8 条中文；`messages.ts` 的 `chineseCityCodes` 加 8 个 code；`worldCities.ts` 的 `coordinates` 加 8 组坐标，并把 8 城加入 `routeCities`、`eastAsiaCities`、`chinaFocusCities`（`extraSelectableCities` 自动经 `routeCity()` 纳入 `selectableCities`）。
- **路线目标**：`routeCities` 32 → 40（中国城市 9 → 17）；`eastAsiaCities` 14 → 20（新增 `KMG`、`URC`、`LXA`、`HRB`、`SYX`、`HET`）；`chinaFocusCities` 12 → 20（全部中国城市）；`expressCities` 保持 12。原东亚/大洋洲九站及 `east-asia` 原 12 站的相对顺序 MUST 保持不变，新城市按地理邻接插入东亚段（最终顺序由测试锁定）。
- **区域判定**：`chinaCityCodes` 20 个；8 个新坐标均在 `chinaBounds`（18–54°N / 73–135°E）内；`SYX` 纬度 18.25 距南界仅 0.25°，`isChinaPoint(SYX)` 在 `margin = 0` 下必须为 `true`。
- **规格与测试同步**：`route-command` 主规格 5 条要求（默认航线、四种模式、中国眷顾线、默认全球加密、城市坐标数据）走 MODIFIED；更新 `worldCities.china.test.ts`、`routeMode.test.ts`、`flightArcs.defaultRoute.test.ts` 的长度与集合断言；核对 `telemetry.test.ts` 首 4 站是否仍全为中国城市。

## Risks / Trade-offs

- [首屏不自动追焦] 默认任务在上海（区域外起点的 `HGH → SHA`），到达上海才触发；若用户希望「打开即中国区特写」，只需把触发条件改为「加载后 600ms 仍在区域内即触发」，但会改变首屏与 e2e 断言 → 列入待确认点
- [优先城市在国外时无优先加成] 属预期；`applyCollection` 保持 `priority: false`，不增加新的加成规则
- [经济数值明显变化] 默认 32 城仅 9 城投放，其余 23 城收取 → 储备更快回到 100%、已派送元宝增长变慢；本轮不做再平衡，验收时观察是否接受
- [自动聚焦改变机位高亮] 追焦按钮会自动亮起；用户点击任意机位、拖拽、滚轮后即不再自动接管，直到离开中国区
- [每帧经纬度反算开销极小] 只在状态变化时发 `events.mode`，不新增计时器或动画
- [双数值口径] 「中国投放」沿用 `stats.gifts`（含 `2,418,920,410` 基准线），「全球搜刮」从 `0` 起累计；若用户只想看「本轮投放增量」，可在不动数据的前提下用 `gifts - initialGifts` 展示，列为待确认点
- [40 城航程变长] 默认 global 每圈站点 32 → 40（+8 弧线），单圈时长与 WebGL 弧线开销上升；未做性能专项，如实际卡顿再评估
- [主规格与既有断言同步面较大] `route-command` 5 条主规格数字、`worldCities.china.test.ts` / `routeMode.test.ts` / `flightArcs.defaultRoute.test.ts`、侧栏文案断言均需同步；由 `npm test` 与 `openspec validate --all --strict` 兜底
- [`SYX` 贴近南界] 纬度 18.25 距 `chinaBounds` 南界 18° 仅 0.25°，未来若调整南界需同步确认三亚仍在区域内
- [`hud.gifts` 旧键保留] 旧文案键不再用于主标签，避免删键破坏外部引用；旧测试断言随之更新
