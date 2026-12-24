# Tasks

## 1. 规格与失败测试

- [x] 1.1 完成 `openspec/changes/radar-interactive-controls/` 的 `proposal.md`、`design.md`、`specs/radar-controls/spec.md` 与 `tasks.md`；验证 `openspec validate radar-interactive-controls --strict` 通过
- [x] 1.2 先扩展 `src/components/CrtRadarScope.test.ts`，覆盖 `radarSector(0/1/2)` 中心与经度跨度、`radarRange(0/1/2)` 距离与圈数、`radarMapOffset(1/2)` 及默认索引；验证新增断言在改动实现前失败且原有用例通过
- [x] 1.3 在 `src/components/CrtRadarScope.test.ts` 新增组件交互测试，验证默认选中 `500 NM` 与 `东亚`、三档距离与三扇区按钮的 `aria-pressed` 切换、中英文文案来自共享键；验证测试在改动实现前失败

## 2. 纯函数与雷达绘制实现

- [x] 2.1 在 `src/components/CrtRadarScope.tsx` 将 `radarSector(index = 0)` 扩展为三扇区纯函数，并让 `radarMapOffset(index = 0)` 使用所选扇区；验证默认中心仍为 `{ lat: 31, lng: 121, longitudeSpan: 120 }` 且南纬为正投影不变
- [x] 2.2 新增 `radarRange(index = 0)` 纯函数并让 `drawPlate()` 按所选距离档绘制距离圈、网格与角标；验证三档圈数为 4 / 8 / 16、角标跟随 `hud.rangeOptions`
- [x] 2.3 让 `coastlines()` 按扇区索引从 `geography.json` 取样中心与经度跨度，保留磷光点阵与南纬为正偏移；验证三扇区切换不改变底图绘制方式
- [x] 2.4 在 `CrtRadarScope` 内渲染紧凑距离档与扇区控件，用 `useState` 驱动重绘，并保留 CRT 扫描、方位字、约 40fps 节流与 `prefers-reduced-motion` 静止帧；验证 1.3 组件交互测试通过

## 3. 雷达区域样式与布局验收

- [x] 3.1 仅在 `src/style.css` 末尾新增 `.radar-controls-root` / `.radar-canvas-wrap` / `.radar-controls` 等雷达区域样式；验证未修改全局按钮、顶栏尺寸与既有 `--header` / `--hud` 变量
- [x] 3.2 为 390px 窄屏与矮屏补充雷达控件紧凑尺寸规则；验证控件不遮挡扫描与方位字、不产生横向溢出
- [x] 3.3 运行 `npm test`、`npm run build` 与 `openspec validate radar-interactive-controls --strict`，逐项勾选本清单并核对白名单外文件未被修改；验证三项全部通过
