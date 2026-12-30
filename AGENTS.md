# AGENTS.md

## 项目与边界

- 项目正式名称为 **Argo-Hub**，简称 **AGH**，当前版本 **v2026.12.30.01**（版本号统一采用日期格式 `vYYYY.MM.DD.NN`，同日发布按 `01`、`02` 递增；`package.json` 记为 `YYYY.MM.DD.NN`）。面向 Cloudflare Workers 与 Cloudflare Pages，为 Argo-Xray (AGX) 与 Argo-Singbox (AGS) 提供优选节点订阅生成与管理面板。
- 运行入口：`src/index.js`（Workers）与 `functions/[[path]].js`（Pages Catch-all Adapter）。单文件构建产物为 `dist/_worker.js`，由零依赖脚本 `build.mjs` 生成。
- 源码模块：`src/assets.js`、`src/config.js`、`src/ip-parser.js`、`src/allocator.js`、`src/protocols.js`、`src/subconverter.js`、`src/qrcode.js`、`src/ui.js`、`src/index.js`。
  - 新增源码模块时必须同步加入 `build.mjs` 的 `MODULES` 列表。
  - `build.mjs` 会将所有模块合并到同一顶层作用域，新增模块级常量/函数名必须在全 `src/` 内保持唯一。
- `reference/` 目录（`Argo-Singbox`、`Argo-Xray`、`edgetunnel`）仅作本地只读参考，已在 `.gitignore` 中排除，**禁止修改或提交至仓库**。
- 保持零外部运行时依赖与零 npm 第三方依赖（Node.js ≥ 18），确保 `dist/_worker.js` 可直接粘贴至 Cloudflare Dashboard 部署。

## 鉴权、KV 配置与路由约定

- **`KEY` 环境变量与 `KV` 命名空间绑定均为启动必填项**。使用常数时间字符串比对（`timingSafeEqualStr`）验证路径前缀（兼容含 `/` 的多段 `KEY`），禁止通过 URL 查询参数覆写或传递 `KEY`。面板 HTML 响应须携带 `Referrer-Policy: no-referrer`、`X-Content-Type-Options: nosniff` 与 `<meta name="referrer" content="no-referrer">`，防止点击外链泄露 `KEY`。
- 缺少 `KEY` 或未绑定 `KV` 时：页面请求返回锁定版 **Status** 界面（`HTTP 503`），展示引导步骤且**绝不泄露 `KEY`**；导航栏 `Config` 与 `Subs` 必须灰显禁用且不可跳转；JSON/API 请求返回 `503` JSON 错误。
- 已配置 `KEY` 与 `KV` 后：所有未授权路径、根路径 `/`、根级 `/favicon.ico` 及未知子路径均返回 EdgeTunnel 风格 Nginx 伪装页（`HTTP 404`），不得泄露 AGH 标识或图标。
- 未配置有效 `RAW_NODE_URL` 或 `PREFERRED_IP_URL` 时：`Config` 可用，`Subs` 灰显禁用且默认进入 `Status` 待配置引导页；订阅路由与 `auto-qr.svg` 返回 `400`。两者均合法后自动解锁 `Subs` 并设为默认页。
- 配置持久化使用 Cloudflare KV 绑定名称 **`KV`**，键名固定为 `config.json`。**严禁重新引入 URL 查询参数临时覆写配置机制**（如 `raw_url`、`ip_url`、`sni_url`、`no_sni`、`sub_api`、`sub_config`、`sub_name`）。
- KV 读写走 `CONFIG_FIELDS` 字段白名单与严格 URL/类型校验；可选字段 `subName` 与 `subConverterConfig` 留空时保存为 `""`，保留 `env` 变量与内置默认值回退能力（`subConverterBackend` 留空则显式启用自动优选默认后端）；保存配置（`POST /api/config`）**不触发**转换后端探测，保存/重置成功后须调用 `clearRemoteTextCache` 失效上游缓存。未绑定 `KV` 时相关 POST API 返回 `503`。
- 第三方订阅转换回调 `/__sub/raw` 仅接受每日轮换 HMAC `sc_token`（兼容当日与前一日），严禁向第三方转换后端暴露 `KEY`；携带 `redact=1` 时仅输出脱敏占位节点（隐藏 UUID/密码、路径与域名），转换返回后在 Worker 本地还原。

## 节点解析、缓存、分配与订阅约定

- `RAW_NODE_URL` 仅支持填写单个有效的 `http://` 或 `https://` URL，**不检查路径是否包含 `/raw`**。拉取内容通过 `readResponseBufferWithLimit` 流式限制 ≤ 5MB（防止缺失/伪造 `Content-Length` 导致 Worker OOM），错误或超限响应主动取消 body 流；校验是否为 AGS/AGX 原始节点 URI 列表（每行一条 `vless://`、`vmess://`、`trojan://`、`ss://`），检测到 HTML、Clash YAML、JSON、Base64 或无有效节点时抛出清晰错误信息并在 Status 展示。
- `fetchRemoteText` 在单 Worker Isolate 内维护短 TTL（默认 `20s`，上限 `32` 条）内存缓存与 `in-flight` 请求合并（按 `fetchImpl` 实例隔离，错误不缓存，`remoteCacheEpoch` 防止保存/重置后旧请求回写脏缓存）。
- **不进行非 TLS 端口过滤**。优选地址解析支持 TXT、`*` 通配符域名、CloudflareST 中英文 CSV 及 UTF-8/GBK 自动解码；允许任意有效 TCP 端口（`1–65535`，省略时默认 `443`），支持 IPv4、严格校验后的 IPv6（URI 中自动加方括号、VMess JSON `add` 保持裸地址）与域名，自动忽略注释与 `#` 备注并去重。
- 保留 5 种协议的无损字段替换：`vless+ws`、`vless+xhttp`、`trojan+ws`、`vmess+ws`、`ss+ws`（`v2ray-plugin` 中同时更新 `host` 与 `servername`）。
- 保留 `M >= N` / `M < N` 优选均分规则（严格**按优选 IP 列表顺序**分配，与 `edgetunnel` 保持一致；按原节点顺序分组与 `-01` / `-02` 递增编号），以及基于 Fisher-Yates 的均匀随机自定义 Host/SNI 分配池（任意两域名计数差 ≤ 1）。
- `SUB_CONVERTER_BACKEND` 须经 `/version` 探测可用性（响应体流式限制 ≤ 64KB，复用 `isHtmlDocument` 拦截 HTML 响应含注释前缀页）；留空时并行探测 `https://api.v1.mk` 与 `https://url.v1.mk` 并选延迟更低者；自定义后端失败时自动回退兜底；`/api/meta`、`/api/check-backend` 与 `Status` 须展示实际生效后端与兜底状态。
- 转换请求默认启用 `udp=true`、`expand=true`、`redact=1`，响应体通过 `readResponseBufferWithLimit` 流式限制 ≤ 10MB（防止异常后端返回超大内容导致 OOM）；上游错误体经声明式 `SUBCONVERTER_ERROR_RULES` 与 `formatUpstreamErrorSnippet` 清理 HTML 模板、按单遍规则解码 `<title>` 实体（`&amp;` 末位解码防双重反转义）并归类已知错误（含 `1101`/`1102`、空值路由规则、不兼容策略组、损坏正则、网关超时等），前端 `Status` 探测同步通过 `formatProbeError` 友好展示：
  - **Clash**：拦截 HTTP 200 HTML/无效 YAML（校验前去除可选 UTF-8 BOM），严格按 `ACL4SSR-BypassCN/config/ACL4SSR_BypassCN_Base.yaml` 顺序写入：顶层基础字段（`mixed-port: 7890`、`allow-lan: false`、`mode: rule`、`log-level: info`、`ipv6` 仅在 `proxies:` 含经 `isValidIPv6` 严格校验的 IPv6 字面地址时设为 `true` 否则 `false`、`unified-delay: true`、`tcp-concurrent: true`、`find-process-mode: strict`、`external-controller`、`secret`，移除冲突的 `port:`/`socks-port:`/`bind-address:` 及已弃用的 `global-client-fingerprint:`）→ `profile`（`store-fake-ip: false`）→ `geodata-mode`/`geo-auto-update`/`geo-update-interval`/`geox-url`（逐项查重，仅补缺失键）→ `sniffer` → `tun`（默认 `enable: false`，`route-exclude-address` 含 `100.64.0.0/10`）→ `dns` → 原有节点/策略组/规则段；YAML 顶层键检测（`hasYamlTopLevelKey`）与段落查找（`findYamlTopLevelSection`）同时兼容 block、单行/多行 flow 映射及 `null`/`~`/`""`/`''` 空标量，并通过引号感知的 `stripYamlComment` 剥离行内注释（保留 URL `#fragment`）及 `readYamlFlowBlock` 安全跨行读取；`shouldReplaceClashDnsBlock` 通过 `extractYamlDnsNameserverValue` 精确提取 `nameserver:` 防止 flow 写法串读 `direct-nameserver:`/`proxy-server-nameserver:`；在缺失 `dns:` 或既有 `dns:` 为空/存在遗留/泄露特征（含 `fallback:`/`fallback-filter:`——即使已含 `respect-rules: true`、`dns.ipv6: true` 或 `fake-ip-range6:`、默认 `nameserver:` 为国内 DNS、非 `fake-ip` 模式如 `redir-host`，或缺少 `respect-rules: true`/`proxy-server-nameserver:`/`direct-nameserver:`；保留 `enable: false`）时注入防泄露 `dns:` 配置（`fake-ip` `198.18.0.0/15`、`use-hosts: false`、`ipv6: false` 且不含 `fake-ip-range6`、`fake-ip-filter` 含内网/QQ 与企业微信本地回环/连接检测/NTP/`time-ios.apple.com`/`ntp.*.com`/STUN、`respect-rules: true`、`default-nameserver` `223.5.5.5`/`1.12.12.12`、`proxy-server-nameserver` 与 `direct-nameserver` 使用 `1.12.12.12`/`223.5.5.5` DoH、`direct-nameserver-follow-policy: true`、经实际主代理组的远程 DoH `8.8.8.8`/`1.1.1.1` `nameserver`、`nameserver-policy` 含 `geosite:private`、`googleapis.cn`/`xn--ngstr-lra8j.com` 与 `category-anticensorship`），并为 `rules:`（兼容单/双引号包裹规则）中缺失的 `GEOIP`/`IP-CIDR`/`IP-CIDR6`/`IP-ASN` 补齐 `,no-resolve`。
  - **Sing-Box**：`/sing-box` 回调自动排除不支持的 `vless+xhttp`（纯 xhttp 源返回 `HTTP 400`）；策略组不兼容时自动从当前规则模板回退至 `ACL4SSR_Online_Mini.ini` 重试；解析 JSON 前去除可选 UTF-8 BOM；热补丁统一迁移旧版 `geoip`/`geosite`/TUN/DNS 至 1.12+ 规范，所有 `.srs` 规则集统一使用 `MetaCubeX/meta-rules-dat@sing`（`testingcf.jsdelivr.net`），**移除**旧版 `edgetunnel` 的 `1.1.1.1`/`1.0.0.1` → `8.8.8.8`/`8.8.4.4` 改写；统一通过 `needsDnsSynthesis` 判定是否在 `dns.servers` 缺失、为空、缺少 `fakeip` 或缺少远程 DNS 服务器时合成防泄露 IPv4-only FakeIP DNS 栈（`dns-remote` `8.8.8.8` + `dns-remote-cf` `1.1.1.1` 经主代理组、`dns-direct` `1.12.12.12` + `dns-direct-ali` `223.5.5.5`、`dns-local`、无 `inet6_range` 的 `dns-fakeip` `198.18.0.0/15`、`AAAA` 预定义空 `NOERROR`、`geosite-private` 走 `dns-local`、`geosite-connectivity-check`/NTP 走 `dns-direct`、STUN 正则走 `dns-remote` 防泄露、`clash_mode` 分流、`category-anticensorship`/Google CN（`googleapis.cn`/`xn--ngstr-lra8j.com`）优先、`geosite-cn`/`geosite-geolocation-cn` 直连、`final: 'dns-remote'`、`strategy: 'ipv4_only'`、`route.default_domain_resolver: { server: 'dns-direct', strategy: 'prefer_ipv4' }` 兼容纯 AAAA 节点域名入口、`store_fakeip: false`）；`rule_set` 始终与 `domain_suffix`/`domain_regex` 拆分为独立规则（规避 Sing-Box 跨字段 AND 语义），IP 字面 DoH 不设 `domain_resolver`，避免使用仅 1.14+ 支持的 `evaluate`/`respond`/`race`，不在出站/路由上强制 `resolve`（保持 `AsIs`）；在已有完整 `dns` 上移除 `fakeip.inet6_range`（若因此缺失 `inet4_range` 则自动补齐 `198.18.0.0/15`）、通过 `isEmptyDirectOutbound` 安全处理空 `DIRECT`/`direct` 出站 `detour`（保留带自定义参数的对象）、修复远程服务器 `detour`、精确锚定远程 DNS IP/标签匹配避免误判、当 `dns.final` 缺失/指向已移除的 `rcode://` 悬空标签或国内 DNS 时自动回指远程服务器、严格判定全局 `AAAA` 空 `NOERROR` 规则（排除条件型规则）并补齐缺失的 `route.default_domain_resolver`/`dns.strategy` 及 TUN `sniff`/`hijack-dns` 规则；最终通过 `orderSingboxTopLevelKeys` 按 `log` → `experimental` → `inbounds` → `dns` → `outbounds` → `route` 顺序整理顶层字段并保留其余自定义字段。
  - Clash 与 Sing-Box 复用 `pickPrimaryProxyGroup` 统一主代理组选择优先级（兼容 `sub.v1.mk` 常见的 `节点选择`/`代理选择`/`手动选择`/`手动切换`/`节点切换`/`国外流量`/`Proxy`/`Proxies` 等命名），Sing-Box 复用 `addRuleSet` 统一规则集添加逻辑。
- 转换后端全部失败（`调用订阅转换后端全部失败`）时订阅路由必须返回 `HTTP 502`，不得误判为 `400` 参数校验错误。
- `/auto` 须内置 Subconverter 防回环检测（`User-Agent` 及 `subconverter-*` 请求头），避免递归转换。
- 顶栏品牌图标点击时清除 hash 并整页刷新回归默认页（已解锁回归 `Subs`，待配置回归 `Status`；启动锁定态禁用）。
- 浏览器标题栏统一为 **`AGH Subscription`**；`Subs` 页面大标题为 **`Subscription`**（与 `Status`、`Config` 风格一致，`eyebrow` 统一为 `AGH`）。
- 视觉配色、字号层级、顶栏/侧栏尺寸、操作按钮比例（`80px / 84px / 84px / 112px`、`12px` 字号与悬停阴影）参考 **R2Gate**；平板与移动端操作按钮为正圆形纯图标（`44×44` / `40×40` / `<= 350px` 为 `36×36`，显式声明 `min-height`、`aspect-ratio: 1` 与 `border-radius: 50%`）。
- Subs 界面表头与四列操作按钮固定英文：`QR` | `Copy` | `Open` | `Download`。订阅响应默认返回 `Content-Disposition: inline`（浏览器导航请求 `clash` / `sing-box` 时使用 `text/plain; charset=utf-8` 避免误下载）；`?download=1` 返回 `Content-Disposition: attachment`。

## 品牌、静态资源与 UI

- 全项目标题、文案、`package.json`、`wrangler.toml`、`README.md` 与默认 `SUB_NAME` 统一使用 **AGH** / **Argo-Hub**；`localStorage` 键使用 `agh-theme`、`agh-lang`；对外请求 `User-Agent` 标识包含 `Argo-Hub/1.0`。
- `src/assets.js` 内嵌浅色/深色两套 160×160 PNG 图标（`logo-light.png` / `favicon.png` / `favicon.ico` / `logo.png` 与 `logo-dark.png` / `favicon-dark.png`）；顶栏随主题切换，标签页 favicon 跟随浏览器 `prefers-color-scheme` 自动切换。
- 网页端面向最终用户，不暴露环境变量名或内部实现细节；具体规范见 [WEB_UI_DESIGN.md](WEB_UI_DESIGN.md)。

## 安全与发布

- 严禁提交真实 `KEY`、KV ID、真实节点链接、私有订阅域名或 `reference/` 至仓库。
- 提交、推送、建仓、发布或 `wrangler deploy` 均须获得用户明确授权。
- 修改功能、路由或环境变量后，须同步更新 `README.md`、`WEB_UI_DESIGN.md`、`wrangler.toml` 注释、测试套件及构建产物 `dist/_worker.js`。

## 验证

在仓库根目录执行：

```bash
npm test
npm run build
git diff --check
```

- 确认 `tests/run-tests.mjs` 覆盖：启动锁定（缺 `KEY`/`KV`）、待配置锁定（缺节点源/优选地址）、多段 `KEY` 鉴权与 `Referrer-Policy: no-referrer`、Nginx 伪装回退、KV 读写/重置与未绑定保护及空可选字段 `env` 回退、`RAW_NODE_URL` 免 `/raw` 校验与非 raw 报错、TXT/CSV/通配符/GBK/严格 IPv6 与流式 5MB 体积上限、短 TTL 内存缓存 / in-flight 合并 / 错误不缓存 / 失效刷新、任意有效端口保留、5 种协议无损替换与多行 Base64/非法 VMess 校验、按优选列表顺序分配与均衡 Host 池、脱敏与还原（含规则缓存与 `$&`/`$$` 字面量）、Clash/Sing-Box 热补丁（含 BOM、`dns: ""` 空标量与悬空 `dns.final` 修复）与 `vless+xhttp` 过滤及规则模板回退、转换后端探测（含注释前缀 HTML 拦截）/兜底、上游 HTML 错误页清洗与已知错误归类（`formatUpstreamErrorSnippet` / `formatProbeError`）及 `502` 错误分类、`/auto` 防回环、内联/下载响应头与文件名引号转义、亮暗 PNG 图标路由、品牌图标刷新回归默认页、`AGH Subscription` 标题栏与 `Subscription` 页面标题、中英文一致字体栈与 `text-size-adjust`、R2Gate 风格按钮与移动端正圆形图标按钮约束。
- 单元测试与本地构建通过后，若未在真实 Cloudflare Workers / Pages + KV 环境部署验证，不得宣称线上端到端已验证。
