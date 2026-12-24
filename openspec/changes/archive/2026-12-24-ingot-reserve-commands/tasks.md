# Tasks

## 1. 编排与规格

- [x] 1.1 在仓库根目录执行 `openspec new change ingot-reserve-commands`
- [x] 1.2 完成 `proposal.md`、`design.md`、`specs/mission-economy/spec.md`（`# Spec Delta` + 50 字以上 `## Purpose` + 4 条 `### Requirement:`，各带 WHEN/THEN 场景）与 `tasks.md`
- [x] 1.3 运行 `openspec validate ingot-reserve-commands --strict`，确认规格增量结构合法

## 2. TDD：遥测栏命令与补间

- [x] 2.1 新增 `src/components/TelemetrySidebar.commands.test.tsx`，覆盖补充储备与冷却、满储备禁用、手动投放 `manual` 记录、低储备提示、补间与 reduced 跳变；每个测试前清空 `localStorage` 并 `resetMissionStats()`；运行确认失败原因是按钮 / 行为缺失
- [x] 2.2 在 `src/components/TelemetrySidebar.tsx` 实现「添元宝」「立即投放」命令区、状态文字、低储备提示与清理安全的冷却计时器，跑绿 2.1 对应用例
- [x] 2.3 用 `requestAnimationFrame` 实现约 600ms 的 `gifts` 补间，`reduced` 直接跳变且卸载时取消动画帧，跑绿 2.1 补间用例；确认 `instruments(frame, stats)` 调用方式不变
- [x] 2.4 确认按 `record.kind` 区分投放 / 收取的最近记录、`aria-valuenow`、仪表原文与双语展示未被破坏

## 3. TDD：顶栏快捷键

- [x] 3.1 新增 `src/components/CommandHeader.shortcuts.test.tsx`，覆盖数字键 1-4、`+`/`-` 档位切换、`S`、`E`、输入框 / contenteditable 豁免与监听清理；运行确认失败
- [x] 3.2 在 `src/components/CommandHeader.tsx` 用 `useEffect` 绑定并清理 `keydown` 监听，实现快捷键且不新增 prop，跑绿 3.1

## 4. 全量验证与交付

- [x] 4.1 运行 `npm test`，确认全部测试通过（含既有 `src/store/telemetry.test.ts`、`src/components/TelemetrySidebar.footer.test.tsx` 原样通过）
- [x] 4.2 运行 `npm run build`，确认 TypeScript 与 Vite 构建通过
- [x] 4.3 运行 `npm run test:e2e`，确认 5 个视口 / 减少动效场景通过
- [x] 4.4 运行 `openspec validate --all --strict`，确认全库规格合法
- [x] 4.5 逐项勾选本任务清单，核对改动文件严格落在白名单内，向协调者汇报结果
