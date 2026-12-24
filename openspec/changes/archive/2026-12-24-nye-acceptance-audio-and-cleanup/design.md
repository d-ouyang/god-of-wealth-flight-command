# Design

## Context

见 `proposal.md` 的 Why。当前项目已经完成除夕财神主题与视觉收尾，主规格 `mission-visualization` 已归档，当前无进行中的 OpenSpec 变更。剩余四项质量工作分别是：浏览器验收仍靠手工、音效仍是原航天声呐与铃声、小屏 Canvas 中文标签与证书长文本缺少专门裁切保护、内部标识仍含 `sleigh`、`carrots` 和 `northstar-flight-command`。

约束：纯前端静态站点，无后端、外部 API 或外部音频 / 脚本 CDN；音效默认静音，开启后仍提供 `MediaStreamDestination` 供影片录制；保留本地字体、全部现有交互和已归档历史文档原文。

## Goals / Non-Goals

**Goals:**

- 提供可重复执行的 Playwright 多视口与减少动效验收命令
- 用本地 Web Audio 合成除夕锣鼓、鼓点与鞭炮质感音效
- 锁定 390px 舞台标签与证书中文长文本的排版边界
- 清理当前源码、测试和文档中的指定内部旧标识
- 保持主规格、可见文案、默认任务、导出格式与 `#gift=` 不变

**Non-Goals:**

- 不引入后端、真实航班数据或账号体系
- 不改动 `prompt.md`、`docs/sdd/**` 和已归档 OpenSpec 原文
- 不重命名 `polarCurtain` 等未列入本轮的内部名称
- 不新增 `localStorage` 任务草稿
- 不改变现有暖金 / 暗红极光、东亚雷达和中天镜头构图

## Decisions

### 1. Playwright 验收作为独立命令

采用 `playwright-core` 作为开发依赖，新增 `npm run test:e2e`，脚本位于 `tests/e2e/acceptance.mjs`。脚本在 `E2E_BASE_URL` 未设置时自动启动本地 Vite 服务，结束后关闭；浏览器可执行文件按 `PLAYWRIGHT_CHROMIUM_EXECUTABLE`、本机 Playwright 缓存、系统 Chrome 顺序查找。

验收覆盖 `1440×900`、`1920×1080`、`390×844` 与 `prefers-reduced-motion: reduce`，核对默认任务、四机位、中英切换、规划器锁定、`#gift=` 还原、证书与影片预览、横向溢出和页面错误。

备选：把浏览器验收并入 `npm test`。否决原因是单元测试需保持快速、无需浏览器可执行文件；独立命令更利于本地和 CI 分别执行。

### 2. 音效拆分为纯音色描述与播放器

新增 `src/audio/nyeVoices.ts`，以纯数据描述四种事件：`ping`（轻木鱼 / 小锣）、`chime`（短锣与鼓点）、`fanfare`（鼓点渐强 + 大锣 + 鞭炮爆裂）、`bells`（鞭炮连响 + 小锣）。`RadarAudio` 保留 `AudioContext`、总增益、`MediaStreamDestination` 和 `setEnabled` / `getStream` / `dispose` 生命周期，新增白噪声缓冲与滤波用于锣和鞭炮质感。

纯描述函数可被 Vitest 直接断言，避免依赖真实音频设备；浏览器验收只核对开关与无错误。

备选：直接替换 `RadarAudio` 内部 Oscillator 参数。否决原因是难以断言四种事件是否真的形成年味节奏，也无法测试噪声鞭炮成分。

### 3. 小屏排版使用纯布局函数优先

呼号牌与优先信标标签先抽纯布局函数，按舞台宽度约束字号和水平坐标，再在 `flightBadge()`、`drawCities()` / `drawPriority()` 中应用。小屏短标签继续缩短城市和收礼人，必要时缩小字号，最终 `clamp` 到 `[8, stageWidth - 8]`。

证书抽出 `fitCertificateLines(value, maxWidth, maxLines, measure)`，按字符逐个测量并换行，超限时以省略号收尾；`drawCertificate()` 用它处理礼物清单、收礼人和城市名，避免只依赖 `fillText` 的横向压缩。

备选：仅缩小 Canvas 字体。否决原因是长中文收礼人和自定义城市名仍可能越界，且证书需要按行控制。

### 4. 内部标识一次性重命名

将 `src/globe/sleighBuilder.ts` 重命名为 `src/globe/flightBuilder.ts`，删除其中已不再使用的旧雪橇几何构造和平面绘制函数；`SleighPose` → `FlightPose`，`sleighBadge` → `flightBadge`，`sleighBadgeLabel` → `flightBadgeLabel`。

文案键 `content.stage.sleigh` → `content.stage.callsign`，`content.hud.carrots` → `content.hud.ingotReserve`。包名改为 `god-of-wealth-flight-command`，同步更新 `package-lock.json`、当前文档和测试。历史文件不回改。

备选：保留旧键名只改注释。否决原因是用户已明确要求重命名这三个内部标识。

## Risks / Trade-offs

- [本机 Playwright 浏览器缓存路径变化] → 支持 `PLAYWRIGHT_CHROMIUM_EXECUTABLE` 覆盖，并按候选路径自动查找；找不到时给出明确错误
- [Web Audio 合成音色主观性强] → 使用锣鼓非谐频叠加、短促噪声包络和鞭炮连响节奏，并以音色描述测试锁定结构，浏览器验收确认无报错
- [390px 舞台空间极小，多个中文标签同时可见仍可能拥挤] → 先缩短文本、再缩字号、最后钳制边界；标签避让逻辑保持原有优先级
- [证书字体测量在不同浏览器略有差异] → 使用 Canvas 实际 `measureText` 逐字符换行，并为超长文本保留省略号
- [重命名波及测试与文档] → 以 `grep` 全量核对当前源码与测试；历史原文保持不动

## Migration Plan

纯前端静态站点，无用户数据迁移。提交后重新构建部署即可；`#gift=` 编码和语言偏好键 `santa.locale` 不变，旧任务链接继续可用。若需回滚，恢复上一静态构建即可。
