# Proposal

## Why

共享基座已经一次性写好八个中国城市（`CAN`/`SZX`/`CTU`/`HGH`/`XIY`/`CKG`/`WUH`/`NKG`）的中英文案、中文问候语以及第四个航线模式名，并把 `routeModes` 改为由 `routeCitiesByMode` 的键派生。但 `src/data/worldCities.ts` 仍未补坐标、未编排新航线，因此「中国眷顾线」尚不存在，默认全球航线在中国境内也只有北京、上海、香港、台北四站，与除夕财神主题下的中国覆盖期待不符。

本变更只动航线数据层与两个因数据变化而失效的既有测试文件，把预置能力真正接入产品：新增纯中国城市的航线模式、加密默认全球航线的东亚段、补齐坐标与可选城市，并用新测试锁定地理顺序、中国归属和无重复站点等不变量。

## What Changes

- 在 `coordinates` 表补齐八个中国城市的经纬度，使它们能由 `routeCity()` 构造并进入 `selectableCities`
- 在 `routeCitiesByMode` 新增 `china-focus` 键（「中国眷顾线」）：八个新城市加 `PEK`/`SHA`/`HKG`/`TPE` 共 12 站，按华北 → 华东 → 华中 → 东南 → 华南 → 西部 → 西北的邻接顺序编排，不含非中国城市；模式选择器由基座派生逻辑自动出现第四项
- 默认 `global` 航线在东亚段插入 `CAN`/`SZX`/`HGH`/`NKG`/`XIY` 五个中国城市，总站点 32（30–34 范围内），并保持 `BKK → SIN → SYD → TPE → HKG → SHA → PEK → SEL → TYO` 相对顺序
- `eastAsiaCities` 增加 `HGH`、`CAN` 两站共 14 站；`expressCities` 保持 12 站不变；`selectableCities` 的去重与排序表达式保持原样，只在 `extraSelectableCities` 用 `routeCity()` 补入 `routeCities` 未覆盖的三个新城市
- 仅更新 `src/globe/routeMode.test.ts` 与 `src/globe/flightArcs.defaultRoute.test.ts` 中失效的长度 / 顺序断言，保留最短绕路插入、模式切换与通知次数、东亚与大洋洲邻接顺序等原有语义；`express` 12 城与 `arrayContaining` 断言不弱化
- 新增 `src/data/worldCities.china.test.ts`，覆盖新模式、中国城市数量与归属、坐标范围、无重复站点、各模式顺序与可选城市完整性

## Capabilities

### New Capabilities

无。

### Modified Capabilities

- `route-command`: 扩充默认全球航线的中国城市密度、新增 `china-focus` 航线模式，并规定中国城市坐标、归属与去重的不变量

## Impact

- 修改：`src/data/worldCities.ts`、`src/globe/routeMode.test.ts`、`src/globe/flightArcs.defaultRoute.test.ts`
- 新增：`src/data/worldCities.china.test.ts` 与 `openspec/changes/china-route-favor/` 四个 OpenSpec 工件
- 不改：冻结的文案、i18n、引擎、航线算法、组件、导出器、`openspec/specs/**`、`tests/e2e/**`、`package.json` 与项目文档；不执行归档与任何 git 操作
