# share-poster Specification

## Purpose

为财神除夕指挥中心新增竖版分享海报能力与导出弹窗的第三页签，让访客可以把实时任务遥测、优先城市与收礼人一起保存或复制到剪贴板。海报必须是纯 Canvas 绘制的高分辨率画稿，使用中英预置文案与共享遥测 store，不引入外部图片、字体地址或新的运行时依赖；同时保证既有证书与 20 秒影片录制流程、下载文件名语义和窄屏布局不发生回归。

## Requirements

### Requirement: 竖版分享海报由纯 Canvas 绘制

系统 MUST 提供 `src/exporters/poster.ts`，导出 `drawPoster(canvas, priority, locale, stats)` 并把画布尺寸设为 `1080 × 1920`。画稿 MUST 使用 `exportContent.artwork` 的 `posterTitle`、`posterSubtitle`、`blessing`、`issued`、`statsLabel`、`routeLabel`，以及 `exportContent.statsGifts`、`statsReserve`、`statsRecent`。画稿 MUST 显示优先城市、收礼人、已派送元宝、储备百分比与最近派送记录，采用暖金、暗红、象牙白配色与边框、星点、金元宝图形元素。中文 MUST 使用 `"Noto Sans SC", sans-serif`，长文本 MUST 经 `wrapCertificateText()` 折行防裁切，且 MUST NOT 请求任何外部资源。

#### Scenario: 中文界面绘制海报
- **WHEN** 中文界面调用 `drawPoster()` 绘制分享海报
- **THEN** 画布为 1080 × 1920，画稿出现「财神送福」「除夕航行」「恭喜发财 · 福气临门」等中文文案、上海与欧阳、遥测数值及最近派送记录

#### Scenario: 英文界面绘制海报
- **WHEN** 英文界面调用 `drawPoster()` 绘制分享海报
- **THEN** 画稿改用 `FORTUNE ARRIVES`、`Ingots Delivered` 等英文文案，且城市名与收礼人按当前语言显示

#### Scenario: 长文案防裁切
- **WHEN** 收礼人名字或最近派送记录文本超出可用宽度
- **THEN** 文本经 `wrapCertificateText()` 折行或省略，不溢出画稿边框

### Requirement: 海报遥测来自共享 store 并实时更新

海报与证书 MUST 从 `getMissionStats()` 读取 `gifts`、`reserve` 与 `recentDeliveries()`，MUST NOT 自建统计状态；数值 MUST 使用 `en-US` 千分位与百分比。导出弹窗在海报页签 MUST 通过 `subscribeMissionStats()` 重绘预览，取消订阅 MUST 在预览卸载或切换页签时执行。

#### Scenario: 遥测变化后预览刷新
- **WHEN** 访客停留在海报页签且飞行抵达使统计增加
- **THEN** 海报预览中的已派送元宝与储备数值随之更新

#### Scenario: 切换页签不留订阅
- **WHEN** 访客从海报页签切回证书或影片页签
- **THEN** 海报订阅被清理，不产生额外重绘或内存泄漏

### Requirement: 导出弹窗提供第三个页签与海报操作

`ExportModal` MUST 增加「分享海报」页签（`copy.poster`），预览调用 `drawPoster`，下载 MUST 使用 `saveFile(..., copy.posterFile, priority.recipient, 'png')`。页签 MUST 支持「复制海报」按钮：通过 `navigator.clipboard.write` 与 `ClipboardItem` 复制 canvas PNG blob，成功显示 `copy.imageCopied`，失败显示 `copy.imageCopyFailed`；浏览器不支持时 MUST 隐藏按钮或给出提示且 MUST NOT 抛错。既有证书、影片页签的行为、进度条、错误提示与 `cancel.current` 清理 MUST 保持不变。

#### Scenario: 三页签切换
- **WHEN** 访客在证书、财神巡航、分享海报三个页签之间切换
- **THEN** 每次只显示对应预览，且证书与影片的既有录制流程仍可用

#### Scenario: 复制海报成功
- **WHEN** 浏览器支持剪贴板图片写入且访客点击「复制海报」
- **THEN** 画布 blob 被写入剪贴板并显示「海报已复制到剪贴板」

#### Scenario: 复制海报失败或不支持
- **WHEN** 剪贴板写入被拒绝或浏览器缺少 `ClipboardItem`
- **THEN** 显示复制失败提示或隐藏复制按钮，页面不抛出未捕获异常

### Requirement: 三页签与竖版预览在小屏可用

`export.css` MUST 提供三页签布局与竖版海报预览容器样式，390px 窄屏 MUST NOT 产生横向溢出；`prefers-reduced-motion: reduce` 下 MUST NOT 引入新动画，且全局按钮与顶栏尺寸 MUST NOT 改变。

#### Scenario: 390px 窄屏查看海报
- **WHEN** 访客在 390px 宽度设备上切到分享海报页签
- **THEN** 三个页签与竖版预览都在视口内，不出现横向滚动

#### Scenario: 减少动效设置
- **WHEN** 系统启用 `prefers-reduced-motion: reduce`
- **THEN** 新增页签与海报预览不引入过渡或持续动画
