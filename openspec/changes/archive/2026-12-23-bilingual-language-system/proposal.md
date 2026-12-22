# Proposal

## Why

当前站点界面是英文，文案虽集中在 `src/content.ts`，但每个键只有一份英文。后续要把站点改成自己的中文场景；若只把英文写死成中文，后面还要再改一轮，也无法保留英文界面。现在需求已经对齐，需要先把完整双语切换做成可切换、可记忆、可导出的语言系统。

## What Changes

- 新增中英双语语言系统：配置中同时保留两套文案，按当前界面语言读取
- 默认界面语言为中文；不跟随浏览器语言
- 顶栏提供 `中文` / `EN` 切换，手机顶栏也保留
- 记住访客语言偏好；`#gift=` 任务链接不携带语言
- 顶栏、HUD、弹窗、地球标签、雷达方位、证书、影片叠字、导出文件名一起切换
- 列表城市的名称、国家、天气随语言切换；当地节日问候保持原文
- 现有默认呼号、默认礼物、默认寄语提供中英两套显示；默认收礼人本轮仍为 `Leo`
- 自托管 Noto Sans SC，供中文界面、Canvas 标签和证书使用
- 移除页脚署名 `Template by VibeFather`
- 明确不做：不改默认收礼人为「欧阳」，不替换默认城市或指挥中心为新的个人信息，不自动翻译用户填写内容，不改 3D 飞行、航线、音效和导出时长

## Capabilities

### New Capabilities

- `interface-language`: 界面语言的默认值、切换、偏好记忆、缺译回退，以及语言与任务链接的边界
- `localized-mission-ui`: 指挥界面、城市信息、地球标签、雷达方位和页脚在中英界面下的展示行为
- `localized-export`: 证书、影片叠字和导出文件名随界面语言变化的行为

### Modified Capabilities

- 无。当前项目还没有既有 OpenSpec 规格。

## Impact

- 文案与城市内容：`src/content.ts`、`src/data/worldCities.ts`
- 界面与总控：`src/App.tsx`、`src/main.tsx`、`index.html`、`src/components/*`
- 地球与雷达绘制：`src/globe/beacons.ts`、`src/globe/sleighBuilder.ts`、`src/components/CrtRadarScope.tsx`
- 导出：`src/exporters/certificate.ts`、`src/exporters/exportRadar.ts`
- 依赖：新增本地字体 `@fontsource/noto-sans-sc`
- 文档：实现后需更新 `ARCHITECTURE.md`
