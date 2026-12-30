# Argo-Hub · AGH v2026.12.30.01

Argo-Hub（简称 **AGH**）是运行在 Cloudflare Workers 或 Cloudflare Pages 上的优选节点订阅中心。它为 [Argo-Xray (AGX)](https://github.com/Fiatnorm/Argo-Xray) 与 [Argo-Singbox (AGS)](https://github.com/Fiatnorm/Argo-Singbox) 的原始节点动态替换优选地址与自定义 Host，并提供简洁的网页端管理面板与多格式订阅。

> 版本号采用日期格式 `vYYYY.MM.DD.NN`（同日发布按 `01`、`02` 递增）。

## 支持范围

- **平台**：Cloudflare Workers（Wrangler CLI / 控制台粘贴单文件）与 Cloudflare Pages。
- **协议**：VLESS WS、VLESS XHTTP、VMess WS、Trojan WS、Shadowsocks WS（v2ray-plugin）。
- **优选源**：纯文本 IP/域名列表、CloudflareST 中英文 CSV、通配符 `*` 域名、IPv4 / IPv6 及任意有效端口（`1–65535`，省略默认 `443`），自动识别 UTF-8 与 GBK 编码。
- **订阅**：`raw`、`base64`、`clash`、`sing-box` 及按客户端自动识别的 `auto`。
- **管理**：可视化配置持久化（Cloudflare KV）、运行状态检查、二维码弹窗、浅暗双主题、中英文切换、点击图标刷新回归默认页与移动端正圆形操作按钮。

## 快速部署

### 方式一：Cloudflare Workers（控制台粘贴，最简单）

1. 在本地运行构建命令生成单文件产物（需 Node.js ≥ 18，无需安装依赖）：
   ```bash
   npm run build
   ```
2. 登录 Cloudflare 控制台 → **Workers & Pages** → 创建 Worker，将 `dist/_worker.js` 全文粘贴并部署。
3. 进入 **Settings → Variables and Secrets**，添加环境变量 **`KEY`**（作为你的私密访问路径）。
4. 进入 **Settings → Bindings**，添加 KV 命名空间绑定，变量名填写 **`KV`**。
5. 重新部署后访问 `https://<你的域名>/<KEY>/`，在 **Config** 页面填写必填地址并保存。

### 方式二：Cloudflare Workers（Wrangler CLI）

1. 登录并创建 KV 命名空间，将返回的 `id` 填入 `wrangler.toml` 中取消注释的 `[[kv_namespaces]]` 段落：
   ```bash
   npx wrangler login
   npx wrangler kv namespace create KV
   ```
2. 设置访问密钥并部署：
   ```bash
   npx wrangler secret put KEY
   npx wrangler deploy
   ```
3. 访问 `https://<你的域名>/<KEY>/#config` 完成配置。

### 方式三：Cloudflare Pages

1. 连接本仓库，构建命令与输出目录留空（内置 `functions/[[path]].js` 自动接管路由）。
2. 在 **Settings → Environment variables** 添加 **`KEY`**。
3. 在 **Settings → Functions → KV namespace bindings** 绑定变量名 **`KV`**，保存后重新部署。

> **提示**：未配置 `KEY` 或未绑定 `KV` 时，面板会停留在锁定状态页提示完成初始化；两者就绪但未填写节点源或优选地址时，**Subs** 会保持锁定，填写保存后自动解锁并设为默认页。

## 配置说明

登录面板后进入 **Config** 页面即可在线修改并保存设置，无需重新部署：

| 页面项 | 必填 | 对应变量 | 说明 |
| --- | :---: | --- | --- |
| 访问密钥 | 启动必填 | `KEY` | 仅在 Cloudflare 后台配置，用于保护你的面板与订阅路径 |
| KV 存储 | 启动必填 | `KV` | 仅在 Cloudflare 后台绑定，名称固定为 `KV`，用于保存设置 |
| 原始节点订阅 | 解锁必填 | `RAW_NODE_URL` | 单个返回明文节点链接（`vless://` / `vmess://` / `trojan://` / `ss://`）的 URL |
| 优选 IP 列表 | 解锁必填 | `PREFERRED_IP_URL` | 单个返回 TXT 或 CloudflareST CSV 优选列表的 URL，保留全部有效端口 |
| 自定义 Host 列表 | 选填 | `CUSTOM_HOST_SNI_URL` | 每行一个域名，按节点均匀随机分配并同步更新 SNI 与 Host |
| 订阅转换后端 | 选填 | `SUB_CONVERTER_BACKEND` | 留空时自动从默认后端中选择延迟更低的一个，自定义地址失败时自动回退 |
| 订阅转换配置 | 选填 | `SUB_CONVERTER_CONFIG` | Clash / Sing-Box 规则模板链接 |
| 订阅名称 | 选填 | `SUB_NAME` | 显示在客户端订阅列表中，默认 `Argo-Hub` |

环境变量仅作未保存网页配置（或订阅名称、规则模板留空）时的默认值；订阅转换后端留空时自动从默认后端中优选延迟更低者；点击 **Reset** 可恢复默认设置。

## 节点与订阅

- **导入客户端**：在 **Subs** 页面点击对应格式的 `QR`、`Copy`、`Open` 或 `Download`。`Open` 可在浏览器中直接预览内容，`Download` 下载配置文件。
- **自适应订阅**：`auto` 会根据客户端自动返回 Clash、Sing-Box 或 Base64 订阅。
- **隐私保护**：调用第三方转换后端生成 Clash / Sing-Box 订阅时，仅传递临时回调令牌与脱敏占位节点（隐藏访问密钥、UUID/密码、路径与域名），返回后再于本地无损还原。
- **防 DNS 泄露热补丁**：Clash / Mihomo 订阅拦截并清洗带 BOM 或 HTML 异常响应，按 [ACL4SSR_BypassCN_Base.yaml](https://github.com/Fiatnorm/ACL4SSR-BypassCN/blob/main/config/ACL4SSR_BypassCN_Base.yaml) 顺序注入基础运行参数（移除已弃用的 `global-client-fingerprint`）、`profile`、`geodata-mode`/`geo-auto-update`/`geo-update-interval`/`geox-url`、`sniffer`、`tun`（默认 `enable: false`，`route-exclude-address` 含 `100.64.0.0/10`）与防泄露 `dns` 块（`fake-ip` `198.18.0.0/15`、禁用 DNS/FakeIP IPv6、`use-hosts: false`、`fake-ip-filter` 含内网/QQ 与企业微信本地回环/连接检测/NTP/`time-ios.apple.com`/STUN、`respect-rules: true`、`default-nameserver` `223.5.5.5`/`1.12.12.12`、`proxy-server-nameserver` 与 `direct-nameserver` 使用 `1.12.12.12`/`223.5.5.5` DoH、`direct-nameserver-follow-policy: true`、经实际主代理组的远程 DoH `8.8.8.8`/`1.1.1.1`、`nameserver-policy` 白名单分流含 `googleapis.cn`/`xn--ngstr-lra8j.com`），并为 `rules:`（含引号包裹规则）缺失的 `GEOIP`/`IP-CIDR`/`IP-CIDR6`/`IP-ASN` 补齐 `,no-resolve`；自动替换 `fallback:`/`fallback-filter:`、默认国内 DNS、`redir-host`、`dns: null`/`~`/`""`/`''` 或缺失关键字段的 `dns:` 块（兼容单行/多行 flow 写法与行内注释），仅在节点含 IPv6 字面地址时开启顶层 `ipv6: true`。Sing-Box 1.12+ 订阅解析前去除可选 UTF-8 BOM，统一迁移至 `MetaCubeX/meta-rules-dat@sing`（`testingcf.jsdelivr.net` `.srs`）并移除旧版 `1.1.1.1` → `8.8.8.8` 改写，按 `log` → `experimental` → `inbounds` → `dns` → `outbounds` → `route` 顺序整理顶层字段，自动补齐防泄露 IPv4-only FakeIP DNS 栈（`dns-remote` `8.8.8.8` + `dns-remote-cf` `1.1.1.1`、`dns-direct` `1.12.12.12` + `dns-direct-ali` `223.5.5.5`、`dns-local`、`dns-fakeip` `198.18.0.0/15` 无 `inet6_range`、`AAAA` 预定义空 `NOERROR`、`geosite-private` 走 `dns-local`、`geosite-connectivity-check`/NTP 走 `dns-direct`、STUN 走 `dns-remote` 防泄露、`AsIs` 域名处理、`route.default_domain_resolver` 采用 `prefer_ipv4` 兼容纯 AAAA 节点域名入口与 `store_fakeip: false`），并在剥离 `fakeip.inet6_range` 时兜底保留 `inet4_range`、修复指向已移除 `rcode://` 标签的悬空 `dns.final`、安全清理指向空 `DIRECT`/`direct` 出站的冗余 `detour`（保留带自定义参数的对象），确保兼容 `https://sub.v1.mk/` 各类远程配置模板。
- **友好错误诊断**：上游转换或状态探测遇到网关/源站 HTML 错误页、规则模板不兼容、空值路由规则或资源超限时，会自动剥离 HTML 模板并给出清晰可读的原因提示，避免直接展示冗长网页源码。
- **协议说明**：Sing-Box 与转换后端暂不支持 `VLESS+XHTTP`，生成 `sing-box` 订阅时会自动跳过该协议；`VLESS+XHTTP` 仍完整保留在 `raw`、`base64` 与 `clash` 中。
- **优选分配**：严格按优选 IP 列表顺序均分给各协议节点（与 `edgetunnel` 保持一致）；当优选地址数不少于原始节点数时，所有节点均分配优选地址并按 `-01`、`-02` 递增编号；少于原始节点数时，随机选中的节点分配优选地址并命名为 `-01`，其余节点保留原地址与原名称。

## 项目结构

| 路径 | 说明 |
| --- | --- |
| [src/](src/) | 核心源码模块（配置、解析、分配、协议处理、订阅转换、二维码、图标与界面） |
| [functions/[[path]].js](functions/[[path]].js) | Cloudflare Pages 路由适配入口 |
| [dist/_worker.js](dist/_worker.js) | `npm run build` 生成的单文件 Worker 部署产物 |
| [build.mjs](build.mjs) | 零依赖打包脚本 |
| [wrangler.toml](wrangler.toml) | Cloudflare Workers 部署配置 |
| [tests/run-tests.mjs](tests/run-tests.mjs) | 本地单元与集成测试（`npm test`） |
| [WEB_UI_DESIGN.md](WEB_UI_DESIGN.md) | 网页端视觉与交互设计规范 |
| [AGENTS.md](AGENTS.md) | 开发与维护约定 |
| [LICENSE](LICENSE) | GNU General Public License v3.0 开源协议 |

## 问题反馈

遇到配置或订阅问题时，请先在面板 **Status** 页点击 `Check again` 查看具体提示。提交反馈时请附上部署方式（Workers / Pages）、问题表现与复现步骤，**提交前务必移除 `KEY`、真实节点链接和订阅地址**：[GitHub Issues](https://github.com/Fiatnorm/Argo-Hub/issues)

## 许可证

项目以 [GNU General Public License v3.0](LICENSE) 发布。

## 致谢

- 感谢 [edgetunnel](https://github.com/cmliu/edgetunnel) 提供 KV 配置持久化、路径鉴权、UA 自适应、Nginx 伪装页及 Clash / Sing-Box 热补丁等设计参考。
- 感谢 [ArgoX](https://github.com/fscarmen/ArgoX) 与 [sba](https://github.com/fscarmen/sba) 提供协议与实现思路参考。
- 感谢 **肥羊** 提供的订阅转换项目 [sub-web-modify](https://github.com/youshandefeiyang/sub-web-modify) 与公共转换后端（`api.v1.mk` / `url.v1.mk`）。

## 免责声明

本项目仅供非营利的学习与技术交流使用。部署与使用本程序须遵守部署平台条款以及所在地适用的法律法规；作者不对使用者的不当行为及其后果承担责任。
