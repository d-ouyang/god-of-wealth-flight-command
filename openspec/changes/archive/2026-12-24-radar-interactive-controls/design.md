# Design

## Context

见 `proposal.md` 的 Why。`CrtRadarScope` 已用 `radarSector()` 与 `radarMapOffset()` 从 `geography.json` 取样东亚海岸线，默认中心 `{ lat: 31, lng: 121 }`、经度跨度 120°，并以 `r / 4` 画 4 圈距离圈、在左下角固定绘制 `500 NM`。`TelemetrySidebar` 通过 `<div className="radar-screen">` 包裹组件，禁止修改侧栏、顶栏和文案文件；桌面雷达屏宽约 260px、高 145–235px，390px 窄屏下雷达列宽约 110–120px、高约 100px。

约束：共享文案键 `hud.rangeOptions = ['500 NM', '1000 NM', '2000 NM']` 与 `hud.sectors = ['东亚', '北大西洋', '全球'] / ['East Asia', 'North Atlantic', 'Global']` 已预置；不得改变顶栏高度、全局按钮尺寸和 390px 窄屏布局；减少动效时保持静止帧。

## Goals / Non-Goals

**Goals:**

- 让访客在雷达屏上直接切换三档距离与三个地理扇区
- 把扇区与距离档抽成可测试纯函数，默认索引均为 0
- 让距离档联动距离圈像素间距与角标文字，扇区联动海岸线取样中心与经度跨度
- 保持 CRT 扫描、方位字、约 40fps、中英双语和 `prefers-reduced-motion` 静止帧
- 控件只作用于雷达区域，紧凑、键盘可达、不引起横向溢出

**Non-Goals:**

- 不改动 `App.tsx`、`TelemetrySidebar.tsx`、`content.ts`、`i18n/zh.ts`、`globe/**`、`store/**`
- 不接真实航班数据或新增后端接口
- 不新增距离档 / 扇区以外的雷达参数（如方位偏转、增益、仰角）
- 不重做 CRT 磷光配色、信号点或扫描动画

## Decisions

### 1. 在雷达组件内使用纵向 flex 容器承载画布与控件

`CrtRadarScope` 返回 `.radar-controls-root`（`position: absolute; inset: 0; display: flex; flex-direction: column`），上层 `.radar-canvas-wrap` 为 `flex: 1; min-height: 0; position: relative`，下层 `.radar-controls` 为 `flex: none` 的两行紧凑按钮组。这样画布自动避让控件，扫描圆心与方位字不会被遮挡；在 390px 窄屏下按钮按 `flex-wrap` 与紧凑字号仍留在雷达列内，不撑高顶栏或改变 `.instruments` 网格。

备选：把控件绝对浮在画布角落。否决原因是方位字与角标已占据四角与四边，窄屏下会重叠并遮挡扫描。

### 2. 扇区扩展为带索引的纯函数

`radarSector(index = 0)` 返回 `RADAR_SECTORS[index] ?? RADAR_SECTORS[0]`：

| 索引 | 中心 | longitudeSpan | latitudeScale |
| --- | --- | --- | --- |
| 0 东亚 | `{ lat: 31, lng: 121 }` | 120 | 0.73 |
| 1 北大西洋 | `{ lat: 45, lng: -40 }` | 120 | 0.73 |
| 2 全球 | `{ lat: 20, lng: 0 }` | 360 | 0.73 |

`radarMapOffset(index = 0)` 直接调用 `radarSector(index)`，保持现有 `-4096 * 4 * (90 + lat) / 360` 的南纬为正投影公式。`coastlines()` 用所选扇区的 `longitudeSpan` 计算缩放因子，继续复用 `geography.land` 与 `geography.lakes` 的磷光点阵绘制。

### 3. 距离档纯函数与等物理间隔的距离圈

`radarRange(index = 0)` 返回 `{ nm, label, rings }`，其中 `RADAR_RANGES = [500, 1000, 2000]`、`rings = (nm / 500) * 4`，即 500 NM 为 4 圈（`pitch = r / 4`）、1000 NM 为 8 圈（`pitch = r / 8`）、2000 NM 为 16 圈（`pitch = r / 16`）。每一圈代表 125 NM，距离档越大像素间距越小、圈数越多，与真实雷达刻度一致；网格线复用相同 `pitch`，最外圈高亮。角标文字优先取 `hud.rangeOptions[rangeIndex]`，回退 `hud.range`。

备选：保持 4 圈只改角标。否决原因是需求明确要求距离档改变距离圈间距；备选固定 4 圈重新解释每圈里程，会丢失刻度变化的可观察性。

### 4. 控件状态与动画生命周期

组件内 `useState(0)` 分别保存 `rangeIndex`、`sectorIndex`；按钮使用 `type="button"` 与 `aria-pressed`，文本直接来自 `hud.rangeOptions` / `hud.sectors`。两者变化时 useEffect 重跑，重新生成底图与静止帧，非减少动效时以 `1000 / 40` 节流重启 `requestAnimationFrame`；减少动效时只绘制一帧。

## Risks / Trade-offs

- [2000 NM 在 82px 矮雷达屏下 16 圈可能过密] → 距离圈保持低透明细线，仅最外圈高亮；矮屏下控件压缩为单行高度，画布仍保留可见半径
- [390px 窄屏雷达列宽约 114px，三档按钮文字较长] → 使用 `clamp()` 小字号、负字距与零边距按钮，并通过窄屏媒体查询收紧；验收 390px 无横向溢出
- [切换扇区后 useEffect 重建导致扫描相位归零] → 相位重启动画在切换瞬间可接受，不改变单次扫描周期与约 40fps 节流
- [文案键缺失时角标或按钮为空] → 仅从已预置共享键读取，角标使用 `hud.rangeOptions[rangeIndex] ?? hud.range` 兜底

## Migration Plan

纯前端静态站点，无数据迁移；默认状态与既有东亚 + `500 NM` 画面保持一致，刷新后仍回到默认档。
