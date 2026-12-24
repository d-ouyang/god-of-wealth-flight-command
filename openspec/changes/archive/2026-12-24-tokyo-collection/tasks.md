# Tasks

## 1. 编排与规格

- [x] 1.1 在仓库根目录执行 `openspec new change tokyo-collection`
- [x] 1.2 完成 `proposal.md`、`design.md`、`specs/collection-visual/spec.md` 与 `tasks.md`，中文正文保留英文结构标题与 MUST / SHALL / MUST NOT，新能力规格含 50 字以上 `## Purpose`、2-3 条 `### Requirement:` 与带 WHEN / THEN 的 `#### Scenario:`
- [x] 1.3 运行 `openspec validate tokyo-collection --strict`，确认规格增量结构合法

## 2. 先写失败测试（TDD）

- [x] 2.1 新增 `src/globe/beacons.collect.test.ts`，实现记录方法名、参数与当时状态快照的 fake `CanvasRenderingContext2D` 及半径提取工具
- [x] 2.2 补用例断言收取涟漪半径随 `age` 递减、同帧 3 层错开、配色为暖金 / 暗红、`z < 0` 与 `age < 0 || age > 3` 时不绘制、`save` / `restore` 成对，以及 `drawDrop` 扩散行为不回归；运行测试确认失败原因是 `drawCollect` 仍为占位扩散实现

## 3. 最小实现

- [x] 3.1 仅改造 `src/globe/beacons.ts` 的 `drawCollect` 函数体：反转半径、三层错开、暖金 / 暗红配色、向心小星点 / 元宝标记、边界跳过与 `save` / `restore` 成对，`drawDrop` 保持原样
- [x] 3.2 跑绿 2.2 的全部用例

## 4. 全量验证

- [x] 4.1 运行 `npm test`，确认既有测试原样通过且新用例全绿
- [x] 4.2 运行 `npm run build`，确认 TypeScript 与 Vite 构建通过
- [x] 4.3 运行 `npm run test:e2e`，确认 5 个视口 / 减少动效场景通过
- [x] 4.4 运行 `openspec validate --all --strict`，确认全库规格合法
