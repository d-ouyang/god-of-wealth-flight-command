# Design

## Context

见 `proposal.md` 的 Why。当前 `src/data/worldCities.ts` 用 `coordinates` 表 + `routeCity()` / `buildRoute()` 构造四组数据：`routeCities`（27 站）、`eastAsiaCities`（12 站）、`expressCities`（12 站）、`routeCitiesByMode`（3 个键）；`selectableCities` 由 `routeCities` 与 `extraSelectableCities` 按 `code` 去重后按英文名排序。`src/globe/routeMode.ts` 的 `routeModes` 是 `Object.keys(routeCitiesByMode)`，`FlightManifest.tsx` 按 `routeModes` 数量渲染 `stage.routeModes[i]` 标签，基座已预置第四个标签「中国眷顾线」/ `China Focus Route`。`cityContent`、`zhCityNames`、`chineseCityCodes` 已含八个新 code，全部冻结。

## Goals / Non-Goals

**Goals:**

- 只写 `worldCities.ts` 的数据表与路线数组，即让第四种航线模式、加密的全球航线与新可选城市同时生效
- 所有新城市坐标取自 `coordinates` 表，中英文 country 与问候语沿用基座文案，不在数据层硬编码文案
- 保持 `selectableCities` 的去重 / 排序表达式、`localizeCity()`、`citiesFor()` 原样
- 既有测试只改因站点数变化而失效的长度 / 顺序断言，语义不弱化

**Non-Goals:**

- 不改 `routeMode.ts`、`flightArcs.ts`、`radarGlobeEngine.ts` 与任何组件文件
- 不改 `expressCities` 的 12 站内容
- 不引入后端、外部地理数据或新依赖
- 不执行 `openspec archive`，不改主规格与 E2E 脚本

## Decisions

### 1. 八个坐标集中在 `coordinates` 补写

新增 `CAN`(23.1291, 113.2644)、`SZX`(22.5431, 114.0579)、`CTU`(30.5728, 104.0668)、`HGH`(30.2741, 120.1551)、`XIY`(34.3416, 108.9398)、`CKG`(29.5630, 106.5516)、`WUH`(30.5928, 114.3055)、`NKG`(32.0603, 118.7969)。它们落在 `lat ∈ [18, 54]`、`lng ∈ [73, 135]` 的中国范围内，沿用 `routeCity()` 抛错保护，缺坐标会在构造时立即暴露。

### 2. `china-focus` 由 12 个中国站点按地理邻接编排

顺序：`PEK → NKG → SHA → HGH → WUH → TPE → HKG → SZX → CAN → CKG → CTU → XIY`，即华北 → 华东 → 华中 → 东南 → 华南 → 西部 → 西北。八个新 code 全部出现，且只包含 `PEK`/`SHA`/`HKG`/`TPE` 这四个原有中国站点，不含首尔、东京、马尼拉等非中国站点。作为 `routeCitiesByMode` 的第四个键，它使 `routeModes` 自动变为 `global`、`east-asia`、`express`、`china-focus`，与 `stage.routeModes` 的四项标签一一对应。

### 3. 全球东亚段插入 5 个中国城市，总数 32

原序列 `… BKK SIN SYD TPE HKG SHA PEK SEL TYO …` 改为 `… BKK SIN SYD TPE HKG CAN SZX HGH SHA NKG XIY PEK SEL TYO …`。新增站点沿华南海岸 → 华东 → 西北 → 华北衔接，插入点前后弧段仍是大圆邻接；原有九站的相对顺序完全保留，`SHA` 仍由 `flightRoute()` 按默认优先城市坐标替换而非孤立插入。总站点 `27 + 5 = 32`，落在 30–34 内。经最短绕路插入计算，这条序列下把马尼拉作为优先城市仍插在 `SYD` 与 `TPE` 之间，既有最短绕路断言无需改写语义。

### 4. 东亚线补 2 站，可选城市补齐剩余 3 个

`eastAsiaCities` 变为 `SHA → HGH → PEK → SEL → TYO → TPE → HKG → CAN → MNL → BKK → SIN → JKT → SYD → MEL`（14 站），保持原有顺序语义。`expressCities` 不动。`selectableCities` 的来源表达式不动，因全球航线已含 `CAN`/`SZX`/`HGH`/`NKG`/`XIY`，只需在 `extraSelectableCities` 用 `routeCity('CTU')`、`routeCity('CKG')`、`routeCity('WUH')` 补入剩余三站，去重后八个新 code 全部可选且仍按英文名排序。

### 5. 既有测试只做长度 / 顺序同步

`routeMode.test.ts` 中 `routeCities.length` 边界改为 30 / 34；`27` → `32`、`28` → `33`、`12`（东亚线）→ `14`、`'27 个航点'` → `'32 个航点'`。`flightArcs.defaultRoute.test.ts` 的 `27` → `32`。`express` 的 12 站、`arrayContaining` 列表、通知次数 3、最短绕路邻居断言、覆盖清除与无重复断言全部保持原样。

### 6. 测试先行

先写 `src/data/worldCities.china.test.ts` 并确认失败原因是缺 `china-focus` 键、缺坐标与站点数不足；再做最小数据实现，跑绿后同步更新两个既有测试的硬编码长度；最后跑 `npm test`、`npm run build`、`npm run test:e2e`、`openspec validate --all --strict`。

## Risks / Trade-offs

- [全球航线从 27 站增至 32 站，弧线数量与渲染开销上升] → 只增 5 段，沿用现有 `makeArcs`，不做渲染层改动
- [新增中文城市名改变 `citiesFor('zh')` 排序结果] → 排序仍由 `localeCompare` 计算，断言按同一比较器验证，不锁死具体首项
- [两个既有测试文件被其它方向共享] → 基座白名单已声明只有本方向可写；其它方向 MUST 保证既有测试原样通过，本方向改动仅限长度 / 顺序断言
- [china-focus 为纯中国航线，飞抵统计与行为层仍按通用逻辑] → 不引入模式特例，避免触碰冻结文件

## Migration Plan

纯静态数据变更，无持久化或迁移；回滚时恢复 `worldCities.ts` 与两个测试文件的旧值即可，`routeModes` 会自动回到 3 项。
