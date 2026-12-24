# Spec Delta

## Purpose

修订航线与城市数据要求，把中国城市由 12 个扩到 20 个并纳入 8 个边远地区新城市（哈尔滨、乌鲁木齐、拉萨、昆明、三亚、呼和浩特、兰州、厦门）：默认全球航线加密到 40 城、东亚除夕线到 20 城、中国眷顾线到 20 城，同时保持既有相对顺序、模式管理与分享链接语义不变。

## MODIFIED Requirements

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

### Requirement: 中国眷顾线作为第四种航线模式

`routeCitiesByMode` MUST 提供 `china-focus` 键，站点数 MUST 在 18 到 22 之间且 MUST 全部由中国城市组成：原 12 个（`PEK`、`NKG`、`SHA`、`HGH`、`WUH`、`TPE`、`HKG`、`SZX`、`CAN`、`CKG`、`CTU`、`XIY`）加新增 8 个（`HRB`、`URC`、`LXA`、`KMG`、`SYX`、`HET`、`LHW`、`XMN`）。MUST NOT 包含非中国城市或重复 code；站点 MUST 按地理邻接顺序编排。模式选择器 MUST 由 `routeCitiesByMode` 的键自动出现第四项，MUST NOT 修改 `routeMode.ts` 或 `FlightManifest.tsx`。

#### Scenario: 切到中国眷顾线
- **WHEN** 访客在航线模式选择器中选择「中国眷顾线」
- **THEN** 航线变为 18 到 22 个中国城市，含全部 20 个中国 code 与 8 个新边远城市，不含首尔、东京、马尼拉等非中国城市

#### Scenario: 英文界面显示第四模式
- **WHEN** 访客切到英文界面并打开飞行清单
- **THEN** 模式选项为四项且第四项为 `China Focus Route`，对应航线仍只含中国城市

### Requirement: 默认全球航线加密中国城市并保持邻接顺序

默认 `global` 路线 MUST 在东亚段加入 `HRB`、`URC`、`LXA`、`KMG`、`SYX`、`HET`、`LHW`、`XMN` 8 个新中国城市（中国城市 9 → 17），总站点数 MUST 在 38 到 42 之间，且 MUST 保持 `BKK → SIN → SYD → TPE → HKG → SHA → PEK → SEL → TYO` 的相对顺序。`eastAsiaCities` MUST 加入 `KMG`、`URC`、`LXA`、`HRB`、`SYX`、`HET` 至 20 城且不超过 22；`expressCities` MUST 保持 12 城不变。

#### Scenario: 默认上海任务加载加密航线
- **WHEN** 访客以默认中文 / 欧阳 / 上海任务打开指挥中心
- **THEN** 默认航线为 38 到 42 站，其中中国城市 16 到 18 个，含 8 个新增边远城市，上海仍按优先城市替换

#### Scenario: 东亚与大洋洲顺序不被打乱
- **WHEN** 读取 `global` 与 `east-asia` 模式的站点序列
- **THEN** 默认全球航线原有九站索引严格递增，东亚线原有十二站相对顺序不变，中国新站点插在邻接位置且不产生重复 code

### Requirement: 中国城市坐标、归属与可选性数据完整

20 个中国 `chinaCityCodes` MUST 在 `coordinates` 表中有经纬度，纬度 MUST 落在 18 到 54、经度 MUST 落在 73 到 135；其英文 country MUST 为 `China`、中文 country MUST 为 `中国`，中文问候语 MUST 为「恭喜发财」、英文问候语 MUST 为 `Gong Xi Fa Cai`。`selectableCities` 的按 code 去重与按名称排序逻辑 MUST NOT 改变，20 个中国城市 MUST 全部出现在 `selectableCities` 中。各模式站点 code MUST 唯一。

#### Scenario: 新城市出现在规划器
- **WHEN** 访客打开定制城市列表并检索哈尔滨、乌鲁木齐、拉萨、三亚、厦门
- **THEN** 五城均可选择且各自只有一项，坐标在中国范围内，国家与问候语按当前语言正确显示

#### Scenario: 模式内站点不重复
- **WHEN** 逐一读取四种模式的基础站点序列
- **THEN** 每种模式内 `code` 集合大小等于序列长度，且不出现同一城市的多次经停
