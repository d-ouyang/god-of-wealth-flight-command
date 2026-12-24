# Proposal

## Why

CRT 雷达当前把东亚扇区与 `500 NM` 距离档写死在画布和取样逻辑中，访客只能观察固定的一块雷达画面，无法按任务需要查看北大西洋或全球范围，也无法切换距离圈刻度。协调者已在共享文案中预置 `rangeOptions` 与 `sectors`，本轮为雷达屏补上紧凑、可访问、不破坏现有 CRT 视觉与窄屏布局的交互控件。

## What Changes

- 在 `CrtRadarScope` 的雷达区域内增加紧凑控件，切换距离档 `500 NM / 1000 NM / 2000 NM` 与扇区 `东亚 / 北大西洋 / 全球`，默认仍为东亚 + `500 NM`
- 将 `radarSector()` 扩展为可接收扇区索引的纯函数（默认索引 0），新增 `radarRange()` 纯函数；距离档改变距离圈间距与角标文字，扇区改变海岸线矢量取样中心与经度跨度
- 继续使用现有 `geography.json` 与南纬为正的投影约定，保留 CRT 扫描、中英方位字、约 40fps 与 `prefers-reduced-motion` 静止帧
- 使用共享文案键 `hud.rangeOptions` 与 `hud.sectors`，仅新增雷达区域控件样式，不影响顶栏高度与 390px 窄屏布局
- 扩展 `CrtRadarScope.test.ts`，覆盖三档距离、三扇区中心、默认行为与控件交互

## Capabilities

### New Capabilities

- `radar-controls`: 规定雷达屏距离档与扇区切换控件、取样中心、距离圈刻度和视觉 / 可访问性保持要求

### Modified Capabilities

无。本轮新增雷达交互能力规格，不修改现有主题、遥测、语言或导出能力的要求。

## Impact

- 雷达组件与测试：`src/components/CrtRadarScope.tsx`、`src/components/CrtRadarScope.test.ts`
- 样式：`src/style.css` 末尾新增仅作用于雷达区域的控件样式
- 文案：只读使用既有 `messages.content.hud.rangeOptions` 与 `messages.content.hud.sectors`，不修改 `src/content.ts`、`src/i18n/zh.ts`
- OpenSpec：新增 `openspec/changes/radar-interactive-controls/`，由协调者统一归档
