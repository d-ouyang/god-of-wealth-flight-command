# route-command Specification

## Purpose

规定财神除夕指挥中心的默认扩展航线、四种航线模式（含中国眷顾线）、中国区域城市加密与「设为下一站」覆盖的完整交互行为，确保路线密度提升后东亚经停与中国城市覆盖合理、模式切换与下一站插入可预测，同时飞行引擎与航线清单保持同步且不破坏既有的默认任务、分享链接与机位能力。

## Requirements

### Requirement: 默认航线扩展并加密东亚段

默认 `global` 路线 MUST 在 38 到 42 城之间，MUST 保持大圆顺序合理，MUST 覆盖上海、北京、香港、台北、首尔、东京、新加坡、曼谷、悉尼，并 MUST 覆盖 `CAN`、`SZX`、`HGH`、`NKG`、`XIY`、`HRB`、`URC`、`LXA`、`KMG`、`SYX`、`HET`、`LHW`、`XMN` 等中国城市。上海插入或替换后总数 MUST 仍落在 38 到 42 之间，且相邻航段 MUST NOT 退化为孤立大跳；东亚与大洋洲原有九站相对顺序 MUST 保持不变。

#### Scenario: 默认上海任务加载扩展航线
- **WHEN** 访客以默认中文 / 欧阳 / 上海任务打开指挥中心
- **THEN** 航线包含 38 到 42 个站点，且包含上海、北京、香港、台北、首尔、东京、新加坡、曼谷、悉尼与边远新增中国城市

#### Scenario: 默认路线保持大圆顺序
- **WHEN** 读取默认 `global` 模式的站点序列
- **THEN** 东亚与大洋洲经停按地理邻接顺序衔接，上海不作为孤立插入点夹在无关大洲之间

### Requirement: 四种航线模式由模块级 store 管理

系统 MUST 提供四种模式：`global`（默认，38–42 城）、`east-asia`（东亚除夕线，至多 22 城）、`express`（精简 12 城）与 `china-focus`（中国眷顾线，18–22 个中国城市）。模式状态 MUST 由模块级 store 管理，MUST NOT 修改 `#gift=` 编码、MUST NOT 写入 `localStorage`、MUST NOT 要求修改 `App.tsx`。切换模式 MUST 同时清空当前下一站覆盖，模式列表 MUST 由 `routeCitiesByMode` 的键派生。

#### Scenario: 切换东亚除夕线
- **WHEN** 访客在航线模式选择器中选择「东亚除夕线」
- **THEN** 航线收缩为东亚与周边经停为主，默认上海仍在航线中，且下一站覆盖被清除

#### Scenario: 切换精简 12 城
- **WHEN** 访客在航线模式选择器中选择「精简 12 城」
- **THEN** 基础航线为 12 个全球代表城市，默认上海已包含其中时总站点数为 12，且覆盖被清除

#### Scenario: 切换回默认模式
- **WHEN** 访客重新选择「全球巡游」
- **THEN** 航线恢复为 38 到 42 站的扩展默认路线，分享链接编码与 `localStorage` 内容不变

#### Scenario: 切换到中国眷顾线
- **WHEN** 访客在航线模式选择器中选择「中国眷顾线」
- **THEN** 航线变为 18 到 22 个仅中国城市的站点，含全部 20 个 `chinaCityCodes`，且下一站覆盖被清除

### Requirement: 航线清单提供模式选择器

`FlightManifest.tsx` MUST 增加读取 `messages.content.command.routeMode` 与 `messages.content.stage.routeModes` 的航线模式选择器，MUST 显示当前模式与当前实际站点总数，并 MUST 按当前模式渲染站点列表。选择器 MUST 提供四项模式，`stage.routeModes` MUST 与 `routeCitiesByMode` 的键顺序对应。

#### Scenario: 打开飞行清单切换模式
- **WHEN** 访客打开飞行清单并把航线模式从「全球巡游」切到「精简 12 城」
- **THEN** 选择器显示「精简 12 城」，清单站点总数变为 12，列表内容与新航线一致

#### Scenario: 英文界面显示英文模式名
- **WHEN** 访客切换到英文界面并打开飞行清单
- **THEN** 模式选择器标签为 `Route mode`，选项为 `Global Cruise`、`East Asia Route`、`Express 12`、`China Focus Route`

#### Scenario: 中文界面显示中国眷顾线
- **WHEN** 访客以默认中文打开飞行清单并选择「中国眷顾线」
- **THEN** 第四项模式名为「中国眷顾线」，清单站点总数与纯中国航线一致，且不出现重复站点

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

本能力 MUST NOT 改变中文默认、欧阳 / 上海、`#gift=` 还原、四机位、`1x/2x/3x` 速度（倍率 3/6/9）、音效开关、导出预览与现有 E2E 断言。

#### Scenario: 默认任务与分享链接仍可用
- **WHEN** 访客在扩展航线下锁定优先停靠并从 `#gift=` 链接还原
- **THEN** 默认中文、欧阳 / 上海、四机位与链接还原行为与之前一致

### Requirement: 中国眷顾线作为第四种航线模式

`routeCitiesByMode` MUST 提供 `china-focus` 键，站点数 MUST 在 18 到 22 之间且 MUST 全部由中国城市组成：原 12 个（`PEK`、`NKG`、`SHA`、`HGH`、`WUH`、`TPE`、`HKG`、`SZX`、`CAN`、`CKG`、`CTU`、`XIY`）加新增 8 个（`HRB`、`URC`、`LXA`、`KMG`、`SYX`、`HET`、`LHW`、`XMN`）。MUST NOT 包含非中国城市或重复 code；站点 MUST 按地理邻接顺序编排。模式选择器 MUST 由 `routeCitiesByMode` 的键自动出现第四项，MUST NOT 修改 `routeMode.ts` 或 `FlightManifest.tsx`。

#### Scenario: 切到中国眷顾线
- **WHEN** 访客在航线模式选择器中选择「中国眷顾线」
- **THEN** 航线变为 18 到 22 个中国城市，含全部 20 个中国 code 与 8 个新边远城市，不含首尔、东京、马尼拉等非中国城市

#### Scenario: 英文界面显示第四模式
- **WHEN** 访客切到英文界面并打开飞行清单
- **THEN** 模式选项为四项且第四项为 `China Focus Route`，对应航线仍只含中国城市

### Requirement: 默认全球航线加密中国城市并保持邻接顺序

默认 `global` 路线 MUST 在东亚段加入 `HRB`、`URC`、`LXA`、`KMG`、`SYX`、`HET`、`LHW`、`XMN` 8 个新中国城市（中国城市 9 → 17），总站点数 MUST 保持 40；17 个中国城市 MUST 在序列中连续相邻、MUST NOT 被非中国城市分隔，连续顺序 MUST 为 `TPE → HKG → SZX → CAN → XMN → HGH → SHA → NKG → SYX → KMG → LXA → URC → LHW → XIY → HET → PEK → HRB`，且 `KMG` 前邻 MUST 为 `SYX`、后邻 MUST 为 `LXA`。路线 MUST 保持 `BKK → SIN → SYD → TPE → HKG → SHA → PEK → SEL → TYO` 相对顺序；`eastAsiaCities` MUST 为 20 城；`expressCities` MUST 保持 12 城不变。

#### Scenario: 默认上海任务加载加密航线
- **WHEN** 访客以默认中文 / 欧阳 / 上海任务打开指挥中心
- **THEN** 默认航线为 40 站，中国城市 17 个且连续相邻，昆明前后为国内城市，上海仍按优先城市替换

#### Scenario: 东亚与大洋洲顺序不被打乱
- **WHEN** 读取 `global` 与 `east-asia` 模式的站点序列
- **THEN** 默认全球航线原有九站索引严格递增，东亚线原有十二站相对顺序不变，中国新站点集中在连续段内且不产生重复 code

#### Scenario: 国内段连续无断点
- **WHEN** 读取默认 `global` 路线中全部中国城市索引
- **THEN** 索引为连续整数区间，区间内不含 `BKK`、`SIN`、`SYD`、`SEL` 等非中国城市

### Requirement: 中国城市坐标、归属与可选性数据完整

20 个中国 `chinaCityCodes` MUST 在 `coordinates` 表中有经纬度，纬度 MUST 落在 18 到 54、经度 MUST 落在 73 到 135；其英文 country MUST 为 `China`、中文 country MUST 为 `中国`，中文问候语 MUST 为「恭喜发财」、英文问候语 MUST 为 `Gong Xi Fa Cai`。`selectableCities` 的按 code 去重与按名称排序逻辑 MUST NOT 改变，20 个中国城市 MUST 全部出现在 `selectableCities` 中。各模式站点 code MUST 唯一。

#### Scenario: 新城市出现在规划器
- **WHEN** 访客打开定制城市列表并检索哈尔滨、乌鲁木齐、拉萨、三亚、厦门
- **THEN** 五城均可选择且各自只有一项，坐标在中国范围内，国家与问候语按当前语言正确显示

#### Scenario: 模式内站点不重复
- **WHEN** 逐一读取四种模式的基础站点序列
- **THEN** 每种模式内 `code` 集合大小等于序列长度，且不出现同一城市的多次经停
