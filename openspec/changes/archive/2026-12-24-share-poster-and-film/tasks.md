# Tasks

## 1. 编排与规格

- [x] 1.1 执行 `openspec new change share-poster-and-film`，完成 `proposal.md`、`design.md`、`specs/share-poster/spec.md`、`specs/localized-export/spec.md` 与 `tasks.md`
- [x] 1.2 运行 `openspec validate share-poster-and-film --strict`，确认规格增量结构与场景合法

## 2. 海报画稿（TDD）

- [x] 2.1 先写 `src/exporters/poster.test.ts`：`drawPoster` 画布尺寸、中文 / 英文文案、遥测数值、最近派送、长文本折行；运行测试确认失败原因是模块不存在
- [x] 2.2 新增 `src/exporters/poster.ts`，实现 `1080 × 1920` 纯 Canvas 海报，跑绿 2.1

## 3. 证书遥测摘要与影片叠字（TDD）

- [x] 3.1 先写 `src/exporters/certificateTelemetry.test.ts` 与 `src/exporters/previewFilm.test.ts`，断言证书摘要、叠字下一站 / ETA / 已派送元宝与 `downloadName()` 兼容；运行测试确认失败
- [x] 3.2 `certificate.ts` 增加共享 store 遥测摘要行，`exportRadar.ts` 的 `previewFilm()` 增加可选叠字参数，保持原有导出语义，跑绿 3.1

## 4. 导出弹窗三页签与复制海报（TDD）

- [x] 4.1 先写 `src/components/ExportModal.poster.test.tsx`：三页签切换、海报预览 / 下载文件名、复制成功 / 失败 / 不支持降级、证书与影片流程不回归；运行测试确认失败
- [x] 4.2 修改 `ExportModal.tsx` 为三态模式、接入 `drawPoster` / `subscribeMissionStats` / `saveFile` / 剪贴板与录制起止 `fanfare()`，跑绿 4.1

## 5. 样式与全量验证

- [x] 5.1 修改 `src/components/export.css`，增加三页签布局、竖版海报预览容器与窄屏规则，不引入新动画
- [x] 5.2 运行 `npm test`，确认 `src/exporters/filename.test.ts` 等既有测试原样通过
- [x] 5.3 运行 `npm run build`，确认 TypeScript 与 Vite 构建通过
- [x] 5.4 运行 `npm run test:e2e`，确认 5 个视口 / 减少动效场景通过
- [x] 5.5 运行 `openspec validate --all --strict`，确认全库规格合法
- [x] 5.6 逐项勾选本任务清单，核对改动文件严格落在独占白名单内、无归档与 git 操作
