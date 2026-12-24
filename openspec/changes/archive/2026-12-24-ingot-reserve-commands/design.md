# Design

## 约束与边界

本变更是四个并行方向之一，只允许写入 `src/components/TelemetrySidebar.tsx`、`src/components/CommandHeader.tsx`、两个专属新测试和本变更目录。冻结清单（`src/content.ts`、`src/i18n/zh.ts`、`src/i18n/messages.ts`、`src/store/missionStats.ts`、`src/store/missionStatsStore.ts`、`src/App.tsx`、`src/globe/**`、`src/style.css` 等）一律只读。因此：

- 不新增文案键，全部复用 `messages.content.hud` 已预置的 `resupply`、`resupplyHint`、`resupplied`、`reserveFull`、`cooldown`、`manualDeliver`、`manualDeliverHint`、`reserveLow`、`deliverMark`、`collectMark`。
- 不新增 CSS 文件与样式类。新增控件用轻量内联样式（flex / wrap / gap / 等宽字体 / 现有色板变量），保证在 `.telemetry` 的窄屏宽度下自动换行、不产生横向溢出。
- 不为 `CommandHeader` 增加 prop，不改 `src/App.tsx`。

## 遥测栏命令区

在 `.reserve` 面板内、储备计量器与最近记录之间插入一个命令区，包含两个按钮与状态文字：

- 补充储备：`onClick` 调 `resupply()`，无参数以沿用基座默认 `+5` 与 0-100 钳制。`aria-label` / `title` 使用状态化的 `h.resupplyHint` / `h.reserveFull` / `h.cooldown` / `h.resupplied` 组合，按钮可见文字用 `h.resupply` 或当前状态文字。禁用条件为 `stats.reserve >= 100 || cooldown`。冷却约 2000ms，用 `window.setTimeout` 并在 `useEffect` 中清理，卸载不留悬挂计时器。
- 状态文字单独放在 `aria-live="polite"` 的行内元素，冷却与成功反馈皆为纯文字；`prefers-reduced-motion` 由父组件传入的 `reduced` 决定，本组件不引入任何 CSS transition / animation，因此两种设置下都没有新的过渡动画。
- 立即投放：`onClick` 调 `manualDeliver(frame.next, priority.city)`，完全依赖基座 `applyManualDelivery` 生成 `manual: true` 记录；`aria-label` / `title` 用 `h.manualDeliverHint`。
- 低储备提示：`stats.reserve < reserveLowThreshold` 时显示 `h.reserveLow`，使用警告色但不用动画。产量折扣由基座 `yieldMultiplier` / `scaledYield` 在 `applyArrival` 内生效，界面层不重复计算或补乘。

命令区位于已有 `recent-deliveries` 区块之前，保留 `record.kind` 分支的标记与颜色、`aria-valuenow` 计量器与所有仪表原文。

## gifts 数字补间

抽出组件内的 `useTweenedGifts(target, reduced)` 钩子：

- `instruments(frame, stats)` 的返回值 `t.gifts` 是 `toLocaleString('en-US')` 后的字符串；补间以 `stats.gifts` 数值为驱动源，渲染时把补间数值用同样的 `toLocaleString('en-US')` 格式化，保证文本格式一致。
- 用 `useRef` 保存上一次显示数值与 `requestAnimationFrame` 句柄，用 `performance.now()` 计算线性进度，约 600ms 到达目标；目标变化时从当前显示值重新起步；清理函数 `cancelAnimationFrame`。
- `reduced` 为真时直接返回目标值且不启动动画帧。
- 首帧（挂载）直接显示目标值，避免从 0 滚到 24 亿的无意义动画。

## 顶栏快捷键

`CommandHeader` 内新增一个 `useEffect`，依赖 `view`、`setSpeed`、`toggle`、`openExport`、`speed`，绑定 `window` 的 `keydown` 并在返回函数中移除。处理流程：

1. 若 `event.altKey || ctrlKey || metaKey` 或 `event.isComposing` 则忽略（避免与浏览器快捷键、中文输入法冲突）。
2. 用 `event.target` 的 `closest('input, textarea, select, [contenteditable]')` 判定文本输入豁免；对非 Element 目标直接放行。
3. 数字键 `1`-`4` → `view(n-1)`；`+`/`=` 与 `-`/`_` → 在 `[1, 3, 6]` 中按 `speed` 当前索引 ±1 并钳制后 `setSpeed()`；`s`/`S` → `toggle()`；`e`/`E` → `openExport()`。命中时 `preventDefault()`。
4. 其余键不处理，`shift` 组合下 `S` / `E` 仍按字母处理（不视为修饰键冲突）。

**明确不做：** 打开飞行清单（`onManifest`）与打开规划器（`schedule`）没有绑定快捷键。`CommandHeader` 现有 props 只含 `schedule`，而飞行清单的 `onManifest` 属于 `TelemetrySidebar`；为清单补快捷键必须新增 prop 并改 `src/App.tsx` 的传参，两者都在冻结范围内，会破坏并行白名单。`schedule` 已有明确的鼠标按钮且涉及表单编辑，也未列入需求快捷键清单，故同样不绑定。语言切换、机位、速度、音效、导出的现有按钮与全部无障碍属性保持不变。

## 测试策略

TDD：先写 `TelemetrySidebar.commands.test.tsx` 与 `CommandHeader.shortcuts.test.tsx`，确认因缺少按钮 / 快捷键而失败，再最小实现。模块级 store 跨测试共享，因此每个测试前 `window.localStorage.clear()` 并 `resetMissionStats()`，`afterEach` 做 `cleanup()` 与定时器 / 动画帧还原。用 `fireEvent.click` 与 `act` 驱动交互，冷却用 fake timers，补间用 fake timers 配合 `requestAnimationFrame` 打桩。既有 `src/store/telemetry.test.ts` 与 `src/components/TelemetrySidebar.footer.test.tsx` 不做任何修改、必须原样通过。

## 验收

`openspec validate ingot-reserve-commands --strict`、`npm test`、`npm run build`、`npm run test:e2e`、`openspec validate --all --strict` 全部通过；不执行 `openspec archive`、不执行任何 git 写入操作。
