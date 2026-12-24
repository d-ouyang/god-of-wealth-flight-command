# Proposal

## Why

中国区域已加密到 12 个投放城市，默认全球航线 32 城里东亚段很密。当前镜头在全局轨道下按全球比例取景，财神飞行形象与密集城市点挤在一起；用户希望「一进入中国区域就自动放大或自动切到追焦」，离开后再恢复。同时，现有规则是「除东京外几乎全为投放」，与用户想要的新叙事不一致：**中国区域的城市是财神投放，其它区域的所有城市都是财神收取金元宝**；投放与收取必须发出明显不同的音效。

用户追加了两点：① **两个元宝数值必须分开**——「在中国投放了多少元宝」与「在全球搜刮了多少元宝」各自独立累计并分开显示，因为分开才明确「中国投放、他处搜刮」；② **中国只有 9 个城市太少**，需要在默认全球航线、东亚线和中国眷顾线里增加更多中国城市，特别是边远地区（东北、西北、青藏、西南、海南、内蒙古等）。

## What Changes

- 新增 `china-region` 能力：定义中国区域（中国城市 code 白名单 + 经纬度范围 + 排除朝鲜半岛等邻区），规定中国区域投放、区域外收取的行为分派、自动追焦的进入与退出、手动操作优先与减少动效约束
- `src/globe/cityBehavior.ts` 反转规则：中国城市返回 `deliver`，其余城市返回 `collect`；自定义城市按坐标判定；优先停靠加成只对投放生效
- 新增收取音效：`nyeCues.collect` 与 `RadarAudio.collect()`，音色为清脆铜钱 / 金属收拢质感，与投放的 `bells()`（鞭炮 + 锣）明显区分；`App.tsx` 的 `arrived` 按 `event.kind` 分派
- `src/globe/radarGlobeEngine.ts` 增加自动聚焦状态机：进入中国区域（位置跨越或飞抵中国城市）且当前为全球轨道时自动切到财神追焦并放大到约 `1.9x`；离开中国区域后恢复进入前的机位与缩放；用户手动操作后本轮不再接管
- **元宝双数值**：`TelemetrySidebar` 分开显示「中国投放」（`stats.gifts`，沿用 `2,418,920,410` 基准线累加）与「全球搜刮」（`stats.collected`，从 `0` 起累计）；投放脉冲加在中国投放、收取脉冲加在全球搜刮；新增中英文案键 `hud.chinaDelivered` / `hud.collectedGifts`
- **中国城市扩容**：新增 8 个中国城市（含边远地区）——`HRB` 哈尔滨、`URC` 乌鲁木齐、`LXA` 拉萨、`KMG` 昆明、`SYX` 三亚、`HET` 呼和浩特、`LHW` 兰州、`XMN` 厦门（中国城市 code 共 20 个）；默认 `global` 32 → 40 城、`east-asia` 14 → 20 城、`china-focus` 12 → 20 城；同步补城市文案、坐标、可选城市列表与相应测试断言
- 同步更新受影响的既有测试断言（`cityBehavior`、`missionStatsStore`、`beacons.collect`、`radarAudio`、`nyeVoices`、`worldCities.china`、`routeMode`、`flightArcs.defaultRoute`、`telemetry`、`TelemetrySidebar.footer`）并补充新测试；`browser-acceptance` 增加自动聚焦与音效分派验收
- 产出功能文档 `docs/sdd/china-focus-and-collection/feature.md`；归档后更新 `HANDOFF.md`、`ARCHITECTURE.md`、`DESIGN.md`、`README.md`

## Capabilities

### New Capabilities

- `china-region`: 中国区域定义（20 个中国城市 + 边界 + 排除区）、投放 / 收取行为分派、进入自动追焦放大与离开恢复、手动优先和减少动效约束

### Modified Capabilities

- `mission-economy`: 修订「城市行为类型化支持投放与收取」，由「收取白名单含东京」改为「中国区域投放、区域外收取」
- `collection-visual`: 修订「东京飞抵分支与减少动效约束」，分支归属改为中国区域走投放涟漪、区域外走向心收取涟漪
- `festive-audio`: 新增「收取音效与投放音效区分」要求
- `live-telemetry`: 新增「中国投放与全球搜刮两个数值分开显示」要求
- `route-command`: 修订默认航线、四种模式、中国眷顾线、全球加密与城市数据要求，纳入 20 个中国城市与 8 个边远新城市及新站点数
- `browser-acceptance`: 修订「自动化验收覆盖关键交互」，补充自动追焦与投放 / 收取音效分派验收

## Impact

- 新增：`src/data/chinaRegion.ts` 及测试、`src/globe/autoFocus.ts` 及测试、`docs/sdd/china-focus-and-collection/feature.md`
- 修改：`src/globe/cityBehavior.ts`、`src/globe/radarGlobeEngine.ts`、`src/audio/nyeVoices.ts`、`src/audio/radarAudio.ts`、`src/App.tsx`、`src/components/TelemetrySidebar.tsx`、`src/content.ts`、`src/i18n/zh.ts`、`src/i18n/messages.ts`、`src/data/worldCities.ts`
- 测试：更新 `cityBehavior.test.ts`、`missionStatsStore.test.ts`、`beacons.collect.test.ts`、`radarAudio.test.ts`、`nyeVoices.test.ts`、`worldCities.china.test.ts`、`routeMode.test.ts`、`flightArcs.defaultRoute.test.ts`、`telemetry.test.ts`、`TelemetrySidebar.footer.test.tsx`，调整 `tests/e2e/acceptance.mjs`
- OpenSpec：新增 `openspec/changes/china-focus-and-collection/`，归档后生成 `openspec/specs/china-region/spec.md` 并更新 6 份主规格
- 不改 `#gift=` 编码、不改 `expressCities` 12 城、不引入后端或外部音频
