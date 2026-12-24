# Proposal

## Why

语言系统已经可用，但站点仍是圣诞、平安夜、北极和 Leo / Toronto 的默认任务。现在要把打开页面时看到的主题和默认任务，改成除夕、财神送宝，以及欧阳在上海的优先停靠。

## What Changes

- 指挥中心改为中文「财神除夕指挥中心」/「财神」，英文 `God of Wealth New Year's Eve Command` / `God of Wealth`。英文不用拼音 `Caishen`
- 界面文案去掉圣诞、圣诞老人、平安夜、雪橇、驯鹿、胡萝卜、北极等说法，改为除夕、财神、金元宝、恭喜发财相关用语
- 飞行者文案称为「财神」/ `God of Wealth`，呼号为「财神-01」/ `God of Wealth-01`
- 原「北极视角」改为「中天视角」/ `Zenith View`；证书改为除夕官方证书，印章为「除夕」
- 遥测改为「已派送元宝」「金元宝储备」
- 默认任务改为：中文收礼人「欧阳」，英文 `Ouyang`，城市上海 / `Shanghai`，礼物「老婆的冰激凌和念念的玩偶」，寄语「今夜月色真美」。礼物和寄语在中英界面都保留中文原文
- 默认优先城市从 Toronto 改为上海后，同步调整航线插入和开场镜头
- 中国城市问候：中文「恭喜发财」，英文 `Gong Xi Fa Cai`。其他城市改为当地语言的新年问候。自定义城市占位：中文「恭喜发财」，英文 `Happy New Year`
- 证书、影片叠字和导出文件名跟随新主题和默认收礼人
- 修复中英切换时顶栏高度跳动：桌面中文约 50px、英文约 35px。根因是 `--header` 等布局尺寸只写在中文语言标记下
- **BREAKING**：未锁定默认任务不再显示 Leo、Toronto、圣诞礼物和圣诞寄语；旧的默认展示文案不再保留
- 明确不做：不替换 3D 雪橇模型，不重绘品牌图标，不改配色和音效，不把镜头从北极地理区域改走，不重命名内部 `sleigh` / `toronto` 代码标识

## Capabilities

### New Capabilities

- `chuxi-mission-theme`: 除夕财神主题下的指挥名称、飞行文案、默认任务、上海优先停靠、城市问候，以及界面上去除圣诞相关说法

### Modified Capabilities

- `localized-mission-ui`: 品牌名、默认收礼人、默认任务、节日问候、优先信标、呼号和「本轮不改个人信息」等要求改为除夕财神主题与欧阳 / 上海默认任务
- `localized-export`: 证书仪式用语、影片名称、导出文件名和默认收礼人改为除夕财神主题与欧阳 / `Ouyang`
- `interface-language`: 切换界面语言后，顶栏高度和共用布局尺寸 MUST 保持稳定，不得因中英文切换而改变

## Impact

- 文案与城市内容：`src/content.ts`、`src/i18n/zh.ts`、`src/i18n/messages.ts`、`index.html`
- 布局尺寸：`src/style.css` 中 `--header`、`--gutter`、`--hud` 目前只在 `html[lang='zh-CN']` 下定义
- 默认任务与城市：`src/store/flightStore.ts`、`src/data/worldCities.ts`、`src/globe/flightArcs.ts`、`src/globe/radarGlobeEngine.ts`、`src/components/PriorityStopModal.tsx`
- 地球呼号牌：`src/globe/sleighBuilder.ts` 目前写死读取英文 `SANTA-01`，需改为跟随界面语言
- 导出：`src/exporters/certificate.ts`、`src/exporters/exportRadar.ts`
- 测试：现有断言 Leo、Toronto、北极星、圣诞问候的用例
- 文档：实现后更新 `ARCHITECTURE.md`、`GLOSSARY.md`
