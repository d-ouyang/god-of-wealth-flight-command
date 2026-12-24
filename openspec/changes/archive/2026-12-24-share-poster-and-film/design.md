# Design

## Context

`ExportModal.tsx` 用 `film` 布尔在 `useLayoutEffect` 中二选一：证书分支调用 `drawCertificate()` 并等 `document.fonts.ready` 重绘；影片分支调用 `previewFilm()` 返回 `cancelAnimationFrame` 清理函数。录制状态 `recording` / `saving` / `movie` / `cancel.current` 都围绕这两个分支组织，e2e 验收会打开弹窗、断言证书 canvas 的 aria-label，再点「财神巡航」断言影片预览。

`certificate.ts` 的 `drawCertificate(canvas, priority, locale)` 把画布设为 `2400 × 1600` 后 `ctx.scale(2, 2)`，实际绘制坐标是 `1200 × 800`，文字统一走 `label()` → `wrapCertificateText()`。`exportRadar.ts` 的 `previewFilm()` 用 `requestAnimationFrame` 每帧合成 feed 与仪表叠字；`downloadName()` 与 `filmSeconds = 20` 有既有测试与规格锁定。

共享基座提供 `getMissionStats()` / `subscribeMissionStats()`、`MissionStats`、`recentDeliveries()`，以及 `exportContent` 下的 `poster`、`posterFile`、`posterInfo`、`posterDownload`、`copyImage`、`imageCopied`、`imageCopyFailed`、`statsGifts`、`statsReserve`、`statsRecent` 和 `artwork` 下的 `posterTitle`、`posterSubtitle`、`blessing`、`routeLabel`、`issued`、`statsLabel`。中英两侧一一对应，本变更 MUST NOT 新增文案键或写冻结文件。

## Goals / Non-Goals

**Goals:**

- 交付可下载、可复制、随语言切换、随遥测更新的 `1080 × 1920` 竖版海报
- 证书与影片叠字复用共享遥测，不改变既有导出契约
- 三页签在 390px 窄屏与 `prefers-reduced-motion: reduce` 下不回归

**Non-Goals:**

- 不改 `src/content.ts`、`src/i18n/zh.ts`、`src/i18n/messages.ts`、共享 store、`src/globe/**`、`src/App.tsx`、既有测试与 `tests/e2e/**`
- 不改 `downloadName()`、`filmSeconds`、`frameRate`、`interceptFilm()` 录制流程与 `saveCertificate()` 调用方式
- 不引入新依赖、外部图片 / 字体地址、后端服务或新的组件 props
- 不执行 `openspec archive` 或任何 git 操作

## Decisions

### 1. `poster.ts` 独立纯绘制模块

`drawPoster(canvas, priority, locale: Locale = 'en', stats: MissionStats = getMissionStats())`：画布固定 `1080 × 1920`，不做 `ctx.scale`，所有坐标按此分辨率设计；模块内定义绘制背景、金边框、星点、金元宝形状与文本段落的私有函数。文本统一经 `label()` 辅助函数调用 `wrapCertificateText(text, width, maxLines, measure)`，中文用 `"Noto Sans SC", sans-serif`，英文用 `"Space Grotesk", sans-serif` / `"JetBrains Mono", monospace`。字体就绪后的重绘由 `ExportModal` 复用证书分支已有做法。

数值统一 `stats.gifts.toLocaleString('en-US')` 与 `stats.reserve + '%'`，最近派送用 `recentDeliveries(stats)` 并按 `localizeCity(record.city, locale).name` 显示；无记录时显示 `statsRecent` 文案与占位符，不虚构城市。备选方案是复用证书画稿再拉伸，否决原因是比例与字号都不适合竖版分享，且会污染 `certificate.ts` 的既有画稿。

### 2. 三态页签与生命周期清理

把 `film: boolean` 换成 `mode: 'certificate' | 'film' | 'poster'`，`aria-pressed` 按三态计算，`changeMode(next)` 保持原有 `setSaved(false)` / `setError('')` / `audio.chime()`。`useLayoutEffect` 按三分支：

- `certificate`：`drawCertificate()` + `document.fonts.ready` 重绘，`disposed` 标记清理
- `poster`：`drawPoster()` + `document.fonts.ready` 重绘 + `subscribeMissionStats(repaint)`，清理函数同时置 `disposed = true` 并取消订阅
- `film`：仅当 `canvas && !movie` 时 `return previewFilm(...)`，保留 rAF 清理返回值

`movie` 存在且处于影片模式时渲染 `<video>`，`art.current` 为 null，effect 直接 return；`cancel.current` 与 `useEffect(() => () => cancel.current?.(), [])` 保持原样，`abort()` / `fail()` / `finish` 逻辑不动。这样 e2e 的证书预览 aria-label 与「财神巡航」按钮点击路径逐字不变。

### 3. 复制海报降级策略

渲染时计算 `canCopyImage = !!navigator.clipboard?.write && typeof ClipboardItem !== 'undefined'`，不支持时直接不渲染「复制海报」按钮；支持时点击后用 `canvas.toBlob()` Promise 包装，再 `await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })])`。成功把 `copy.imageCopied` 放进 `role="status"` 的 `rf-info`，失败（含 `toBlob` 返回 null、写入被拒）把 `copy.imageCopyFailed` 放同一处，并 `audio.chime()` 只在成功时调用。所有异常都在 `try/catch` 内消化，MUST NOT 产生未捕获异常。

### 4. 证书遥测摘要与影片叠字

`drawCertificate(canvas, priority, locale = 'en', stats = getMissionStats())` 末尾在 `y = 742`（`1200 × 800` 坐标系、边框内）用 `label()` 居中画一行：`<statsGifts>  <gifts 千分位>   ·   <statsReserve>  <reserve>%   ·   <statsRecent>  <recentDeliveries(stats).length>`，字号 15px、宽度 1000、走既有折行保护。可选第四参数只是便于测试注入，不影响两处既有调用。

`previewFilm(canvas, feed, priority, locale = 'en', overlay: FilmOverlay = {})`，`FilmOverlay = { frame?: FlightFrame | null; stats?: MissionStats }`。每帧读取 `overlay.stats ?? getMissionStats()`，下一站取 `localizeCity(overlay.frame?.next ?? priority.city, locale).name`，`ETA` 用 `timer(Math.ceil(frame.eta))`（无 frame 时 `'00:00'`），元宝数用 `copy.statsGifts` + `gifts.toLocaleString('en-US')`；在现有 priority 行之上新增一行小字叠字，不改动原 command / online / priority / city 与收礼人各行。录制开始时 `audio.fanfare()`、`finish` 回调里 `audio.fanfare()`，保留原有 `audio.bells()` 与 `audio.chime()`。

### 5. CSS 与测试

`.rf-choice` 改 `repeat(3, minmax(0, 1fr))`，小屏与超小屏规则沿用现有字号阶梯并隐藏 SVG；新增 `.rf-poster` 竖版容器（`aspect-ratio: 9 / 16`、`max-height` 限制、`width: 100%`），canvas 继续 `object-fit: contain`，不新增 transition / animation。测试用 `vi.spyOn(HTMLCanvasElement.prototype, 'getContext')` 注入记录 `fillText` 的探针 ctx，断言画稿尺寸、文案、遥测数值与中英切换；组件测试用 `LocaleProvider` 与假 `audio`、`canvas`，覆盖三页签、复制降级与既有证书 / 影片流程。
