# route-command Specification

## Purpose

规定财神除夕指挥中心的默认扩展航线、三种航线模式与「设为下一站」覆盖的完整交互行为，确保路线密度提升后东亚经停覆盖合理、模式切换与下一站插入可预测，同时飞行引擎与航线清单保持同步且不破坏既有的默认任务、分享链接与机位能力。

## Requirements

### Requirement: 默认航线扩展并加密东亚段

默认 `global` 路线 MUST 在 26 到 28 城之间，MUST 保持大圆顺序合理，并 MUST 覆盖上海、北京、香港、台北、首尔、东京、新加坡、曼谷与悉尼。默认优先城市上海插入或替换后，总站点数 MUST 仍落在 26 到 28 之间，且优先城市相邻航段 MUST NOT 退化为按最短绕路插入前的孤立大跳。

#### Scenario: 默认上海任务加载扩展航线
- **WHEN** 访客以默认中文 / 欧阳 / 上海任务打开指挥中心
- **THEN** 航线包含 26 到 28 个站点，且包含上海、北京、香港、台北、首尔、东京、新加坡、曼谷与悉尼

#### Scenario: 默认路线保持大圆顺序
- **WHEN** 读取默认 `global` 模式的站点序列
- **THEN** 东亚与大洋洲经停按地理邻接顺序衔接，上海不作为孤立插入点夹在无关大洲之间

### Requirement: 三种航线模式由模块级 store 管理

系统 MUST 提供 `global`（默认，扩后 26–28 城）、`east-asia`（东亚除夕线）与 `express`（精简 12 城）三种模式。模式状态 MUST 由模块级 store 管理，MUST NOT 修改 `#gift=` 编码、MUST NOT 写入 `localStorage`、MUST NOT 要求修改 `App.tsx`。切换模式 MUST 同时清空当前下一站覆盖。

#### Scenario: 切换东亚除夕线
- **WHEN** 访客在航线模式选择器中选择「东亚除夕线」
- **THEN** 航线收缩为东亚与周边经停为主，默认上海仍在航线中，且下一站覆盖被清除

#### Scenario: 切换精简 12 城
- **WHEN** 访客在航线模式选择器中选择「精简 12 城」
- **THEN** 基础航线为 12 个全球代表城市，默认上海已包含其中时总站点数为 12，且覆盖被清除

#### Scenario: 切换回默认模式
- **WHEN** 访客重新选择「全球巡游」
- **THEN** 航线恢复为 26 到 28 站的扩展默认路线，分享链接编码与 `localStorage` 内容不变

### Requirement: 航线清单提供模式选择器

`FlightManifest.tsx` MUST 增加读取 `messages.content.command.routeMode` 与 `messages.content.stage.routeModes` 的航线模式选择器，MUST 显示当前模式与当前实际站点总数，并 MUST 按当前模式渲染站点列表。

#### Scenario: 打开飞行清单切换模式
- **WHEN** 访客打开飞行清单并把航线模式从「全球巡游」切到「精简 12 城」
- **THEN** 选择器显示「精简 12 城」，清单站点总数变为 12，列表内容与新航线一致

#### Scenario: 英文界面显示英文模式名
- **WHEN** 访客切换到英文界面并打开飞行清单
- **THEN** 模式选择器标签为 `Route mode`，选项为 `Global Cruise`、`East Asia Route`、`Express 12`

### Requirement: 城市信息支持设为下一站与清除

`CityInfo.tsx` MUST 增加读取 `messages.content.stage.setNextStop` 的「设为下一站」按钮，点击后 MUST 调用 `setNextStop(city)` 将该城市插入当前航段终点之后，且 MUST NOT 在路线中产生重复站点。再次点击同一城市 MUST 清除覆盖；切换航线模式 MUST 清除覆盖。

#### Scenario: 把城市插到当前航段之后
- **WHEN** 访客点选一个城市并点击「设为下一站」
- **THEN** 该城市出现在当前航段终点之后，航线其余站点顺序保持，且该城市仅出现一次

#### Scenario: 再次点击同一城市清除覆盖
- **WHEN** 访客对已设为下一站的同一城市再次点击「设为下一站」
- **THEN** 下一站覆盖被清除，航线恢复为当前模式的基础路线

#### Scenario: 切换模式清除下一站覆盖
- **WHEN** 访客设置下一站覆盖后切换航线模式
- **THEN** 覆盖被清除，新模式下不包含先前覆盖城市的额外插入

### Requirement: 飞行引擎订阅并无缝重建航线

`RadarGlobeEngine` MUST 订阅航线模式与下一站覆盖变化，并在变化时重建 `Flight` 与飞行弧线。重建 MUST 保持当前 `priority`、`mode`、`focus`、`motion` 与 `zoom` 不变；若新航线仍包含当前航段终点，MUST 保持继续飞向该终点并沿用飞行进度。引擎 `dispose()` MUST 取消订阅。

#### Scenario: 切换模式保持机位与优先城市
- **WHEN** 访客在非默认机位下切换航线模式
- **THEN** 引擎重建 `Flight` 与弧线，当前 `priority` 与机位保持原值，不触发镜头重置

#### Scenario: 设置下一站后立即更新飞行弧线
- **WHEN** 访客点击「设为下一站」
- **THEN** 引擎订阅触发重建，新覆盖城市位于当前航段终点之后，飞行进度与镜头保持连续

### Requirement: 保持既有任务与验收能力

本能力 MUST NOT 改变中文默认、欧阳 / 上海、`#gift=` 还原、四机位、`1x/3x/6x` 速度、音效开关、导出预览与现有 E2E 断言。

#### Scenario: 默认任务与分享链接仍可用
- **WHEN** 访客在扩展航线下锁定优先停靠并从 `#gift=` 链接还原
- **THEN** 默认中文、欧阳 / 上海、四机位与链接还原行为与之前一致
