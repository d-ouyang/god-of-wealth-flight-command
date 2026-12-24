# Tasks

## 1. OpenSpec 工作流与文档校正

- [x] 1.1 更新 `HANDOFF.md`，删除“不新建 OpenSpec 变更”的旧约束并写明后续固定按完整 OpenSpec 流程执行；验证文件中不再含该禁止条款，且保留本轮范围与验收要求
- [x] 1.2 更新项目记忆，记录“本项目后续统一使用 OpenSpec，新需求先建正式变更再实施”；验证 `.workbuddy/memory/MEMORY.md` 中有该约定
- [x] 1.3 校正 `ARCHITECTURE.md` 中过时的飞行模型、字体、Git、测试、页脚、胡萝卜和全英文描述；验证关键现状包含 Git 仓库、Vitest、默认中文、欧阳 / 上海、财神飞行图、金元宝图标和页脚已移除
- [x] 1.4 重写 `README.md` 为当前财神除夕站点说明并保留本地运行命令；验证标题、默认任务和运行命令与源码一致，且不再把 `prompt.md` 的圣诞目标写成当前产品目标
- [x] 1.5 更新 `DESIGN.md` 的站点名称、角色、飞行器和节日氛围，保留现有色板；验证文档不再把 Rudolph、sleigh、Christmas magic 当作当前产品设定
- [x] 1.6 更新 `GLOSSARY.md` 的「本轮范围」为红袍财神踩金元宝，并说明内部 `sleigh` 标识暂不重命名；验证词汇表与主规格和当前飞行素材一致
- [x] 1.7 运行 `npm test` 并搜索四份文档中的已知过时句子；验证测试仍为 14 个文件、37 项通过，且 `prompt.md`、`docs/sdd/**`、已归档 OpenSpec 未被修改

## 2. 财神飞行素材优化

- [x] 2.1 先扩展 `src/globe/flightSprite.test.ts`，断言素材文件存在、体积小于 180KB、长边在 256–320px 之间，并保留绘制盒和翻转测试；验证新增素材预算测试在优化前失败
- [x] 2.2 将 `src/assets/caishen-flight.png` 压缩为符合预算的本地 PNG，或改用同内容透明 WebP 并同步更新导入；验证素材透明底、红袍财神和金元宝保留，长边与体积满足 2.1
- [x] 2.3 如更换扩展名，更新 `src/globe/flightSprite.ts`、相关测试和文档中的素材路径；验证 TypeScript 导入可解析且没有外部图片地址
- [x] 2.4 运行 `npm test` 和 `npm run build`，并在浏览器检查财神造型、向左飞行翻转、呼号、尾迹和追焦；验证绘制盒高度仍为 58 且构建通过

## 3. 中天镜头与雷达岸线

- [x] 3.1 先新增 `src/globe/zenithLook.test.ts`，锁定默认上海中天目标纬度低于 70、经度位于东亚，并覆盖纬度钳制；验证测试在实现前失败
- [x] 3.2 在 `src/globe/radarGlobeEngine.ts` 新增 `zenithLook(city)` 并让 `setView(mode === 2)` 使用当前优先城市；验证相关测试通过，镜头补间、拖拽回全球轨道和缩放逻辑未改变
- [x] 3.3 先新增雷达扇区测试，断言默认中心位于东亚、经度在 90–150、纬度在 15–45，且上海位于扇区内；验证测试在实现前失败
- [x] 3.4 从 `src/components/CrtRadarScope.tsx` 抽取 `radarSector()` 并替换北大西洋取样常量；验证雷达默认显示东亚岸线，扫描、距离圈、`500 NM`、中英方位和减少动效行为保持
- [x] 3.5 更新 `ARCHITECTURE.md` 与 `DESIGN.md` 中的中天镜头和雷达说明；验证文档写明默认上海目标与东亚扇区，运行 `npm test` 和 `npm run build` 且通过

## 4. 极光氛围统一

- [x] 4.1 新增共享极光色板与测试，锁定暖金、浅金、暗红主色及少量夜空冷色；验证色板满足 `#FBBF24`、`#F5C451`、`#C8922A` 附近的除夕方向
- [x] 4.2 修改 `src/globe/atmosphereShader.ts` 的 `aurora()`，使用共享色板替换圣诞青绿 / 冷蓝主色；验证极光冠几何、纬度和动画参数不变
- [x] 4.3 修改 `src/globe/polarCurtain.ts`，让 Canvas 帷幕使用同一暖金 / 暗红色板；验证透明叠加、线宽和动画逻辑不变
- [x] 4.4 更新 `ARCHITECTURE.md` 与 `DESIGN.md` 的极光说明；验证文档不再把青绿 / 冷蓝写成当前主色，运行 `npm test` 和 `npm run build` 且通过

## 5. 集成验收与归档准备

- [x] 5.1 运行完整 `npm test`、`npm run build` 和 `openspec validate chuxi-visual-polish --strict`；验证测试与构建通过，OpenSpec 变更无错误
- [x] 5.2 启动本地预览并实际验收默认中文、欧阳 / 上海、全球轨道上海金标、四机位、中天东亚视角、东亚雷达、暖金暗红极光、中英切换、390px 窄屏、规划器锁定、`#gift=`、证书预览和影片预览；验证 `HANDOFF.md` 第 4 节浏览器清单全部完成
- [x] 5.3 验收 Canvas2D 降级路径和减少动效；验证无 WebGL2 时仍可交互且帷幕使用暖金 / 暗红色板，减少动效时雷达停在静止帧
- [x] 5.4 更新 `HANDOFF.md` 的提交号、完成状态和验收结果；验证接手方能直接回答改了哪些文件、素材前后尺寸与体积、镜头 / 雷达 / 极光变化、测试与构建结果
- [x] 5.5 核对本轮明确未做事项，确认没有误做地球贴图提速、内部标识重命名、音效替换、草稿持久化、后端或真实航班数据；验证改动范围与 proposal 一致

## Workflow follow-up

- 审阅通过后运行 `openspec archive chuxi-visual-polish --yes`，将新能力同步到 `openspec/specs/mission-visualization/spec.md`。
- 归档后再次运行 `openspec validate --all --strict`、`npm test` 和 `npm run build`，确认主规格与实现一致。
