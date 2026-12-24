# Proposal

## Why

当前导出弹窗只有「飞行证书」与「财神巡航」两个页签：证书只印优先任务信息，影片叠字是静态仪表标记，访客无法把这一夜的实时派送成果做成可分享的竖版图片，也看不到下一站、ETA 与已派送元宝的联动。共享基座已把 `getMissionStats()` / `subscribeMissionStats()`、`recentDeliveries()` 与海报、遥测、复制相关的中英文案键一次加齐并冻结，使得本方向可以在完全独立的文件白名单内补齐分享链路，而不用碰文案、状态或引擎层。

## What Changes

- 新增 `src/exporters/poster.ts`：`drawPoster()` 以纯 Canvas 绘制 `1080 × 1920` 竖版分享海报，使用暖金 / 暗红 / 象牙白、边框、星点与金元宝图形，展示预置中英文案、优先城市、收礼人、已派送元宝、储备百分比、最近派送与航线标签
- `src/components/ExportModal.tsx` 增加「分享海报」第三页签：预览调用 `drawPoster`，下载用现有 `saveFile(..., copy.posterFile, priority.recipient, 'png')`，并提供「复制海报」按钮，用 `navigator.clipboard.write` + `ClipboardItem` 复制 PNG blob，成功 / 失败显示预置提示，不支持时隐藏按钮
- `src/exporters/certificate.ts` 从共享 store 读遥测，在证书底部增加一行摘要（千分位元宝数、储备百分比、最近派送数），保持 `drawCertificate` 既有调用方式不变
- `src/exporters/exportRadar.ts` 的 `previewFilm()` 接受可选 `frame` / `stats` 叠字参数并显示下一站、ETA、已派送元宝；`ExportModal` 用现有 `audio` prop 在录制起止调用 `fanfare()`
- `src/components/export.css` 增加三页签与竖版海报预览容器样式，保证 390px 不横向溢出、减少动效下无新动画
- 新增专属测试覆盖海报尺寸与文案 / 遥测、中英切换、证书遥测摘要、影片叠字、`downloadName()` 兼容、复制降级与三页签切换
- 不改 `downloadName()` 语义、`filmSeconds`、`frameRate`、`saveCertificate()` 与 `interceptFilm()` 录制契约，不改既有测试与项目文档

## Capabilities

### New Capabilities

- `share-poster`: 规定纯 Canvas 竖版海报、共享遥测读取、第三页签与剪贴板复制、以及三页签窄屏与减少动效约束

### Modified Capabilities

- `localized-export`: 增加证书遥测摘要、影片叠字动态化与录制起止号角音效的要求，不改既有条款

## Impact

- 新增：`src/exporters/poster.ts`、`src/exporters/poster.test.ts`、`src/exporters/certificateTelemetry.test.ts`、`src/exporters/previewFilm.test.ts`、`src/components/ExportModal.poster.test.tsx`
- 修改：`src/components/ExportModal.tsx`、`src/exporters/exportRadar.ts`、`src/exporters/certificate.ts`、`src/components/export.css`
- OpenSpec：新增 `openspec/changes/share-poster-and-film/`；归档由协调者串行执行，本变更不执行 `openspec archive`
