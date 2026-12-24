# Spec Delta

## Purpose

修订既有城市行为类型化要求：由「东京等收取白名单」改为「中国区域城市投放、区域外所有城市收取」，使行为分派、视觉分支与共享统计 store 统一使用中国区域规则。

## MODIFIED Requirements

### Requirement: 城市行为类型化支持投放与收取

系统 MUST 提供 `src/globe/cityBehavior.ts`，导出 `cityBehavior(city)` 返回 `'deliver'` 或 `'collect'`：城市属于 `isChinaCity` 判定的中国区域时 MUST 返回 `'deliver'`，其余城市 MUST 返回 `'collect'`。`DeliveryRecord` MUST 带 `kind` 字段；`RadarGlobeEngine` MUST 按 `kind` 分支调用 `drawDrop` 或 `drawCollect`，共享 store MUST 按行为分派派送或收取逻辑。`src/globe/beacons.ts` MUST 导出与 `drawDrop` 同签名的 `drawCollect`。

#### Scenario: 飞抵普通城市
- **WHEN** 财神飞抵上海、北京等中国区域城市
- **THEN** 引擎走投放涟漪分支，统计按派送增量累加并扣减储备，记录 `kind` 为 `deliver`

#### Scenario: 飞抵收取城市
- **WHEN** 财神飞抵东京、巴黎等区域外城市
- **THEN** 引擎走 `drawCollect` 分支，统计不增加已发放计数，记录 `kind` 为 `collect`
