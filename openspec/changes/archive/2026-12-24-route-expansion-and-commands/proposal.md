# Proposal

## Why

当前默认航线 `routeCities` 固定 20 城，优先城市上海插入后也只有 21 站，东亚除夕夜的巡游覆盖偏稀疏，用户无法调整整体路线密度，也难以把某个城市立即插到当前航段之后。指挥中心需要更丰富的默认经停城市，以及不破坏既有 `#gift=` 分享、默认欧阳 / 上海和四机位体验的轻量路线交互。

## What Changes

- 将默认 `routeCities` 从 20 城扩展到 27 城，保持大圆顺序合理，并加密东亚与大洋洲经停（上海、北京、香港、台北、首尔、东京、新加坡、曼谷、悉尼等）
- 新增 `route-command` 能力：模块级航线模式 store，提供 `global`（默认扩后 27 城）、`east-asia`（东亚除夕线）、`express`（精简 12 城）三种模式
- 在 `FlightManifest.tsx` 增加航线模式选择器，读取预置文案键 `messages.content.command.routeMode` 与 `messages.content.stage.routeModes`
- 在 `CityInfo.tsx` 增加「设为下一站」按钮，读取 `messages.content.stage.setNextStop`，调用 `setNextStop(city)` 将城市插到当前航段之后；再次点击同一城或切换模式清除覆盖
- `RadarGlobeEngine` 订阅航线模式与下一站覆盖变化，无缝重建 `Flight`，保持当前 `priority` 与机位不变
- 更新 `flightArcs.defaultRoute.test.ts` 并新增 `routeMode.test.ts`，覆盖模式切换、下一站覆盖、默认东亚优先与清除逻辑

## Capabilities

### New Capabilities

- `route-command`: 规定默认扩展航线、三种航线模式、下一站覆盖与飞行引擎重建同步的可观察行为

### Modified Capabilities

（无）

## Impact

- 路线数据：`src/data/worldCities.ts`
- 航线与模式：`src/globe/flightArcs.ts`、新增 `src/globe/routeMode.ts`、`src/globe/radarGlobeEngine.ts`
- 交互组件：`src/components/FlightManifest.tsx`、`src/components/CityInfo.tsx`
- 测试：`src/globe/flightArcs.defaultRoute.test.ts`、新增 `src/globe/routeMode.test.ts`
- 规格：`openspec/changes/route-expansion-and-commands/**`
- 不改动 `App.tsx`、`content.ts`、`i18n/zh.ts`、`style.css`、`scene.ts`、`store/**`、`package.json`、E2E 验收脚本及其他变更目录
