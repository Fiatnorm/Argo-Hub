# Argo-Hub · 网页端设计规范

本文档记录 **Argo-Hub（AGH）** 订阅中心的视觉风格、排版布局、双语策略、提示文案、交互动效与移动端适配约定，定位同 AGS / AGX 仓库中的 `TERMINAL_UI_DESIGN.md`。

## 设计理念

- **面向最终用户，而非开发者**：页面仅展示用户需要理解与操作的信息。禁止出现代码变量名（如 `RAW_NODE_URL`、`PREFERRED_IP_URL`、`CUSTOM_HOST_SNI_URL`、`SUB_CONVERTER_BACKEND`、`SUB_CONVERTER_CONFIG`、`SUB_NAME`）以及内部实现说明（如 `config.json`、`不再支持 URL 临时参数覆写`、`不检测路径是否包含 /raw` 等）。
- **简洁高效，清晰舒适**：每条提示用一句话说清「是什么 / 怎么做」；所有检查网格保持**整行对称**，不出现孤立残行；动效克制流畅并遵循系统 `prefers-color-scheme` 与 `prefers-reduced-motion`。
- **术语对齐生态**：视觉系统沿用 **AGS / AGX** 的 Material 3 浅暗双主题；表单术语参考 **edgetunnel**，自定义域名统一称为 **Host**（SNI 随 Host 同步更新，不拆分为两个概念）。

## 语言策略

默认简体中文，右上角按钮在 `EN` / `中` 之间切换并持久化至 `localStorage`（`agh-lang`）。切换语言时，已解锁的 `Status` 页直接基于内存快照（`lastStatusSnapshot`）即时重绘，不重复发起健康检查请求。

| 区域 | 中文模式 (`zh`) | 英文模式 (`en`) |
| --- | --- | --- |
| 导航栏 (`Status` / `Config` / `Subs` / `AGX` / `AGS` / `GitHub` / `License`) | 英文 | 英文 |
| 页面大标题 (`Status` / `Config`) 与弹窗标题 (`QR`) | 英文 | 英文 |
| 订阅表头 (`File` / `Format` / `Size` / `QR` / `Copy` / `Open` / `Download`) | 英文 | 英文 |
| **全局所有按钮**（`Open Cloudflare ↗`、`Go to Config`、`Check again`、`Save`、`Reset`、`QR`、`Copy`、`Open`、`Download`） | **英文** | **英文** |
| 状态徽标、检查项副标题、引导步骤、表单标签、提示文案与 Toast 反馈 | 中文（如 `运行正常` / `检查中` / `检查异常` / `已配置` / `未配置` / `锁定` / `已解锁` / `不可用` / `必填` / `选填` / `已保存`） | 英文（如 `Healthy` / `Checking` / `Issues` / `Configured` / `Missing` / `Locked` / `Unlocked` / `Unavailable` / `Required` / `Optional` / `Saved`） |

> 协议徽标固定为 `VLESS · VMess · Trojan · XHTTP · SS`；`auto` 行的大小固定显示 `By client`；8 项运行检查卡标题固定英文。

## 色彩与状态语义

基于 Material 3 紫色主色系，支持浅色 / 深色双主题（`localStorage` 键 `agh-theme`，默认跟随系统 `prefers-color-scheme`）：

| 语义 | 浅色（背景 / 文字） | 深色（背景 / 文字） | 使用场景 |
| --- | --- | --- | --- |
| 正常 / 成功 (`ok`) | `#d5efde` / `#174c32` | `#174c32` / `#b8f2ce` | 已配置、已绑定、已就绪、已保存、检查通过 |
| 警示 / 锁定 (`warn`) | `#fff0c2` / `#6b4400` | `#533b00` / `#ffe082` | 锁定（`Config` / `Subs`）、待配置、转换后端兜底生效 |
| 异常 / 缺失 (`error`) | `#ffdad6` / `#93000a` | `#7a1f1f` / `#ffdad6` | 未配置、未绑定、检查失败、保存失败 |
| 信息 (`info`) | `#dbe9ff` / `#0b3b75` | `#1b385f` / `#bdd9ff` | 检查中、通用信息提示 |
| 主容器 (`container`) | `#e8def8` / `#340098` | `#4f378b` / `#eaddff` | 导航激活态、协议徽标、表格操作按钮 |

## 总体布局与导航

- **顶栏（`64px`）**：左侧为 AGH 图标与品牌名（随主题切换浅/深 PNG 图标，标签页 favicon 跟随浏览器 `prefers-color-scheme`）；右侧为语言切换与主题切换两个 `44×44` 圆形按钮。
- **侧栏（`88px`）**：依次为 `Status`、`Config`、`Subs`，底部外链 `AGX`、`AGS`、`GitHub`（项目仓库）、`License`（GPLv3 开源协议）。缺少 `KEY` 或 `KV` 时 `Config` 与 `Subs` 灰显禁用；缺少必填源时 `Subs` 灰显禁用。
- **主区域**：居中显示，最大宽度 `1120px`。完整刷新页面时自动清理 hash 并回归默认页（未解锁回归 `Status`，解锁后回归 `Subs`）。
- **字号基准**：正文 `15px`、表格表头 `15px`、文件名 `17px`、操作按钮 `14px`、表单标签/输入框 `14.5px`、角标 `12px`、检查卡 `15.5px`、概览数字 `20px`（紧凑文本 `.compact` 为 `13.5px`）、Toast `15px`。

## 页面规范

### 1. Status（状态页）

所有状态下的检查卡片固定为 **4 列整行**，不出现孤立项：

| 状态 | 右上角状态徽标 | 概览卡片 | 检查项（每行 4 个） | 操作按钮 |
| --- | --- | --- | --- | --- |
| 启动锁定（缺 `KEY` 或 `KV`） | `未启动` / `Locked`（红） | 红色状态卡 + 3 步快速启动引导 | **1 行 4 项**：`KEY`（绿/红）、`KV`（绿/红）、`Config`（黄·锁定）、`Subs`（黄·锁定） | `Open Cloudflare ↗`、`Check again` |
| 待配置（缺节点源或优选地址） | `待配置` / `Setup required`（黄） | 黄色状态卡 + 3 步配置引导 | **1 行 4 项**：`KEY · KV`（绿·已就绪）、`原始节点`（绿/红）、`优选地址`（绿/红）、`Subs`（黄·锁定） | `Go to Config`、`Check again` |
| 运行正常（已解锁） | `运行正常` / `Healthy`（绿）/ `检查中`（蓝）/ `检查异常`（红） | 绿/红状态卡 + **6 项概览（2×3）**：原始节点（含跳过无效条数）、协议分布（`VLESS 1 · VMess 1 · Trojan 1 · XHTTP 1 · SS 1`）、自定义 Host、优选地址、生成节点（各协议数量后以 ` · ∑ {n}` 内联拼接，如 `VLESS 15 · VMess 15 · Trojan 15 · XHTTP 15 · SS 15 · ∑ 75`）、转换后端（含延迟与兜底标识，如 `api.v1.mk · 183ms`） | **2 行 8 项**：`raw`、`base64`、`clash`、`sing-box` / `auto`、`Converter`（仅显示状态/兜底，不重复域名与延迟）、`Config`、`QR` | `Check again` |

- `Open Cloudflare ↗` 在新标签页打开 `https://dash.cloudflare.com/`。
- 检查时间位于操作按钮右侧（`检查时间 · HH:MM:SS` / `Checked at · HH:MM:SS`）。
- 客户端全部 API 与探测请求统一使用基于 `AbortController` 的 `fetchWithTimeout`（15s 超时，无参 `abort()` 兼容旧版浏览器与 WebView），并通过 `sizeEpoch` 防止保存/重置配置后旧请求回写过期大小或状态快照；页面 `<head>` 声明 `referrer=no-referrer` 防止点击外链泄露访问路径。

### 2. Config（配置页）

标题旁统一标注 `必填`（红） / `选填`（蓝）标签，字段右上角展示 `已保存` / `默认` / `自动` 状态徽标；**不展示环境变量名、顶部说明文字或字段下方小字提示**：

| 中文标签 | 英文标签 | 标记 | 占位符 |
| --- | --- | :---: | --- |
| 原始节点订阅 | Node Source URL | `必填` / `Required` | `https://example.com/nodes` |
| 优选 IP 列表 | Preferred IP URL | `必填` / `Required` | `https://example.com/preferred-ips.txt` |
| 自定义 Host 列表 | Custom Host URL | `选填` / `Optional` | `https://example.com/domains.txt` |
| 订阅转换后端 | Converter Backend | `选填` / `Optional` | `https://api.v1.mk or https://url.v1.mk` |
| 订阅名称 | Subscription Name | `选填` / `Optional` | `Argo-Hub` |
| 订阅转换配置 | Converter Config | `选填` / `Optional` | `https://raw.githubusercontent.com/ACL4SSR/...` |

- 不提供手动检测转换后端按钮，保存配置时不触发后端探测；仅通过底部 Toast 统一反馈「已保存 / 已保存，订阅中心已解锁 / 保存失败」。
- **后端自动探测与兜底**：填写自定义地址时优先使用，仅失败时回退至 `https://api.v1.mk` / `https://url.v1.mk` 中延迟更低者；留空时并行探测上述两个默认后端并优选延迟最低者。
- 底部按钮固定英文：`Save`、`Reset`。

### 3. Subs（订阅中心）

- **纯表格布局**：不设顶部自适应横幅与横幅二维码。
- **7 列布局**（对齐 AGS / AGX）：`repeat(3, minmax(0, 1fr)) repeat(4, 112px)`；列名固定英文：`File` | `Format` | `Size` | `QR` | `Copy` | `Open` | `Download`。
- 表头高 `48px`、数据行高 `68px`、圆角 `26px`、左右内边距 `22px`；`File` 组合宽 `128px`（图标槽 `36px`、间距 `10px`），桌面端表头 `File` 左移 `14px` 与文件名对齐。
- `Size` 列：`< 1000B` 显示 `B`，`>= 1000B` 显示保留两位小数的 `KB`；`auto` 行固定 `By client`。在 `Status` 检查或进入 `Subs` 时异步测量，保存/重置配置后自动清状态重新测量。
- 操作按钮：`112×44px`、字号 `14px`、图标 `18px`。`Open` 在新标签页内联浏览，`Download` 附带 `?download=1` 触发下载。

### 4. QR 弹窗

- 居中圆角卡片（`min(360px, 100%)`），展示标题（如 `SING-BOX QR`）、白底二维码（`240×240`）、订阅地址框与两个 `44×44` **纯图标圆形按钮**（`Copy` 双叠矩形、`Close` 对角叉号）。
- 支持点击关闭按钮、点击遮罩背景或按 `Escape` 键关闭弹窗。

## 交互动效

- 视图切换使用轻微上浮淡入（`appear .24s ease-out`）。
- 按钮与表格行提供悬停微抬升（`translateY(-1px)`）和按压回弹（`scale(.97)`），过渡时间 `.18s`。
- 全局启用 `@media(prefers-reduced-motion:reduce)` 禁用全部动画与过渡。

## 移动端与低高度适配

| 断点条件 | 布局调整 |
| --- | --- |
| `max-width: 1100px` 或 `height < 650px` | 表格操作列收缩为 `44px` 纯图标按钮，隐藏文字标签并显示表头图标；状态检查与概览网格改为 2 列 |
| `width < 700px` 或 `height < 650px` | 顶栏压缩至 `56px`；侧栏转为底部导航栏（兼容 `env(safe-area-inset-bottom)`）；隐藏 `eyebrow`；表格改为卡片行布局（左：`name` + `format` / `size`，右：4 个 `40×40` 图标按钮）；表单与概览单列；Toast 抬升至底栏上方 |
| `width < 700px` 且 `max-height: 680px`（或 `height < 650px`） | 顶栏 `48px`、底栏 `56px`，进一步压缩标题与表格行留白 |
| `max-height: 620px` | 紧凑显示表格行，保证一屏可用 |
| `min-width: 700px` 且 `650px <= height <= 720px` | 适度压缩桌面端留白、标题字号（`32px`）与表格行高（`58px`） |

## 验证清单

- 双语切换后：导航、表头、按钮始终英文；提示文案、标签与状态副标题严格跟随中英文，且已解锁 `Status` 页即时重绘不重发探测请求。
- 启动锁定页与待配置页检查项均为 1 行 4 项，解锁页为 2 行 8 项且概览卡片为 2×3（`KEY · KV`、`∑ {n}` 与代码一致）。
- Config 页无代码变量名、无开发者术语、无检测按钮，保存不触发后端探测。
- Subs 页无横幅二维码、显示 `Size` 列与 `112×44` 按钮，QR 弹窗支持 `Escape` 关闭。
- 手机窄屏与低高度视口下底栏、表格卡片、表单和弹窗均不溢出且可正常点击。
