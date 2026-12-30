# Argo-Hub · 网页端设计规范

本文档定义 **Argo-Hub（AGH）v2026.12.30.01** 网页端的视觉风格、排版布局、双语策略、交互反馈与移动端适配规范。

## 设计理念

- **面向最终用户**：仅展示用户理解与操作所需的信息，禁止出现环境变量名（如 `RAW_NODE_URL`、`PREFERRED_IP_URL`、`SUB_CONVERTER_BACKEND`）及内部实现术语（如 `config.json`、URL 覆写、路径 `/raw` 校验等）。
- **简洁对称**：每条提示一句话说清「是什么 / 怎么做」；状态检查网格始终整行对称，不留孤立残行；动效克制并遵循 `prefers-color-scheme` 与 `prefers-reduced-motion`。
- **风格统一**：配色、字号、顶栏/侧栏尺寸与操作按钮比例参考 **R2Gate**（Material Design 3 浅暗双主题）；表单术语参考 **edgetunnel**，自定义域名统一称作 **Host**（SNI 同步更新）。

## 语言策略

默认简体中文，右上角在 `EN` / `中` 之间切换（`localStorage`：`agh-lang`）。切换语言时，已解锁的 `Status` 页直接基于内存快照即时重绘，不重复发起检查请求。

| 区域 | 中文模式 (`zh`) | 英文模式 (`en`) |
| --- | --- | --- |
| 导航栏 (`Status` / `Config` / `Subs` / `AGX` / `AGS` / `GitHub` / `License`) | 英文 | 英文 |
| 标题栏 (`AGH Subscription`)、页面大标题 (`Status` / `Config` / `Subscription`)、弹窗标题 (`QR`) | 英文 | 英文 |
| 眉标 (`AGH`)、表头 (`File` / `Format` / `Size` / `QR` / `Copy` / `Open` / `Download`) | 英文 | 英文 |
| 全局操作按钮（`Open Cloudflare ↗`、`Go to Config`、`Check again`、`Save`、`Reset`、`QR`、`Copy`、`Open`、`Download`） | 英文 | 英文 |
| 状态徽标、检查项副标题、引导步骤、表单标签、提示文案与 Toast | 中文 | 英文 |

> 协议徽标固定为 `VLESS · VMess · Trojan · XHTTP · SS`；`auto` 行大小固定显示 `By client`；8 项运行检查卡标题固定英文。

## 色彩与状态语义

基于 Material Design 3 紫色主色系，支持浅暗双主题（`localStorage`：`agh-theme`，默认跟随系统）：

| 语义 | 浅色（背景 / 文字 / 强调） | 深色（背景 / 文字 / 强调） | 场景 |
| --- | --- | --- | --- |
| 页面层级 | `#fef7ff` / `#f7f2fa` / `#ece6f0` / `#e6e0e9` | `#121218` / `#191920` / `#292832` / `#34323f` | 背景、顶栏/侧栏/卡片、悬停/表头、顶栏控件 |
| 文本 / 边框 | `#1d1b20` / `#49454f` / `#cac4d0` | `#e7e1ec` / `#c9c3d0` / `#494652` | 正文、辅助文字、分隔线与边框 |
| 主色 / 容器 | `#6750a4` / `#eaddff` · `#21005d` | `#cbc2ff` / `#4c3f78` · `#e7deff` | 主按钮、导航激活态、协议徽标、操作按钮 |
| 正常 (`ok`) | `#b6f2cc` / `#002111` / `#286a48` | `#143c2c` / `#d6f6e4` / `#a9efca` | 已配置、已绑定、已就绪、已保存、检查通过 |
| 警示 (`warn`) | `#ffdf90` / `#241a00` / `#715c00` | `#4d4112` / `#ffe38a` / `#f4d06f` | 锁定、待配置、转换后端兜底生效 |
| 异常 (`error`) | `#f9dedc` / `#410e0b` / `#b3261e` | `#5f1717` / `#ffdad6` / `#ffb4ab` | 缺失、未绑定、检查失败、保存失败 |
| 信息 (`info`) | `#dbe9ff` / `#0b3b75` | `#1b385f` / `#bdd9ff` | 检查中、通用提示、选填标签 |

## 总体布局与导航

- **标题栏**：固定 `AGH Subscription`；`<head>` 声明 `referrer=no-referrer` 防止外链泄露访问路径。
- **顶栏（桌面 `72px` / 手机 `56px`）**：左侧为 AGH 图标（桌面 `44×44` / 手机 `34×34`）与品牌名，随主题切换亮/暗 PNG 图标（标签页 favicon 跟随浏览器 `prefers-color-scheme`），点击清除 hash 并整页刷新回归默认页（启动锁定态禁用）；右侧为语言与主题两个 `44×44` 圆形按钮。
- **侧栏（`88px`）**：`Status`、`Config`、`Subs`（`64×64` 圆角 `22px`），底部外链 `AGX`、`AGS`、`GitHub`、`License`。缺 `KEY` 或 `KV` 时 `Config` / `Subs` 禁用；缺必填源时 `Subs` 禁用。
- **主区域**：居中显示，最大宽度 `1160px`。
- **字体与字号**：统一字体栈 `"Roboto Flex", Roboto, "Segoe UI", "PingFang SC", "Noto Sans SC", "Microsoft YaHei", sans-serif` 并启用 `text-size-adjust: 100%`，避免中英文切换产生排版跳动。正文 `15px`、页面标题 `clamp(34px, 4.4vw, 52px)`、眉标 `12px`、表头 `13px`、文件名 `15.5px`、格式/大小 `13.5px`、操作按钮 `12px`（`760` 字重）、表单标签 `14px`、输入框 `14.5px`、概览数字 `19px`（`.compact` 为 `13px`）。

## 页面规范

### 1. Status（状态页）

所有状态的检查卡固定为 **4 列整行**：

| 状态 | 右上角徽标 | 概览内容 | 检查项（每行 4 项） | 按钮 |
| --- | --- | --- | --- | --- |
| 启动锁定（缺 `KEY` 或 `KV`） | `未启动` / `Locked`（红） | 状态卡 + 3 步初始化引导 | 1 行：`KEY`、`KV`、`Config`（锁定）、`Subs`（锁定） | `Open Cloudflare ↗`、`Check again` |
| 待配置（缺节点源或优选地址） | `待配置` / `Setup required`（黄） | 状态卡 + 3 步配置引导 | 1 行：`KEY · KV`、原始节点、优选地址、`Subs`（锁定） | `Go to Config`、`Check again` |
| 已解锁 | `运行正常` / `检查中` / `检查异常` | 状态卡 + 2×3 概览（原始节点、协议分布、自定义 Host、优选地址、生成节点含 `∑ {n}`、转换后端及延迟/兜底） | 2 行：`raw`、`base64`、`clash`、`sing-box` / `auto`、`Converter`、`Config`、`QR` | `Check again` |

- `Open Cloudflare ↗` 打开 `https://dash.cloudflare.com/`；检查时间显示在操作按钮右侧。
- 请求带超时与竞态保护，避免保存/重置配置后旧结果覆盖新状态；探测失败时以简明双语提示呈现原因，不展示原始 HTML 错误页。

### 2. Config（配置页）

标题旁标 `必填`（红） / `选填`（蓝），右上角显示 `已保存` / `默认` / `自动` 状态徽标；不展示环境变量名、顶部说明文字或字段下方小字：

| 中文标签 | 英文标签 | 标记 | 占位符 |
| --- | --- | :---: | --- |
| 原始节点订阅 | Node Source URL | `必填` / `Required` | `https://example.com/nodes` |
| 优选 IP 列表 | Preferred IP URL | `必填` / `Required` | `https://example.com/preferred-ips.txt` |
| 自定义 Host 列表 | Custom Host URL | `选填` / `Optional` | `https://example.com/domains.txt` |
| 订阅转换后端 | Converter Backend | `选填` / `Optional` | `https://api.v1.mk or https://url.v1.mk` |
| 订阅名称 | Subscription Name | `选填` / `Optional` | `Argo-Hub` |
| 订阅转换配置 | Converter Config | `选填` / `Optional` | `https://raw.githubusercontent.com/ACL4SSR/...` |

- 不设手动检测按钮，保存时不触发后端探测；底部仅保留 `Save` 与 `Reset`，保存结果通过底部 Toast 提示。
- 填写自定义转换后端时优先使用，失败自动回退默认后端；留空时自动并行探测并优选低延迟默认后端。

### 3. Subs（订阅中心）

- 纯表格布局，大标题固定 `AGH` / `Subscription`，无顶部横幅与横幅二维码。
- **7 列比例**：`repeat(3, minmax(0, 1fr)) 80px 84px 84px 112px`，间距 `12px`；列名固定 `File` | `Format` | `Size` | `QR` | `Copy` | `Open` | `Download`。
- 表头高 `44px`、数据行高 `64px`、圆角 `24px`、左右内边距 `20px`。`Size` 列 `< 1000B` 显示 `B`，否则保留两位小数 `KB`，`auto` 行固定 `By client`；配置变更后自动重测。
- 操作按钮高 `44px`、圆角胶囊、`12px` 字号（字重 `760`），悬停带微加深与阴影抬升；`Open` 内联预览，`Download` 带 `?download=1` 下载。

### 4. QR 弹窗

- 居中圆角卡片（`min(360px, 100%)`），展示标题、白底二维码（`240×240`）、订阅地址框与两个 `44×44` 纯图标圆形按钮（`Copy`、`Close`）。
- 解锁态首次加载预嵌 5 路订阅二维码实现秒开；未刷新解锁时按需拉取并缓存；支持点击关闭按钮、遮罩或 `Escape` 关闭。

## 交互动效与响应式适配

- 视图切换使用轻微上浮淡入（`.24s`），按钮与表格行带微抬升与按压回弹（`.18s`），遵循 `prefers-reduced-motion: reduce`。

| 断点条件 | 布局调整 |
| --- | --- |
| `max-width: 1100px` 或 `height < 650px` | 操作列收缩为 `44×44` 正圆形纯图标按钮（隐藏文字、显示表头图标）；检查与概览网格改为 2 列 |
| `width < 700px` 或 `height < 650px` | 顶栏 `56px`、侧栏转底栏（兼容 `safe-area-inset-bottom`）；隐藏眉标；表格转卡片行，`40×40` 正圆形纯图标按钮；表单与概览单列 |
| `width <= 350px` | 超窄屏卡片行紧凑化，`36×36` 正圆形图标按钮、`4px` 列间距 |
| `width < 700px` 且 `max-height: 680px`（或 `height < 650px`） | 顶栏 `48px`、底栏 `56px`，压缩标题与行留白 |
| `max-height: 620px` | 紧凑显示表格行，保证一屏可用 |
| `min-width: 700px` 且 `650px <= height <= 720px` | 适度压缩桌面端留白、标题（`34px`）与行高（`56px`） |

## 验证清单

- 标题栏为 `AGH Subscription`，`Subs` 大标题为 `Subscription`；点击左上角图标清除 hash 并刷新回归默认页。
- 切换中英文时导航、表头、按钮保持英文，提示与状态文案随语言切换，已解锁 `Status` 不重发请求。
- 检查卡在锁定/待配置页为 1 行 4 项，解锁页为 2 行 8 项且概览为 2×3。
- `Config` 页无变量名、无内部术语、无检测按钮，保存不触发后端探测。
- `Subs` 页无横幅二维码、显示 `Size` 列与比例胶囊按钮（`80 / 84 / 84 / 112px`），`QR` 弹窗支持 `Escape` 关闭。
- 平板、手机（含 `320px`）与低高度视口下操作按钮为正圆形纯图标，布局不溢出且可点击。
