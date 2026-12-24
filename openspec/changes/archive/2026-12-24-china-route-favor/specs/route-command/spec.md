# Spec Delta

## Purpose

在既有 `route-command` 能力上补充中国区域航线的编排约束：新增纯中国城市的「中国眷顾线」模式，加密默认全球航线东亚段的中国经停，并把八个新城市的坐标、国家归属、问候语与可选性固化为数据不变量。目的是让除夕财神巡航在中国境内的覆盖明显提升，同时不改变航线算法、模式派生机理、去重排序逻辑与既有任务 / 分享 / 导出能力，并保证四种模式都不出现重复站点或破坏东亚与大洋洲的地理邻接顺序。

## ADDED Requirements

### Requirement: 中国眷顾线作为第四种航线模式

`routeCitiesByMode` MUST 新增 `china-focus` 键，站点数 MUST 在 10 到 12 之间，MUST 包含 `CAN`、`SZX`、`CTU`、`HGH`、`XIY`、`CKG`、`WUH`、`NKG` 全部八个新 code，且 MUST 由这八个新城市与 `PEK`、`SHA`、`HKG`、`TPE` 组成；MUST NOT 包含非中国城市或重复 code。站点 MUST 按华北 → 华东 → 华中 → 东南 → 华南 → 西部 → 西北之类的地理邻接顺序编排。模式选择器 MUST 由 `routeCitiesByMode` 的键自动出现第四项，MUST NOT 修改 `routeMode.ts` 或 `FlightManifest.tsx`。

#### Scenario: 切到中国眷顾线
- **WHEN** 访客在航线模式选择器中选择「中国眷顾线」
- **THEN** 航线变为 10 到 12 个中国城市，含全部八个新 code，且不含首尔、东京、马尼拉等非中国城市

#### Scenario: 英文界面显示第四模式
- **WHEN** 访客切到英文界面并打开飞行清单
- **THEN** 模式选项为四项且第四项为 `China Focus Route`，对应航线仍只含中国城市

### Requirement: 默认全球航线加密中国城市并保持邻接顺序

默认 `global` 路线 MUST 在东亚段插入 4 到 6 个新中国城市，总站点数 MUST 在 30 到 34 之间，且 MUST 保持 `BKK → SIN → SYD → TPE → HKG → SHA → PEK → SEL → TYO` 的相对顺序与地理邻接语义。`eastAsiaCities` MAY 增加至多 2 个中国城市且总数 MUST NOT 超过 14；`expressCities` MUST 保持 12 城不变。默认上海优先城市插换与最短绕路插入 MUST NOT 退化为孤立大跳。

#### Scenario: 默认上海任务加载加密航线
- **WHEN** 访客以默认中文 / 欧阳 / 上海任务打开指挥中心
- **THEN** 默认航线为 30 到 34 站，其中中国城市较原四站增加 4 到 6 个，上海仍按优先城市替换

#### Scenario: 东亚与大洋洲顺序不被打乱
- **WHEN** 读取 `global` 与 `east-asia` 模式的站点序列
- **THEN** 默认全球航线原有九站索引严格递增，东亚线原有十二站相对顺序不变，中国新站点插在邻接位置且不产生重复 code

### Requirement: 中国城市坐标、归属与可选性数据完整

八个新 code MUST 在 `coordinates` 表中有经纬度，纬度 MUST 落在 18 到 54、经度 MUST 落在 73 到 135；其英文 country MUST 为 `China`、中文 country MUST 为 `中国`，中文问候语 MUST 为「恭喜发财」、英文问候语 MUST 为 `Gong Xi Fa Cai`。`selectableCities` 的按 code 去重与按名称排序逻辑 MUST NOT 改变，八个新 code MUST 全部出现在 `selectableCities` 中。各模式站点 code MUST 唯一。

#### Scenario: 新城市出现在规划器
- **WHEN** 访客打开定制城市列表并检索广州、成都、武汉
- **THEN** 三城均可选择且各自只有一项，坐标在中国范围内，国家与问候语按当前语言正确显示

#### Scenario: 模式内站点不重复
- **WHEN** 逐一读取四种模式的基础站点序列
- **THEN** 每种模式内 `code` 集合大小等于序列长度，且不出现同一城市的多次经停

## MODIFIED Requirements

### Requirement: 默认航线扩展并加密东亚段

默认 `global` 路线 MUST 在 30 到 34 城之间，MUST 保持大圆顺序合理，MUST 覆盖上海、北京、香港、台北、首尔、东京、新加坡、曼谷与悉尼，并 MUST 覆盖 `CAN`、`SZX`、`HGH`、`NKG`、`XIY` 等新增中国城市。默认优先城市上海插入或替换后，总站点数 MUST 仍落在 30 到 34 之间，且优先城市相邻航段 MUST NOT 退化为按最短绕路插入前的孤立大跳；东亚与大洋洲原有九站的相对顺序 MUST 保持不变。

#### Scenario: 默认上海任务加载扩展航线
- **WHEN** 访客以默认中文 / 欧阳 / 上海任务打开指挥中心
- **THEN** 航线包含 30 到 34 个站点，且包含上海、北京、香港、台北、首尔、东京、新加坡、曼谷、悉尼与新增中国城市

#### Scenario: 默认路线保持大圆顺序
- **WHEN** 读取默认 `global` 模式的站点序列
- **THEN** 东亚与大洋洲经停按地理邻接顺序衔接，上海不作为孤立插入点夹在无关大洲之间

### Requirement: 三种航线模式由模块级 store 管理

系统 MUST 提供四种模式：`global`（默认，30–34 城）、`east-asia`（东亚除夕线，至多 14 城）、`express`（精简 12 城）与 `china-focus`（中国眷顾线，10–12 个中国城市）。模式状态 MUST 由模块级 store 管理，MUST NOT 修改 `#gift=` 编码、MUST NOT 写入 `localStorage`、MUST NOT 要求修改 `App.tsx`。切换模式 MUST 同时清空当前下一站覆盖，模式列表 MUST 由 `routeCitiesByMode` 的键派生。

#### Scenario: 切换东亚除夕线
- **WHEN** 访客在航线模式选择器中选择「东亚除夕线」
- **THEN** 航线收缩为东亚与周边经停为主，默认上海仍在航线中，且下一站覆盖被清除

#### Scenario: 切换精简 12 城
- **WHEN** 访客在航线模式选择器中选择「精简 12 城」
- **THEN** 基础航线为 12 个全球代表城市，默认上海已包含其中时总站点数为 12，且覆盖被清除

#### Scenario: 切换回默认模式
- **WHEN** 访客重新选择「全球巡游」
- **THEN** 航线恢复为 30 到 34 站的扩展默认路线，分享链接编码与 `localStorage` 内容不变

#### Scenario: 切换到中国眷顾线
- **WHEN** 访客在航线模式选择器中选择「中国眷顾线」
- **THEN** 航线变为 10 到 12 个仅中国城市的站点，含全部八个新 code，且下一站覆盖被清除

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
