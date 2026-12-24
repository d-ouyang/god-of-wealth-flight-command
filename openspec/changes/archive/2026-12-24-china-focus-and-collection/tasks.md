# Tasks

## 1. 规格与功能文档

- [x] 1.1 完成 `proposal.md`、`design.md`、`specs/**` 与 `tasks.md`，`openspec validate china-focus-and-collection --strict` 通过
- [x] 1.2 `docs/sdd/china-focus-and-collection/feature.md` 与 `specs/china-region/spec.md` 的行为规则一致（含双数值与 20 个中国城市）

## 2. 中国城市扩容（TDD）

- [x] 2.1 先在 `src/data/worldCities.china.test.ts` 加 8 个新 code（`HRB`、`URC`、`LXA`、`KMG`、`SYX`、`HET`、`LHW`、`XMN`）与国家 / 坐标 / 可选性断言；运行确认失败原因是新城市不存在
- [x] 2.2 在 `src/content.ts` 的 `cityContent` 加 8 条英文条目（country `China`、greeting `chinese`、简短天气），在 `src/i18n/zh.ts` 的 `zhCityNames` 加 8 条中文，在 `src/i18n/messages.ts` 的 `chineseCityCodes` 加 8 个 code
- [x] 2.3 在 `src/data/worldCities.ts` 的 `coordinates` 补 8 组坐标，把 8 城加入 `routeCities`（32 → 40）、`eastAsiaCities`（14 → 20，新增 `KMG`、`URC`、`LXA`、`HRB`、`SYX`、`HET`）、`chinaFocusCities`（12 → 20）；`expressCities` 保持 12，`selectableCities` 去重排序逻辑不动
- [x] 2.4 按地理邻接顺序编排，保持原东亚 / 大洋洲九站与 `east-asia` 原 12 站相对顺序；不修改 `src/globe/routeMode.ts` 与 `src/components/FlightManifest.tsx`（模式选择器由数据派生）
- [x] 2.5 更新 `src/data/worldCities.china.test.ts`、`src/globe/routeMode.test.ts`、`src/globe/flightArcs.defaultRoute.test.ts` 的长度与集合断言到新数字（`global` 38–42 / 实测 40、`east-asia` 20、`china-focus` 20、`express` 12），保留原有语义断言的强度
- [x] 2.6 核对 `src/store/telemetry.test.ts` 默认首 4 站仍为中国城市，跑绿相关测试

## 3. 中国区域定义与行为反转（TDD）

- [x] 3.1 写 `src/data/chinaRegion.test.ts`：20 个中国 code 全部为真、`SEL` / `TYO` 为假、`MNL` / `BKK` / `SIN` / `SYD` 在边界外、`CST` 中国 / 国外坐标分别判定、`margin` 1.5 扩大边界、`SYX`（18.25°N）在 `margin = 0` 区域内；运行确认失败
- [x] 3.2 新增 `src/data/chinaRegion.ts` 最小实现（`chinaCityCodes` 20 个、`chinaBounds`、`chinaExclusions`、`isChinaPoint`、`isChinaCity`），跑绿 3.1
- [x] 3.3 更新 `src/globe/cityBehavior.test.ts`：中国城市 `deliver`、区域外（`TYO`、`SEL`、`PAR`、`SIN`）`collect`、`CST` 坐标判定；改 `src/globe/cityBehavior.ts` 用 `isChinaCity`，跑绿
- [x] 3.4 更新 `src/store/missionStatsStore.test.ts`：区域外城市改断言 `kind: 'collect'` 与储备回升，投放用 `SHA`；断言非中国优先城市飞抵不加已派送、不加优先加成
- [x] 3.5 更新 `src/globe/beacons.collect.test.ts` 中依赖「东京是唯一 collect」的静态断言为「区域外城市走 `drawCollect`、中国城市走 `drawDrop`」

## 4. 双数值：中国投放 vs 全球搜刮（TDD）

- [x] 4.1 在 `src/content.ts` 与 `src/i18n/zh.ts` 的 `hud` 新增 `chinaDelivered`（`Delivered in China` / `中国投放`）与 `collectedGifts`（`Collected Worldwide` / `全球搜刮`）；保留 `hud.gifts` 旧键
- [x] 4.2 先更新 `src/store/telemetry.test.ts`、`src/components/TelemetrySidebar.footer.test.tsx` 的标签断言，并新增两读数额、脉冲分派与持久化恢复断言；运行确认失败
- [x] 4.3 修改 `src/components/TelemetrySidebar.tsx`：分开显示「中国投放」（`stats.gifts`）与「全球搜刮」（`stats.collected`，初始 0），`delivery-pulse` 按最近记录 `kind` 分派到对应读数；保留 `reserve`、最近派送、`Mach` / `ETA`、`aria-valuenow` 与中英切换；跑绿 4.2
- [x] 4.4 在 `missionStatsStore.test.ts` 断言 `gifts` 与 `collected` 互不影响且刷新后同时恢复

## 5. 收取音效（TDD）

- [x] 5.1 先补 `src/audio/nyeVoices.test.ts` 与 `src/audio/radarAudio.test.ts`：`collect` cue 存在且与 `bells` 音色不同、音量 `≤ 0.32`、默认静音时 `collect()` 不建 `AudioContext`、开启后正确调度；运行确认失败
- [x] 5.2 在 `src/audio/nyeVoices.ts` 新增 `collect` cue、`src/audio/radarAudio.ts` 新增 `collect()`，跑绿 5.1
- [x] 5.3 修改 `src/App.tsx` 的 `arrived` 回调按 `event.kind` 分派 `bells()` / `collect()`，补对应断言

## 6. 自动聚焦状态机（TDD）

- [x] 6.1 先写 `src/globe/autoFocus.test.ts`：覆盖从外进入、飞抵中国城市、初始在区域内不立即触发、离开 1.5° 滞回后恢复、每次进入只触发一次、手动接管后不再接管、离开后重新武装、`mode !== 0` 不接管；运行确认失败
- [x] 6.2 新增 `src/globe/autoFocus.ts` 纯状态机，跑绿 6.1
- [x] 6.3 在 `src/globe/radarGlobeEngine.ts` 接入：`frame.pos` 反算经纬度、`isChinaPoint` 进入与 1.5° 滞回、切 `mode 1` 与 `targetZoom = 1.9`、`events.mode` 同步、手动操作置 `armed = false`、`setPriority` / `rebuildRoute` 清理、`reduced` 即时到位、不新增计时器
- [x] 6.4 手动验证：默认打开保持全球轨道；6x 下首次飞抵中国城市后追焦按钮选中；离开中国区域后恢复；手动点击机位后不再被接管

## 7. e2e 与全量验证

- [x] 7.1 更新 `tests/e2e/acceptance.mjs`：在合适场景以 `6x` 等待首次飞抵中国城市，断言「财神追焦」选中再手动点回「全球轨道」；断言「中国投放」与「全球搜刮」两读数可见；5 个场景全部通过
- [x] 7.2 运行 `npm test`、`npm run build`、`npm run test:e2e`、`openspec validate --all --strict`，四项全绿
- [x] 7.3 浏览器核对：默认中文与欧阳 / 上海、自动追焦与恢复、手动接管、投放涟漪与收取涟漪、音效开关、两读数额与脉冲、飞行清单 4 模式（40 / 20 / 20 / 12）、窄屏无横向溢出、无脚本错误与 React key 警告
- [x] 7.4 更新 `ARCHITECTURE.md`、`DESIGN.md`、`README.md`、`HANDOFF.md` 的相关描述与测试数；逐项勾选本清单

## 8. 归档提交（协调者）

- [x] 8.1 串行归档 `china-focus-and-collection`，并按 OpenSpec 提示手工维护主规格残留（例如 `collection-visual` 被替换 requirement 的「东京」标题改为中国区域表述）
- [x] 8.2 归档提交与 `HANDOFF.md` 基线更新，确认工作区干净
