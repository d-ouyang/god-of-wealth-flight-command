# 接手说明：财神除夕指挥中心下一轮

这份文档给接手的 agent 或工程师使用。读完后应能独立判断：仓库现在是什么状态、这一轮做什么、不做什么、改哪些文件、怎样验收。不要依赖上一轮对话。

- 文档日期：2026-12-24
- 仓库路径：`/Users/ouyangding/Downloads/santa-global-flight-radar-command`
- 当前分支：`feat/god-of-wealth-flight`
- 基线提交：`150dfce...`（前序 `235c9e7`、`0c88e20`、`4ede0af`、`b23d09e`、`00099d9`、`02cee6e`、`527ffb2`、`377265a`、`861d3ac`、`870f286`、`8c5b2f8`、`e36583e`、`24e016f`、`c0752e92bdd2f6c5a0302380076958b9b0c07c8e`）
- 工作区：干净；本轮并行迭代的实现、测试、文档与 OpenSpec 归档均已提交
- 已归档 OpenSpec 变更：
  - `chuxi-visual-polish` → `openspec/changes/archive/2026-12-24-chuxi-visual-polish/`
  - `nye-acceptance-audio-and-cleanup` → `openspec/changes/archive/2026-12-24-nye-acceptance-audio-and-cleanup/`
  - `aurora-live-motion` → `openspec/changes/archive/2026-12-24-aurora-live-motion/`
  - `live-mission-telemetry` → `openspec/changes/archive/2026-12-24-live-mission-telemetry/`
  - `radar-interactive-controls` → `openspec/changes/archive/2026-12-24-radar-interactive-controls/`
  - `route-expansion-and-commands` → `openspec/changes/archive/2026-12-24-route-expansion-and-commands/`
  - `shared-mission-foundation` → `openspec/changes/archive/2026-12-24-shared-mission-foundation/`
  - `tokyo-collection` → `openspec/changes/archive/2026-12-24-tokyo-collection/`
  - `ingot-reserve-commands` → `openspec/changes/archive/2026-12-24-ingot-reserve-commands/`
  - `china-route-favor` → `openspec/changes/archive/2026-12-24-china-route-favor/`
  - `share-poster-and-film` → `openspec/changes/archive/2026-12-24-share-poster-and-film/`
  - `china-focus-and-collection` → `openspec/changes/archive/2026-12-24-china-focus-and-collection/`
  - `callsign-route-speed-polish` → `openspec/changes/archive/2026-12-25-callsign-route-speed-polish/`
- 当前 OpenSpec 状态：无进行中的变更；主规格共 15 项（新增 `command-refinements`；`chuxi-mission-theme`、`localized-mission-ui`、`mission-visualization`、`mission-economy`、`browser-acceptance`、`route-command` 修订呼号 / 速度 / 连续航段）；下一轮范围待用户确认后新建正式变更
- 远程仓库：无
- 默认预览：`http://localhost:5173/`

---

## 0. 接手后先做这些

1. 打开本文件，把它当作本轮唯一范围说明。
2. 再读这些现状文件，不要只信旧文档：
   - `openspec/specs/chuxi-mission-theme/spec.md`
   - `openspec/specs/interface-language/spec.md`
   - `openspec/specs/localized-mission-ui/spec.md`
   - `openspec/specs/localized-export/spec.md`
   - `openspec/specs/mission-economy/spec.md`
   - `GLOSSARY.md`
   - `src/content.ts`
   - `src/i18n/zh.ts`
3. 跑一遍现状核对：

```bash
cd /Users/ouyangding/Downloads/santa-global-flight-radar-command
git status -sb
git log -6 --oneline
npm test
```

4. 当前工作区测试结果为 40 个文件、181 项，全部通过；`npm run test:e2e` 覆盖 5 个场景全部通过；`openspec validate --all --strict` 为 15 项主规格全部通过。
5. 共享基座、四个并行方向与「中国区域自动追焦 / 中国投放他处搜刮 / 双数值 / 城市扩容」均已完成并归档；详见「本轮完成记录（四）」「（五）」「（六）」。后续新需求按第 6 条建立新的 OpenSpec 变更。
6. 没有用户明确要求时，不要提交、不要推送、不要改 git config。本项目后续统一按完整 OpenSpec 流程执行：新需求先新建正式变更，完成 proposal / design / specs / tasks，再实施、验收并归档。若用户后来要求提交，再按仓库现有英文提交说明风格来写。

`ARCHITECTURE.md`、`README.md`、`DESIGN.md`、`GLOSSARY.md` 已校正为当前财神除夕现状；`prompt.md` 保留历史原文，不代表当前产品目标。实现时以源码、主规格和本文件为准。

## 本轮完成记录（2026-12-24）

- OpenSpec：`chuxi-visual-polish` 的 proposal、design、specs、tasks 均已完成，并通过严格校验；主规格新增 `mission-visualization`
- 文档：修正飞行形象、字体、Git / Vitest、默认中文、欧阳 / 上海、金元宝图标、页脚移除、导出名称等过时描述
- 飞行素材：`594×616 / 约 612KB` 优化为 `309×320 / 140,433 bytes`，绘制盒保持 `56×58`，高度 58
- 中天镜头：新增 `zenithLook(city)`，默认上海目标约为 `{ lat: 49.2304, lng: 121.4737 }`
- 雷达扇区：改为东亚中心 `{ lat: 31, lng: 121 }`，修正地理矢量向南为正的纬度投影
- 极光：WebGL 与 Canvas 共享暖金 / 暗红色板，主色为 `#FBBF24`、`#F5C451`、`#C8922A`、`#8C2F39`
- 测试：17 个文件、45 项全部通过；`npm run build` 通过；`openspec validate --all --strict` 为 5 项全部通过
- 浏览器：已验证默认中文与欧阳 / 上海、四机位、中天东亚视角、东亚雷达、暖金暗红极光、中英切换、规划器锁定、`#gift=` 还原、证书与影片预览、390px 窄屏、减少动效和 Canvas2D 降级
- 未执行：推送、Git 配置修改、地球贴图提速、草稿持久化、后端或真实航班数据
- 下一轮：第 2 节三项任务均已完成；用户已选择继续前四项遗留质量工作，见下方「本轮完成记录（二）」

## 本轮完成记录（二）（2026-12-24）

- OpenSpec：`nye-acceptance-audio-and-cleanup` 按 proposal → design → specs → tasks → 实施 → 验收执行，完成后归档并同步主规格
- Playwright：新增 `playwright-core`、`tests/e2e/acceptance.mjs` 与 `npm run test:e2e`，覆盖 `1440×900`、`1920×1080`、`390×844` 及 `prefers-reduced-motion: reduce` 共 5 个场景
- 音效：`src/audio/nyeVoices.ts` 与 `src/audio/radarAudio.ts` 改为本地合成锣鼓、鼓点与鞭炮质感，默认静音与影片录音音轨不变
- 小屏排版：新增 `src/globe/canvasTextFit.ts`，保护呼号牌、金色优先信标标签和证书中文长文本在 390px 舞台与 2400×1600 画稿内不裁切
- 内部标识：`sleighBuilder.ts` → `flightBuilder.ts`，`SleighPose` → `FlightPose`，`sleighBadge` → `flightBadge`，`stage.sleigh` → `stage.callsign`，`hud.carrots` → `hud.ingotReserve`，包名 → `god-of-wealth-flight-command`
- 测试：21 个文件、60 项全部通过；`npm run build` 与 `npm run test:e2e`（5 个场景）通过；`openspec validate --all --strict` 为 7 项全部通过
- 主规格：新增 `browser-acceptance` 与 `festive-audio`，`mission-visualization` 增加 2 项小屏与证书排版要求

## 本轮完成记录（三）（2026-12-24）

- 执行方式：拆成 4 个互不重叠的并行子 Agent 变更，每个子 Agent 严格遵守 OpenSpec 规划与实施阶段；协调者串行归档并统一验收
- `aurora-live-motion`：新增 `src/globe/renderCache.ts`，`RadarScene.render()` 缓存键加入量化时间，修复镜头静止时 WebGL 极光冻结；减少动效仍为静止帧
- `live-mission-telemetry`：新增 `src/store/missionStats.ts`，遥测改为由真实飞抵驱动元宝计数、储备扣减、优先城市加成与最近 3 条派送记录
- `route-expansion-and-commands`：默认航线扩至 27 城，新增三种航线模式与「设为下一站」覆盖，引擎订阅变化无缝重建航线
- `radar-interactive-controls`：雷达可切换 `500 / 1000 / 2000 NM` 与 `东亚 / 北大西洋 / 全球` 扇区，保持默认东亚 + 500 NM
- 验证：25 个测试文件、94 项全部通过；`npm run build`、`npm run test:e2e`（5 个场景）、`openspec validate --all --strict`（10 项主规格）全部通过
- 浏览器：已核对极光在静止镜头下流动且减少动效静止、雷达档位与扇区切换、航线模式切换、中文默认与无脚本错误

## 本轮完成记录（四）（2026-12-24）：共享基座

- 目的：用户确认先做「共享基座」正式变更并归档，再把四个方向分给四个子 Agent 完全并行；要求先捋清冲突，有冲突就不能这样弄
- 冲突分析：直接并行会在 `content.ts` / `zh.ts`（4 方）、`missionStats.ts`（3 方）、`TelemetrySidebar.tsx` 与 `App.tsx`（各 2 方）、引擎 / 航线层（2 方）、主规格归档写入处产生 6 处以上交叉写入，故采用「厚基座 + 冻结共享文件 + 白名单隔离」
- OpenSpec：`shared-mission-foundation` 按 proposal → design → specs → tasks → 实施 → 验收执行，归档后新增主规格 `openspec/specs/mission-economy/spec.md`（6 项要求）
- 共享层：`src/store/missionStatsStore.ts` 模块级 store（订阅、命令、`localStorage` 持久化、`arrivalSeq` 去重、按城市行为分派）；`src/store/missionStats.ts` 扩展 `applyResupply` / `applyManualDelivery` / `applyCollection` / `yieldMultiplier` / 序列化；`src/globe/cityBehavior.ts` 判定东京为 `collect`
- 事件层：`Flight` 新增 `arrivalSeq`，`RadarEvents.arrived` 改收 `ArrivalEvent`；引擎 `drop` 带 `kind` 并按行为调用 `drawDrop` / `drawCollect`；`App.tsx` 接入 `noteArrival`；遥测栏改为订阅共享 store
- 文案层：一次性加齐四方向所需中英文案键，预置 8 个中国城市（`CAN`/`SZX`/`CTU`/`HGH`/`XIY`/`CKG`/`WUH`/`NKG`）的中英文案，并把 `TPE` 的英文 country 与中文侧「中国台湾」保持一致；`routeModes` 改为由 `routeCitiesByMode` 键派生，`FlightManifest` 选项按模式数渲染
- 验证：28 个测试文件、113 项全部通过；`npm run build`、`npm run test:e2e`（5 个场景）、`openspec validate --all --strict`（11 项）全部通过；浏览器核对默认中文、`2,418,920,410` / `94%`、证书与影片预览、飞行清单 3 模式 27 航点、无脚本错误、无 React key 警告
- 提交：`527ffb2` — `Establish the shared mission economy foundation for parallel changes`

### 后续四个并行方向的冻结文件与白名单（必须遵守）

冻结（子 Agent 禁止写入）：`src/content.ts`、`src/i18n/zh.ts`、`src/i18n/messages.ts`、`src/store/missionStats.ts`、`src/store/missionStatsStore.ts`、`src/globe/cityBehavior.ts`、`src/globe/flightArcs.ts`、`src/globe/radarGlobeEngine.ts`、`src/globe/routeMode.ts`、`src/App.tsx`、`src/components/GlobeCanvas.tsx`、`src/components/FlightManifest.tsx`、`openspec/specs/**`、`tests/e2e/**`、`package.json`、项目文档。

| 变更 | 独占白名单 |
|---|---|
| `ingot-reserve-commands` | `src/components/TelemetrySidebar.tsx`、`src/components/CommandHeader.tsx`、其专属新测试 |
| `tokyo-collection` | `src/globe/beacons.ts`、其专属新测试 |
| `china-route-favor` | `src/data/worldCities.ts`、`src/globe/routeMode.test.ts`、`src/globe/flightArcs.defaultRoute.test.ts`（仅更新因航线数据变化而失效的长度/顺序断言）、其专属新测试 |
| `share-poster-and-film` | `src/exporters/poster.ts`（新）、`src/components/ExportModal.tsx`、`src/exporters/exportRadar.ts`、`src/exporters/certificate.ts`、`src/components/export.css`、其专属新测试 |

每个子变更 MUST 新建自己的 OpenSpec 变更目录、完成 proposal / design / specs / tasks、`--strict` 校验与实施；MUST NOT 执行 `openspec archive`、`git commit` / `push`、或写入冻结文件与其他变更目录；归档由协调者串行执行。

补充：`china-route-favor` 是唯一允许更新既有测试断言的方向（仅限上表列出的两个文件），因为 `global` 航线加密后硬编码的 27 城断言必然失效；其他方向 MUST 保证既有测试原样通过。`share-poster-and-film` MUST 保持 `downloadName()` 现有语义，不改 `src/exporters/filename.test.ts`，也不改录制时长常量。

## 本轮完成记录（五）（2026-12-24）：四个并行方向

- 执行方式：`shared-mission-foundation` 归档并提交后，四个方向各由一个子 Agent 严格按完整 OpenSpec 流程在自己独占白名单内实施，协调者统一复验并串行归档；并行期间冻结文件零改动，白名单两两不相交
- `ingot-reserve-commands`：`TelemetrySidebar` 增加「添元宝」（+5%、上限 100、2s 冷却）、「立即投放」、低储备提示与约 600ms 计数补间；`CommandHeader` 增加 1-4 切机位、`+/-` 调速、`S` 音效、`E` 导出的键盘快捷键；`mission-economy` 主规格 +4 条要求
- `tokyo-collection`：`beacons.ts` 的 `drawCollect` 改为 3 层暖金 / 暗红向心收拢涟漪（与投放涟漪方向相反），`drawDrop` 原样；新增主规格 `collection-visual`（3 条要求）
- `china-route-favor`：默认 `global` 航线 27 → 32 城（东亚段插入 `CAN`/`SZX`/`HGH`/`NKG`/`XIY`），`eastAsiaCities` 12 → 14，新增 `china-focus` 中国眷顾线 12 站与 8 个中国城市坐标；`route-command` 主规格 +3 条要求并 MODIFIED 3 条旧要求（26–28 城 / 三模式 / 三英文选项 → 30–34 城 / 四模式 / 四英文选项）
- `share-poster-and-film`：新增 `src/exporters/poster.ts` 竖版 1080×1920 纯 Canvas 分享海报、导出弹窗第三页签与复制海报、证书底部遥测摘要、影片叠字接入下一站 / ETA / 元宝计数、录制起止号角音效；新增主规格 `share-poster`（4 条要求），`localized-export` +3 条要求
- 主规格维护：归档按 OpenSpec 提示忽略 delta Purpose，故协调者手工把 `route-command` 主规格的 `## Purpose` 与 requirement 标题中残留的「三种模式」同步为「四种模式（含中国眷顾线）」；主规格最终 13 项
- 统一复验：36 个测试文件、158 项全部通过；`npm run build`、`npm run test:e2e`（5 个场景）、`openspec validate --all --strict`（归档后 13 项）全部通过
- 浏览器统一核对：默认中文与 `2,418,920,410` / `94%`；「添元宝」94 → 99；「立即投放」使计数增长并写入 `god-of-wealth.mission-stats`；飞行清单 4 模式（含「中国眷顾线」）与 32 航点；快捷键 `E` 打开导出；三页签含「分享海报」且画稿 1080×1920、复制按钮存在；无脚本错误与 React key 警告
- 归档提交：`b23d09e` — `Archive the four parallel mission interaction and export changes`
- 全部 11 个已归档变更与 13 项主规格均为当前状态；未推送、未改 Git 配置
- 未执行：推送、Git 配置修改、草稿持久化、后端或真实航班数据

---

## 1. 项目现在是什么

这是一套纯前端的 Vite + React + TypeScript + Three.js 单页站点。没有后端，没有外部 API。

当前产品已经从圣诞模板改成除夕财神主题：

| 项 | 当前值 |
|---|---|
| 中文指挥中心 | 财神除夕指挥中心 / 财神 |
| 英文指挥中心 | God of Wealth New Year's Eve Command / God of Wealth |
| 默认界面语言 | 中文，可切英文 |
| 默认收礼人 | 中文「欧阳」，英文 `Ouyang` |
| 默认优先城市 | 上海 `SHA`，`31.2304, 121.4737` |
| 默认礼物 | 老婆的冰激凌和念念的玩偶 |
| 默认寄语 | 今夜月色真美 |
| 飞行呼号 | 中文「财神-01」，英文 `God of Wealth-01` |
| 飞行形象 | 红袍财神踩金元宝，素材 `src/assets/caishen-flight.png` |
| 品牌图标 | `gold-ingot.svg` |
| 语言偏好 | `localStorage` 键 `santa.locale` |
| 任务分享 | URL hash `#gift=` |
| 页脚模板署名 | 界面已移除 |

已完成并提交的历史：

1. `0e7d244` 导入原始圣诞模板
2. `d93ca00` 架构说明和双语方案
3. `4db1940` 实现并归档双语系统
4. `ac137a4` 改成除夕财神文案和欧阳 / 上海默认任务
5. `f7de3b0` 把雪橇换成财神飞行形象
6. `c0752e9` 归档除夕变更，并把品牌图标换成金元宝

OpenSpec 当前没有进行中的变更。主规格在：

- `openspec/specs/chuxi-mission-theme/`
- `openspec/specs/interface-language/`
- `openspec/specs/localized-mission-ui/`
- `openspec/specs/localized-export/`

已归档变更在：

- `openspec/changes/archive/2026-12-23-bilingual-language-system/`
- `openspec/changes/archive/2026-12-23-chuxi-god-of-wealth-mission/`

本地命令：

```bash
npm install
npm run dev
npm test
npm run build
npm run preview
```

---

## 2. 本轮范围

用户已确认这一轮只做下面 3 项，顺序固定：

1. 校正过时文档
2. 压缩并优化财神飞行图
3. 收尾除夕财神视觉：中天镜头、雷达岸线、极地氛围

### 2.1 本轮要做

#### A. 校正过时文档

把说明文档改成和当前源码一致。至少修正这些已确认的过时点。

`ARCHITECTURE.md`：

- 第 23 行仍写「3D 飞行模型仍沿用原造型，下一轮再换成财神送元宝」。飞行形象已经换成 `src/assets/caishen-flight.png`。
- 第 59 行仍写字体「仅打包 Latin 子集」。`src/main.tsx` 已打包 Noto Sans SC。
- 第 73 行仍写「仓库当前不是 Git 仓库」「源码中没有测试文件」。仓库已是 Git 仓库，并有 14 个 Vitest 文件。
- 第 381 行仍写「页脚模板署名链接」。界面已去掉页脚署名。
- 第 390 行仍写「胡萝卜」。界面已改成「金元宝储备」。
- 第 503 行仍把页脚署名写成当前修改入口。
- 第 631 行仍写「页脚默认保留 `Template by VibeFather`」。
- 第 639 行仍写「界面按英文模板生成 / 现状如此，全英文」。
- 第 642 行仍写「仓库中无测试文件」。
- 文首「项目路径」可补全为绝对路径，并写明当前分支。

`README.md`：

- 标题仍是 `Santa Global Flight Radar Command — Northstar Flight Command — Priority Stop for Leo in Toronto`。
- 改成当前财神除夕站点说明，保留本地运行命令。
- 不要把 `prompt.md` 里的圣诞模板目标写成当前产品目标。

`DESIGN.md`：

- 名称、Rudolph、sleigh、Christmas magic 仍是原模板。
- 改成除夕财神指挥中心的设计说明。现有色板可以保留：深空 `#040A12`、岩蓝 `#0B1826`、雷达绿 `#34F5A4`、信标红 `#F43F5E`、优先金 `#FBBF24`、仪表白 `#EDF6FF`。
- 本轮视觉收尾如果改了极光颜色，文档要跟着改。

`GLOSSARY.md`：

- 「本轮范围」仍写「3D 飞行模型仍沿用原造型」。这句话已经过时。
- 改成：飞行形象已是红袍财神踩金元宝；内部 `sleigh` 标识本轮仍不重命名。

这些文件本轮不要改写成“现状说明”：

- `prompt.md`：原始模板生成提示词，保留历史原文
- `docs/sdd/**`：旧双语方案草稿
- `openspec/changes/archive/**`：已归档历史，不要回改

#### B. 压缩并优化财神飞行图

现状：

- 文件：`src/assets/caishen-flight.png`
- 尺寸：594×616，RGBA PNG，约 612KB
- 读取位置：`src/globe/flightSprite.ts` 的 `flightSpriteSrc`
- 绘制入口：`src/globe/scene.ts` 的 `RadarScene.drawModel()`
- 画布绘制尺寸：`flightSpriteBox = { x: -28, y: -29, w: 56, h: 58 }`
- 现有测试：`src/globe/flightSprite.test.ts` 锁定高度 58，宽度大于 50 且小于 70

本轮目标：

- 保持透明底、红袍财神、脚下金元宝、默认朝右、向左飞时水平翻转
- 保持现有飞行动效：路线推进、轻晃、追焦放大、金色尾迹、呼号牌
- 把素材体积明显降下来。完成后 PNG 或带透明通道的 WebP 都应小于 180KB
- 素材长边收到 256px 到 320px 之间。画布仍只画大约 56×58，再大没有显示收益
- 继续使用本地文件，不引入外部图片地址
- 如果改扩展名，同步改 `src/globe/flightSprite.ts` 的导入，以及所有引用该素材的测试或文档

实现约束：

- 先补或改测试，再改素材
- `flightSprite.test.ts` 继续锁定绘制盒子，避免压缩时把画面尺寸改掉
- 新增一条测试或脚本断言：素材文件存在，且体积小于 180KB
- 不要重做尾迹、镜头、呼号牌
- 不要把飞行形象改成赵公明骑黑虎，也不要改成正面朝镜头且不翻转

#### C. 收尾除夕财神视觉

文案、默认任务、飞行形象、金元宝图标已经换完。舞台上还有三处仍按原圣诞 / 北极模板工作。

**C1. 中天镜头**

现状：`src/globe/radarGlobeEngine.ts` 的 `setView()` 在 `mode === 2` 时看向 `{ lat: 89, lng: -42 }`，也就是北极点附近。可见名称已经是「中天视角」/ `Zenith View`，镜头还停在极地。

本轮默认做法：

- 抽出可测试函数，例如 `zenithLook(city: City)`
- `mode === 2` 改为俯视当前优先停靠城市上空，默认就是上海
- 推荐构图：`{ lat: clamp(city.lat + 18, -62, 62), lng: city.lng }`。默认上海会看到东亚，并且不再对准北极点
- 保留约 1.25 秒平滑转向、拖拽后回到全球轨道、四机位按钮和现有缩放
- 新增测试，断言默认上海任务下中天镜头的纬度明显低于 70，经度落在东亚范围
- 可见文案继续使用「中天视角」/ `Zenith View`，不要把「北极」写回界面

**C2. 雷达岸线**

现状：`src/components/CrtRadarScope.tsx` 的 `coastlines()` 写死取样北大西洋。注释原文是 `Isolate the North Atlantic sector of the same vector map as the globe.` 平移量使用经度相关常量 `139` 和纬度相关常量 `45`。

本轮默认做法：

- 把雷达底图改成东亚扇区，默认任务下能看出中国东部和上海附近岸线
- 继续使用现有 `src/globe/geography.json` 矢量，只改取样中心和必要的投影参数
- 保留 CRT 扫描、距离圈、方位字、`500 NM`、约 40fps、减少动效时停在静止帧
- 方位字继续跟随界面语言：中文「北/东/南/西」，英文 `N/E/S/W`
- 如果把取样中心抽成函数，给它补测试，锁住默认扇区不再是北大西洋

**C3. 极地氛围**

现状：

- `src/globe/earthTextureGen.ts` 会画南北极冰盖。这是地理事实，可以保留
- `src/globe/atmosphereShader.ts` 的 `aurora()` 在北纬约 71.5 度画极光冠
- `src/globe/polarCurtain.ts` 再叠一层青绿色极光帷幕
- `src/globe/radarGlobeEngine.ts` 每帧调用 `polarCurtain(...)`
- `src/globe/canvasFallback.ts` 在无 WebGL2 时走 Canvas 地球

本轮默认做法：

- 保留夜地球、大陆、城市灯火、大气边缘、南北极冰盖
- 保留极光冠和帷幕这两个图层，避免为了换主题拆掉现有渲染管线
- 把极光主色从圣诞青绿 / 冷蓝，改成更贴除夕的暖金和暗红：建议主色靠近 `#FBBF24`、`#F5C451`、`#C8922A`，可保留少量冷色作夜空层次
- WebGL 路径和 Canvas 帷幕路径要一起改，避免有的浏览器还是旧极光
- 中天镜头改走东亚后，默认画面不应再把北极冰盖和极光当成主视觉
- 不要在可见文案、证书、影片叠字里重新引入圣诞、平安夜、雪橇、驯鹿、胡萝卜、北极、Santa、Christmas、North Pole、`SANTA-01`、`NORTHSTAR`、`Caishen`

### 2.2 本轮明确不做

下面这些已经讨论过，用户这轮没有选。不要自行扩进去：

- 优化首屏 4096×2048 地球贴图生成速度
- 重命名内部标识：`sleigh`、`carrots`、`northstar-flight-command`
- 补 Playwright 多视口和 `prefers-reduced-motion` 验收
- 把音效改成年味锣鼓或鞭炮
- 给任务增加 `localStorage` 草稿
- 专项细查中文 Canvas 标签、证书、呼号牌的小屏裁切
- 只改中天机位、却不动雷达岸线和极地氛围
- 改默认收礼人、默认城市、礼物、寄语
- 改 `#gift=` 编码
- 恢复页脚 `Template by VibeFather`
- 增加后端、账号、真实航班数据
- 改 `prompt.md` 历史原文
- 回改已归档 OpenSpec 变更

---

## 3. 实现时必须遵守的现状约束

这些约束来自主规格和当前源码，本轮改动不能破坏它们。

- 默认界面语言是中文，不跟随浏览器语言
- 顶栏保留 `中文` / `EN`
- 默认任务无 hash 时是欧阳 / 上海；旧 `#gift=` 仍按链接还原
- 未锁定时，默认礼物和寄语在中英界面都保持中文原文
- 锁定后的用户填写内容不随语言改写
- 中国城市问候：中文「恭喜发财」，英文 `Gong Xi Fa Cai`
- 四机位、速度 `1x/3x/6x`、音效开关、城市点选、规划器、导出都要继续可用
- HUD 继续显示任务耗时，不显示真实日历年份或 UTC 日期
- WebGL `pixelRatio` 上限仍是 `Math.min(window.devicePixelRatio, 1.5)`
- 无 WebGL2 时继续走 Canvas2D 地球降级
- `vite.config.ts` 继续使用 `base: './'`，`sourcemap: false`
- 字体、图标、图片、音频都走本地包
- 许可证仍是 CC BY-NC 4.0，非商用

内部代码现在使用 `flightBuilder`、`FlightPose`、`callsign`、`ingotReserve`；`polarCurtain` 未重命名。以上为当前约束，覆盖前一轮“暂不重命名”的旧说明。

---

## 4. 建议执行顺序和验收

### 任务 1：校正文档

改这些文件：

- `ARCHITECTURE.md`
- `README.md`
- `DESIGN.md`
- `GLOSSARY.md`

验收：

- 上述过时句子都已改掉
- 文档写明：Git 仓库、Vitest、默认中文、欧阳 / 上海、财神飞行图、金元宝图标、页脚已移除
- `prompt.md` 和归档 OpenSpec 保持原样
- 这一项通常不改运行时代码；若只改文档，`npm test` 仍应 37 项通过

### 任务 2：压缩财神飞行图

改这些文件：

- `src/assets/caishen-flight.png`，或换成同内容的本地 WebP
- `src/globe/flightSprite.ts`
- `src/globe/flightSprite.test.ts`
- 如有必要，更新 `ARCHITECTURE.md` 里的素材说明

验收：

- 打开页面后，地球上仍是红袍财神踩金元宝
- 向左飞时形象水平翻转
- 呼号仍是「财神-01」或 `God of Wealth-01`
- 绘制盒子高度仍是 58
- 素材体积小于 180KB
- `npm test` 和 `npm run build` 通过

### 任务 3：视觉收尾

改这些文件：

- `src/globe/radarGlobeEngine.ts`
- `src/components/CrtRadarScope.tsx`
- `src/globe/atmosphereShader.ts`
- `src/globe/polarCurtain.ts`
- 必要时 `src/globe/canvasFallback.ts`、`src/globe/scene.ts`
- 新增测试，例如 `src/globe/zenithLook.test.ts`、雷达扇区测试
- 更新 `ARCHITECTURE.md`、`DESIGN.md` 中与镜头、雷达、极光相关的段落

建议先写失败测试：

- 默认上海任务下，中天镜头不再使用 `{ lat: 89, lng: -42 }`
- 雷达默认扇区改为东亚
- 现有 `src/globe/orbitLook.test.ts` 继续保证全球轨道看向东亚

验收时打开 `npm run dev`，至少核对：

1. 首次打开是中文，默认欧阳 / 上海，全球轨道能看到上海金标
2. 四个机位都能切：全球轨道、财神追焦、中天视角、优先停靠
3. 中天视角看到的是优先城市上空或东亚，不再是北极点特写
4. 右侧雷达底图能看出东亚岸线，扫描和方位字仍在
5. 极光不再是原来的圣诞青绿主视觉，而偏暖金 / 暗红
6. 切到英文后，机位名是 `Zenith View`，雷达方位是 `N/E/S/W`
7. 规划器锁定、`#gift=`、证书预览、影片预览仍可用
8. 桌面宽度和大约 390px 宽度下，顶栏和地球舞台都还能用
9. `npm test` 与 `npm run build` 通过

浏览器核对不能省。单张截图不够，要实际切换机位、语言和导出预览。

---

## 5. 关键文件地图

| 路径 | 作用 |
|---|---|
| `index.html` | 默认中文标题和金元宝 favicon |
| `gold-ingot.svg` | 品牌图标 |
| `src/main.tsx` | 字体、标题、挂载 |
| `src/App.tsx` | 机位、速度、音效、弹窗、分享 |
| `src/content.ts` | 英文文案和默认任务 |
| `src/i18n/zh.ts` | 中文文案 |
| `src/i18n/locale.ts` | 语言偏好，键名仍是 `santa.locale` |
| `src/data/worldCities.ts` | 航点、可选城市、上海默认坐标 |
| `src/store/flightStore.ts` | 默认任务和 `#gift=` |
| `src/globe/radarGlobeEngine.ts` | 循环、四机位、中天镜头、极光帷幕调用 |
| `src/globe/flightSprite.ts` | 财神图绘制 |
| `src/assets/caishen-flight.png` | 当前飞行素材 |
| `src/globe/flightBuilder.ts` | 姿态、尾迹、呼号牌 |
| `src/globe/scene.ts` | WebGL 地球或 Canvas 降级，并绘制飞行图 |
| `src/globe/atmosphereShader.ts` | 地球光照、大气、极光冠 |
| `src/globe/polarCurtain.ts` | Canvas 极光帷幕 |
| `src/globe/earthTextureGen.ts` | 4096×2048 夜地球和冰盖 |
| `src/components/CrtRadarScope.tsx` | CRT 雷达和岸线 |
| `src/components/CommandHeader.tsx` | 顶栏、机位、语言切换、金元宝品牌按钮 |
| `src/exporters/certificate.ts` | 证书画稿 |
| `src/exporters/exportRadar.ts` | PNG / WebM 导出 |

---

## 6. 完成时要交回什么

接手方完成后，应能直接回答：

1. 改了哪些文件
2. 文档里哪些过时句子已修正
3. 财神图压缩前后的尺寸和体积
4. 中天镜头、雷达扇区、极光颜色分别改成了什么
5. `npm test` 的文件数、用例数、失败数
6. `npm run build` 是否成功
7. 浏览器里实际核对过的路径：默认打开、四机位、中英切换、雷达、导出预览、窄屏
8. 本轮明确没做的事项有没有被误做

如果做到一半要再转交，先更新本文件第 1 节的提交号和第 4 节的完成状态，再交给下一位。

## 本轮完成记录（六）（2026-12-24）：中国区域自动追焦、投放 / 搜刮与城市扩容

- 执行方式：按 `tasks.md` 8 节 TDD 实施（先失败测试 → 最小实现 → 跑绿 → 全量验证）
- **中国区域定义**：`src/data/chinaRegion.ts` 导出 20 个 `chinaCityCodes`（原 12 + `HRB` 哈尔滨、`URC` 乌鲁木齐、`LXA` 拉萨、`KMG` 昆明、`SYX` 三亚、`HET` 呼和浩特、`LHW` 兰州、`XMN` 厦门）、`chinaBounds`（18–54°N / 73–135°E）、`chinaExclusions`（排除朝鲜半岛，防首尔误判）、`isChinaPoint(lat, lng, margin?)` 与 `isChinaCity(city)`（自定义城市按坐标判定）
- **行为反转**：`cityBehavior()` 改为中国区域 `deliver`、其余所有城市 `collect`；`missionStatsStore.noteArrival` 与引擎分支自动反转；非中国优先城市按收取处理且无优先加成
- **双数值**：`TelemetrySidebar` 分开显示「中国投放」（`stats.gifts`，基准 `2,418,920,410` + 投放增量）与「全球搜刮」（`stats.collected`，`0` 起累计）；脉冲按 `kind` 分派到对应读数；新增 `hud.chinaDelivered` / `hud.collectedGifts`，旧 `hud.gifts` 保留
- **收取音效**：`nyeCues.collect`（1320/1760/1180/240Hz 金属短音）与 `RadarAudio.collect()`；`App.tsx` 的 `arrived` 经 `arrivalSound(kind)` 分派 `bells()` / `collect()`
- **自动聚焦**：`src/globe/autoFocus.ts` 纯状态机 + 引擎接入；进入中国区域（位置穿越或飞抵中国城市）且当前全球轨道时切追焦并把目标缩放设为 1.9，发 `events.mode(1)`；离开 1.5° 滞回后恢复原机位与缩放；用户手动操作（`setView` / 拖拽 / `zoomBy`）后取消并停用至离开；初始在区域内不立即触发；`setPriority` / `rebuildRoute` 清空状态；减少动效下即时切换
- **城市扩容**：`global` 32 → 40 城（中国 17 个）、`east-asia` 14 → 20 城、`china-focus` 12 → 20 城、`express` 12 城不变；8 个新城市补中英文案、`zhCityNames` 与 `chineseCityCodes`；更新 `worldCities.china`、`routeMode`、`flightArcs.defaultRoute` 的站点数断言与 `route-command` 主规格 5 条要求
- 验证：`npm test` 39 文件 176 项、`npm run build`、`npm run test:e2e`（5 场景含新增 `manifest` / `auto-focus` 步骤）、`openspec validate --all --strict` 全绿
- 浏览器核对：两读数初始 `2,418,920,410` / `0`；6x 飞抵上海后追焦按钮选中、中国投放 `+75,188` 更新至 `2,418,995,598`、储备 94 → 84、最近派送显示「上海 投放 +75,188」；飞行清单四模式 40 / 20 / 20 / 12；390px 无横向溢出；无脚本错误
- 未验证项：离开中国区域后的自动恢复需长时间飞离东亚，浏览器未实机等待，由 `autoFocus.test.ts` 状态机用例覆盖
- 归档提交：`0c88e20` — `Archive the China focus, collection and city expansion change`

## 本轮完成记录（七）（2026-12-25）：呼号、国内连续航段、比例、侧栏与速度档

- 执行方式：按 `tasks.md` 7 节 TDD 实施并验收
- 呼号：「财神爷」/ `God of Wealth`（不再带 `-01`），`stage.callsign`、`flightBadgeLabel` 与 3 个测试同步
- 国内连续航段：`routeCities` 重排为 40 站，17 个中国城市连续成段 `TPE → HKG → SZX → CAN → XMN → HGH → SHA → NKG → SYX → KMG → LXA → URC → LHW → XIY → HET → PEK → HRB`（`KMG` 前后为 `SYX` / `LXA`，不再直接连曼谷/德里）；既有九站顺序仍递增，总数 40 不变
- 飞行器比例：新增 `flightScale(mode, r, w)`（普通 0.9 / 追焦 1.45，clamp 0.58–1.05）；1440 宽普通 ≈0.945、追焦 ≈1.5225，390 宽 ≈0.522 / 0.841
- 遥测侧栏：压缩 `.radar-screen`（16.5vh）、`.gifts` / `.gifts.collected` / `.readouts` / `.reserve` / 卡片 padding 与字号；`.telemetry` 加 `min-height: 0; overflow-y: auto; scrollbar-width: none`；实测 1440×900 底部清单 841（<900）、1440×820 → 783（<820）、1440×980 → 942（<980）、1280×720 → 712（<720）、390×844 → 828（<844）
- 速度档：按钮 `1x / 2x / 3x`，实际倍率 `3 / 6 / 9`；默认 `1x` = 旧 `3x`；`+/-` 快捷键与 `aria-pressed` 基于 `[3,6,9]`
- 验证：40 测试文件 / 181 项全部通过；`npm run build`；`npm run test:e2e` 5 场景（含桌面侧栏底部不出视口、速度按钮 `1x/2x/3x`、`3x` 下自动追焦）；`openspec validate --all --strict` 归档前 21 项通过
- 浏览器核对：呼号牌显示「财神爷」、飞行器明显缩小、侧栏完整显示到底部「飞行清单」、速度按钮与自动追焦正常、无脚本错误
- 归档提交：`150dfce` — `Archive the callsign, route block, layout and speed polish`
