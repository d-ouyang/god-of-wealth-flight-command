# 财神除夕飞行指挥中心

纯前端的 Vite + React + TypeScript + Three.js 单页互动站点。默认展示财神在除夕沿地球航线派送，并提供中英双语、四机位、优先停靠规划、任务分享、证书 PNG、20 秒 WebM 与竖版分享海报导出。

- 中文名称：财神除夕指挥中心 / 财神
- 英文名称：God of Wealth New Year's Eve Command / God of Wealth
- 默认界面语言：中文，可切换英文，偏好保存在 `localStorage` 的 `santa.locale`
- 默认任务：欧阳 / 上海 `SHA`
- 默认礼物：老婆的冰激凌和念念的玩偶
- 默认寄语：今夜月色真美
- 飞行呼号：财神-01 / God of Wealth-01
- 飞行形象：红袍财神踩金元宝
- 品牌图标：`gold-ingot.svg`
- 任务分享：URL hash `#gift=`
- 许可证：CC BY-NC 4.0，非商用

## 本地运行

```bash
npm install
npm run dev      # 默认 http://localhost:5173/
npm test         # Vitest 单元测试
npm run test:e2e # Playwright 多视口与减少动效验收
npm run build    # 生产构建到 dist/
npm run preview  # 预览生产构建
```

## 主要能力

- 可交互夜地球、城市灯火、大气边缘、极光与 Canvas2D 降级
- 全球轨道、财神追焦、中天视角、优先停靠四机位
- `1x / 3x / 6x` 飞行速度、除夕锣鼓与鞭炮音效、城市点选、设为下一站和四种航线模式（含中国眷顾线）
- 事件驱动「已派送元宝 / 金元宝储备」、最近派送记录与飞抵脉冲；共享任务经济 store 支持持久化与显式到达序号去重
- 「添元宝」「立即投放」命令与低储备提示、计数补间、键盘快捷键
- 默认 32 城航线加密中国城市；东京为收取航点，飞抵时呈向心收拢涟漪
- 可切换距离档和扇区的 CRT 雷达，以及镜头静止时持续流动的暖金暗红极光
- 优先停靠规划器与 `#gift=` 分享链接
- 中英文案、城市信息、雷达方位、证书和影片叠字同步切换
- 除夕官方证书 PNG、20 秒财神巡航 WebM 与 1080×1920 竖版分享海报导出

## 文档与规格

- `ARCHITECTURE.md`：项目架构和关键实现入口
- `DESIGN.md`：除夕财神指挥中心视觉系统
- `GLOSSARY.md`：业务用语
- `HANDOFF.md`：当前交接范围和验收要求
- `openspec/specs/`：当前正式主规格
- `openspec/changes/`：进行中的 OpenSpec 变更

本项目后续统一按完整 OpenSpec 流程执行：新需求先创建正式变更，完成 proposal、design、specs 和 tasks，再实施、验收并归档。

`prompt.md` 是原始圣诞模板生成提示词，仅作历史资料，不代表当前产品目标。
