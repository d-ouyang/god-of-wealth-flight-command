# Tasks

## 1. 编排与规格

- [x] 1.1 执行 `openspec new change china-route-favor`，完成 `proposal.md`、`design.md`、`specs/route-command/spec.md` 与 `tasks.md`，中文正文保留英文结构标题与 MUST/SHALL，含 50 字以上 `## Purpose`、3 条 `### Requirement:` 及带 WHEN/THEN 的 `#### Scenario:`
- [x] 1.2 运行 `openspec validate china-route-favor --strict`，确认规格增量结构合法

## 2. 测试先行（TDD）

- [x] 2.1 新增 `src/data/worldCities.china.test.ts`：覆盖 `china-focus` 存在且只含中国城市与全部 8 个新 code、`global` 中国城市数量与总数 30–34、各模式无重复 code、新坐标经纬度范围与 country / 问候语、东亚段相对顺序、`eastAsiaCities` ≤ 14、`expressCities` 12 城、`selectableCities` 含全部新 code
- [x] 2.2 运行该测试文件，确认失败原因是缺 `china-focus` 键、缺坐标与站点数不足

## 3. 最小数据实现

- [x] 3.1 在 `src/data/worldCities.ts` 的 `coordinates` 补 8 个中国城市经纬度
- [x] 3.2 新增 `chinaFocusCities`（12 站，按地理邻接顺序）并加入 `routeCitiesByMode` 作为 `china-focus` 键
- [x] 3.3 在 `routeCities` 东亚段插入 5 个中国城市，总数 32，保持原有 9 站相对顺序
- [x] 3.4 `eastAsiaCities` 增加 `HGH` / `CAN` 至 14 站；`expressCities` 保持不动；在 `extraSelectableCities` 用 `routeCity()` 补 `CTU` / `CKG` / `WUH`，`selectableCities` 去重与排序表达式不动
- [x] 3.5 跑绿 `src/data/worldCities.china.test.ts`

## 4. 既有断言同步

- [x] 4.1 仅更新 `src/globe/routeMode.test.ts` 与 `src/globe/flightArcs.defaultRoute.test.ts` 的硬编码长度 / 顺序断言（27→32、28→33、东亚 12→14、边界 26–28→30–34、`'27 个航点'`→`'32 个航点'`），保留最短绕路插入、通知次数、`express` 12 城与 `arrayContaining` 语义
- [x] 4.2 确认未改动白名单之外的任何既有测试与冻结文件

## 5. 全量验证

- [x] 5.1 运行 `npm test`，确认全部测试通过
- [x] 5.2 运行 `npm run build`，确认 TypeScript 与 Vite 构建通过
- [x] 5.3 运行 `npm run test:e2e`，确认 5 个场景通过
- [x] 5.4 运行 `openspec validate --all --strict`，确认全库规格合法
- [x] 5.5 逐项勾选本任务清单，并把改动文件清单、测试结果、遗留风险与白名单遵守情况汇报给协调者

## 6. 归档前规格修订（消除主规格矛盾）

- [x] 6.1 在 `specs/route-command/spec.md` 追加 `## MODIFIED Requirements`，按主规格原标题改写 `### Requirement: 默认航线扩展并加密东亚段`：26–28 城 → 30–34 城、补 MUST 覆盖新增中国城市与保留东亚 / 大洋洲邻接顺序，并同步 `#### Scenario: 默认上海任务加载扩展航线` 的 THEN
- [x] 6.2 用原标题改写 `### Requirement: 三种航线模式由模块级 store 管理`：明确 `global`（30–34）、`east-asia`、`express`、`china-focus` 四种模式与键派生，保留模块级 store / `#gift=` / `localStorage` / `App.tsx` / 清空覆盖约束，补 `#### Scenario: 切换到中国眷顾线`
- [x] 6.3 用原标题改写 `### Requirement: 航线清单提供模式选择器`：`#### Scenario: 英文界面显示英文模式名` 的 THEN 补 `China Focus Route`，并补中文「中国眷顾线」场景
- [x] 6.4 保留每条 MODIFIED requirement 的完整新正文（≤500 字符）与带 `- **WHEN**` / `- **THEN**` 的 `#### Scenario:`，重跑 `openspec validate china-route-favor --strict`、`npm test`、`npm run build` 与 `openspec validate --all --strict` 确认全绿
