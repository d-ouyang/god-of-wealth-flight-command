# Tasks

## 1. 规格与约束

- [x] 1.1 编写 `proposal.md`、`design.md`、`specs/route-command/spec.md` 与 `tasks.md`，锁定扩展航线、三种模式、下一站覆盖与引擎重建要求

## 2. 测试先行

- [x] 2.1 更新 `src/globe/flightArcs.defaultRoute.test.ts` 断言默认 27 站及东亚覆盖，验证在扩展前失败
- [x] 2.2 新增 `src/globe/routeMode.test.ts`，先写失败测试覆盖模式切换、下一站覆盖、默认东亚优先与清除逻辑，验证在新增 `routeMode.ts` 前失败

## 3. 最小实现

- [x] 3.1 扩展 `src/data/worldCities.ts` 的 `routeCities` 至 27 城并定义 `eastAsiaCities`、`expressCities` 与 `routeCitiesByMode`
- [x] 3.2 新增 `src/globe/routeMode.ts` 模块级 store，实现模式切换、下一站覆盖、清除与航段锚点提供
- [x] 3.3 修改 `src/globe/flightArcs.ts`，让 `flightRoute` 按当前模式与覆盖计算路线，保持优先城市插入语义
- [x] 3.4 在 `src/components/FlightManifest.tsx` 增加航线模式选择器，读取预置文案键并实时渲染当前路线
- [x] 3.5 在 `src/components/CityInfo.tsx` 增加「设为下一站」按钮，读取预置文案键并调用 `setNextStop`
- [x] 3.6 在 `src/globe/radarGlobeEngine.ts` 订阅路线变化并无缝重建 `Flight`，保持 `priority` 与机位不变，`dispose()` 取消订阅

## 4. 验收

- [x] 4.1 运行 `npm test`、`npm run build` 与 `openspec validate route-expansion-and-commands --strict`，三项全部通过
- [x] 4.2 核对改动范围与白名单一致，确认未触碰 `App.tsx`、文案、样式、E2E、其他变更目录与 `openspec archive`

## Workflow follow-up

- 全部子任务完成后由协调者统一串行运行 `openspec archive`；本变更不自行归档。
