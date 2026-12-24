# Spec Delta

## Purpose

修订默认全球航线：17 个中国城市连续成段（昆明前后均为国内城市），并同步速度档位 `1x/2x/3x`（倍率 3/6/9）。

## MODIFIED Requirements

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

### Requirement: 保持既有任务与验收能力

本能力 MUST NOT 改变中文默认、欧阳 / 上海、`#gift=` 还原、四机位、`1x/2x/3x` 速度（倍率 3/6/9）、音效开关、导出预览与现有 E2E 断言。

#### Scenario: 默认任务与分享链接仍可用
- **WHEN** 访客在扩展航线下锁定优先停靠并从 `#gift=` 链接还原
- **THEN** 默认中文、欧阳 / 上海、四机位与链接还原行为与之前一致
