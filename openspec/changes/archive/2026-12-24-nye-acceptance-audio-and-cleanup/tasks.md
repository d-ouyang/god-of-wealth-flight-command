# Tasks

## 1. Playwright 多视口与减少动效自动化验收

- [x] 1.1 添加 `playwright-core` 开发依赖与 `npm run test:e2e` 脚本；验证 `package.json` 和 `package-lock.json` 可安装且脚本可调用
- [x] 1.2 编写 `tests/e2e/acceptance.mjs`，先验证脚本在缺少关键交互时无法给出通过结果；覆盖 `1440×900`、`1920×1080`、`390×844` 与 `prefers-reduced-motion: reduce`
- [x] 1.3 在验收脚本中核对默认中文、欧阳 / 上海、四机位、中英切换、规划器锁定、`#gift=` 还原、证书预览、影片预览、横向溢出与页面错误；验证 `npm run test:e2e` 全部通过
- [x] 1.4 更新 `ARCHITECTURE.md` 与 `README.md` 的验收命令说明；验证文档列出 `npm run test:e2e` 与覆盖视口

## 2. 年味锣鼓与鞭炮音效

- [x] 2.1 新增 `src/audio/nyeVoices.ts` 与 `src/audio/nyeVoices.test.ts`，先写失败测试锁定四种事件均由锣鼓 / 鞭炮音色组成且不含静态音频地址；验证测试在新增模块前失败
- [x] 2.2 实现 `nyeVoices.ts` 的 `ping`、`chime`、`fanfare`、`bells` 纯音色描述；验证 2.1 测试通过
- [x] 2.3 修改 `src/audio/radarAudio.ts`，支持噪声爆裂并接入年味音色描述，保留默认静音、开关、音量总线与 `MediaStreamDestination`；验证音效单元测试、`npm test` 与 `npm run build` 通过
- [x] 2.4 在浏览器开启 / 关闭音效并打开导出预览；验证无脚本错误、静音默认未变、证书导出不受影响

## 3. 小屏 Canvas 标签与证书裁切保护

- [x] 3.1 新增纯布局与证书换行测试，锁定 390px 舞台呼号牌、优先信标标签不出界，以及长中文礼物清单、收礼人、城市名不越出证书边框；验证测试在实现前失败
- [x] 3.2 实现呼号牌与优先信标的小屏布局函数，并接入 `beacons.ts`、`priorityLabel.ts` 与呼号牌绘制；验证小屏布局测试通过
- [x] 3.3 实现证书 `fitCertificateLines()` 并接入 `certificate.ts` 的礼物、收礼人和城市名绘制；验证长文本分行、省略与边界测试通过
- [x] 3.4 在 390px 中英界面与长文本任务下做浏览器核对；验证呼号牌、优先标签和证书预览无裁切

## 4. 内部标识重命名

- [x] 4.1 先更新或新增测试断言当前源码使用 `flightBuilder`、`FlightPose`、`flightBadge`、`callsign`、`ingotReserve` 与 `god-of-wealth-flight-command`；验证测试在重命名前失败
- [x] 4.2 将 `src/globe/sleighBuilder.ts` 重命名为 `src/globe/flightBuilder.ts`，删除未使用的旧雪橇几何与平面绘制代码，同步类型、函数名与所有导入；验证 `npm test` 与 `npm run build` 通过
- [x] 4.3 将 `content.stage.sleigh` 改为 `callsign`，`content.hud.carrots` 改为 `ingotReserve`，同步中英文案、组件与测试；验证界面文案不变且测试通过
- [x] 4.4 将 `package.json` 与 `package-lock.json` 的包名改为 `god-of-wealth-flight-command`，并更新 `ARCHITECTURE.md`、`GLOSSARY.md`、`HANDOFF.md` 中的当前说明；验证源码与当前文档不再含目标旧标识
- [x] 4.5 核对 `prompt.md`、`docs/sdd/**` 与已归档 OpenSpec 未改；验证历史原文保持原样

## 5. 集成验收与归档准备

- [x] 5.1 运行完整 `npm test`、`npm run build`、`npm run test:e2e` 与 `openspec validate nye-acceptance-audio-and-cleanup --strict`；验证全部通过
- [x] 5.2 更新 `HANDOFF.md` 的基线提交、完成记录与下一轮状态；验证接手方无需旧对话即可判断当前状态
- [x] 5.3 核对改动范围与 proposal 一致，确认未误做草稿持久化、后端、真实航班数据或极光 / 雷达 / 镜头回退；验证无未授权改动

## Workflow follow-up

- 审阅通过后运行 `openspec archive nye-acceptance-audio-and-cleanup --yes`，将新能力与规格增量同步到主规格。
- 归档后再次运行 `openspec validate --all --strict`、`npm test`、`npm run build` 与 `npm run test:e2e`，确认主规格与实现一致。
- 按仓库英文提交说明风格提交，并更新 `HANDOFF.md` 基线提交。
