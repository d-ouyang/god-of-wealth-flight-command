# Proposal

## Why

共享基座 `shared-mission-foundation` 已经把 `resupply()`、`manualDeliver()`、`reserveLowThreshold`、产量折扣系数以及全部所需中英文案键一次性备好并冻结，但界面上还没有任何入口能触发这些命令。访客只能被动等待飞抵，储备见底时既看不到提示也无法补充；已发放元宝在 24 亿基数上的小幅增量也因为数字直接跳变而难以察觉。同时顶栏的四机位、速度、音效和导出全部依赖鼠标或触摸，键盘用户缺少等价操作路径。

本轮把基座能力接到界面上：在遥测栏增加「添元宝」「立即投放」两个命令按钮与低储备反馈，为已发放计数增加短时补间，并在顶栏提供一组不干扰文本输入的快捷键。所有实现只落在独占白名单内的两个组件与其专属测试中，与其余三个并行方向零交叉写入。

## What Changes

- 修改 `src/components/TelemetrySidebar.tsx`：新增补充储备按钮（满储备禁用、约 2 秒冷却、文字反馈）、立即投放按钮（对 `frame.next` 调用 `manualDeliver`）、低储备提示，以及 `gifts` 的约 600ms 补间
- 修改 `src/components/CommandHeader.tsx`：新增数字键 1-4、`+`/`-`、`S`、`E` 快捷键，仅绑定与清理一次 `keydown`，不新增任何 prop
- 新增 `src/components/TelemetrySidebar.commands.test.tsx` 与 `src/components/CommandHeader.shortcuts.test.tsx`，用 TDD 锁定交互、冷却、补间、快捷键与输入框豁免
- 复用冻结基座已有的 `hud` 文案键与 `missionStatsStore` 命令，MUST NOT 新增文案键，MUST NOT 修改 `src/App.tsx` 或任何冻结文件
- 保留既有仪表原文、`aria-valuenow`、按 `record.kind` 区分投放 / 收取的最近记录、中英双语与窄屏可用性

## Capabilities

### New Capabilities

无。

### Modified Capabilities

- `mission-economy`: 在共享统计与命令基座之上，规定界面侧补充储备、立即投放、低储备反馈、计数补间与键盘快捷键的可观察行为和无障碍约束

## Impact

- 修改：`src/components/TelemetrySidebar.tsx`、`src/components/CommandHeader.tsx`
- 新增：`src/components/TelemetrySidebar.commands.test.tsx`、`src/components/CommandHeader.shortcuts.test.tsx`
- OpenSpec：新增 `openspec/changes/ingot-reserve-commands/`（proposal / design / specs / tasks）
- 依赖：`src/store/missionStatsStore.ts`、`src/store/missionStats.ts`、`src/content.ts`、`src/i18n/zh.ts` 均为冻结文件，只读复用
