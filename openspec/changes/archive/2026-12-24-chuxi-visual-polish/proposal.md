# Proposal

## Why

项目已经完成除夕财神主题、双语系统和欧阳 / 上海默认任务，但说明文档仍混有圣诞模板内容，财神飞行图体积偏大，中天镜头、雷达岸线和极光氛围也仍保留原北极模板行为。本轮把这些现状统一到当前财神除夕产品，并完成最后一轮舞台视觉收尾。

## What Changes

- 校正 `ARCHITECTURE.md`、`README.md`、`DESIGN.md`、`GLOSSARY.md`，使文档与当前源码、主规格和产品主题一致
- 优化本地财神飞行素材，在保持透明底、红袍财神、金元宝、默认朝右和向左飞时水平翻转的前提下，控制素材长边与文件体积
- 将「中天视角」从北极点附近改为俯视当前优先停靠城市上空，默认任务下对应上海
- 将 CRT 雷达底图从北大西洋扇区改为东亚扇区，同时保留扫描、距离圈、方位字和减少动效行为
- 将 WebGL 极光冠与 Canvas 极光帷幕的主色从圣诞青绿 / 冷蓝调整为暖金 / 暗红，并保留夜空冷色层次
- 保持现有四机位、飞行速度、音效、城市点选、规划器、分享、导出和 Canvas 降级能力

## Capabilities

### New Capabilities

- `mission-visualization`: 规定财神除夕任务舞台的飞行素材、中天镜头、雷达扇区和极光氛围等可观察视觉行为

### Modified Capabilities

无。本轮新增可视化行为规格，不修改现有主题、语言、任务或导出能力的要求。

## Impact

- 文档：`ARCHITECTURE.md`、`README.md`、`DESIGN.md`、`GLOSSARY.md`、`HANDOFF.md`
- 飞行素材：`src/assets/caishen-flight.png` 或同内容本地 WebP、`src/globe/flightSprite.ts`、`src/globe/flightSprite.test.ts`
- 镜头与雷达：`src/globe/radarGlobeEngine.ts`、`src/components/CrtRadarScope.tsx` 及新增测试
- 极光：`src/globe/atmosphereShader.ts`、`src/globe/polarCurtain.ts`、必要时 `src/globe/canvasFallback.ts`
- OpenSpec：新增 `openspec/changes/chuxi-visual-polish/`，完成后归档并生成 `openspec/specs/mission-visualization/spec.md`
