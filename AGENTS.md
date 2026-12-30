# AGENTS.md

## 项目与边界

- 项目：**Argo-Hub**（简称 **AGH**），当前版本 **v2026.12.30.01**。版本号采用日期格式 `vYYYY.MM.DD.NN`（同日从 `01` 递增；`package.json` 记为 `YYYY.MM.DD.NN`）。面向 Cloudflare Workers 与 Pages，为 Argo-Xray (AGX) 与 Argo-Singbox (AGS) 生成优选节点订阅并提供管理面板。
- 入口：`src/index.js`（Workers）与 `functions/[[path]].js`（Pages）。单文件产物 `dist/_worker.js` 由零依赖脚本 `build.mjs` 生成。
- 源码模块：`src/assets.js`、`src/config.js`、`src/ip-parser.js`、`src/allocator.js`、`src/protocols.js`、`src/subconverter.js`、`src/qrcode.js`、`src/ui.js`、`src/index.js`。
  - 新增模块须同步加入 `build.mjs` 的 `MODULES`。
  - 打包会合并至同一顶层作用域，新增模块级标识符须在全 `src/` 唯一。
- 保持零外部运行时依赖与零 npm 第三方依赖（Node.js ≥ 18），保证 `dist/_worker.js` 可直接粘贴部署。
- `reference/`（`Argo-Singbox`、`Argo-Xray`、`edgetunnel`）仅作本地只读参考，已加入 `.gitignore`，**禁止修改或提交**。

## 鉴权、KV 与路由

- **`KEY` 与 `KV` 绑定均为启动必填项**。路径前缀使用常数时间比对 `timingSafeEqualStr`（兼容多段 `KEY`），禁止用查询参数传递或覆写 `KEY`。面板 HTML 须携带 `Referrer-Policy: no-referrer`、`X-Content-Type-Options: nosniff` 与 `<meta name="referrer" content="no-referrer">`。
- 缺 `KEY` 或未绑定 `KV`：页面返回锁定版 **Status**（`HTTP 503`），导航 `Config` / `Subs` 禁用且绝不泄露 `KEY`；API 返回 `503` JSON。
- 已配置 `KEY` 与 `KV`：未授权路径、`/`、根级 `/favicon.ico` 及未知子路径统一返回 EdgeTunnel 风格 Nginx 伪装页（`HTTP 404`），不泄露 AGH 标识。
- 缺有效 `RAW_NODE_URL` 或 `PREFERRED_IP_URL`：`Config` 可用，`Subs` 禁用，默认进入 `Status` 待配置页；订阅与 `auto-qr.svg` 返回 `400`。两者合法后自动解锁 `Subs` 并设为默认页。
- KV 绑定名固定 **`KV`**，键名固定 `config.json`。**严禁重新引入 URL 查询参数临时覆写配置**（`raw_url`、`ip_url`、`sni_url`、`no_sni`、`sub_api`、`sub_config`、`sub_name`）。
- KV 读写走 `CONFIG_FIELDS` 白名单与严格校验；`subName` / `subConverterConfig` 留空保存为 `""` 以保留 `env` 与默认值回退；`subConverterBackend` 留空显式启用自动优选默认后端。`POST /api/config` 不触发后端探测，保存/重置后须调用 `clearRemoteTextCache`；未绑定 `KV` 时 POST API 返回 `503`。
- 转换回调 `/__sub/raw` 仅校验每日轮换 HMAC `sc_token`（兼容当日与前一日），严禁暴露 `KEY`；带 `redact=1` 时输出脱敏占位节点，转换返回后本地还原。

## 解析、缓存、分配与订阅

- `RAW_NODE_URL` 为单个有效 `http(s)://` URL，**不检查路径是否含 `/raw`**。拉取经 `readResponseBufferWithLimit` 流式限流 ≤ 5MB（错误/超限主动取消流），校验为原始节点 URI 列表，拒绝 HTML、YAML、JSON、Base64 或空结果。
- `fetchRemoteText` 在 Isolate 内维护短 TTL（默认 `20s`，上限 `32` 条）内存缓存与 `in-flight` 合并（按 `fetchImpl` 隔离，错误不缓存，`remoteCacheEpoch` 防保存/重置后脏回写）。
- **不做非 TLS 端口过滤**。优选列表支持 TXT、`*` 通配符域名、CloudflareST 中英文 CSV 及 UTF-8/GBK 自动解码；允许 TCP 端口 `1–65535`（省略默认 `443`）；支持 IPv4、严格校验 IPv6（URI 加方括号、VMess `add` 保持裸地址）与域名，自动忽略注释与 `#` 备注并去重。
- 保留 5 种协议无损替换：`vless+ws`、`vless+xhttp`、`trojan+ws`、`vmess+ws`、`ss+ws`（`v2ray-plugin` 同步更新 `host` 与 `servername`）。
- 优选按列表顺序均分（与 `edgetunnel` 一致），保留 `M >= N` / `M < N` 规则与 `-01` / `-02` 编号；自定义 Host/SNI 采用 Fisher-Yates 均匀随机池（任意两域名计数差 ≤ 1）。
- 转换后端经 `/version` 探测（流式限流 ≤ 64KB，复用 `isHtmlDocument` 拦截含注释前缀的 HTML）。`SUB_CONVERTER_BACKEND` 留空时并行探测 `https://api.v1.mk` 与 `https://url.v1.mk` 优选低延迟者，自定义失败自动回退并在 `/api/meta`、`/api/check-backend` 与 `Status` 展示实际生效后端与兜底状态。
- 转换默认 `udp=true`、`expand=true`、`redact=1`，响应流式限流 ≤ 10MB。错误体经 `SUBCONVERTER_ERROR_RULES` / `formatUpstreamErrorSnippet` 清洗 HTML 与实体并归类已知错误，前端经 `formatProbeError` 友好展示；后端全部失败时订阅路由必须返回 `HTTP 502`（勿误判 `400`）。
- **Clash 热补丁**：校验前去可选 UTF-8 BOM 并拦截 HTML/无效 YAML；按 `ACL4SSR_BypassCN_Base.yaml` 顺序写入基础字段（`ipv6` 仅在含合法 IPv6 节点字面地址时为 `true`；移除冲突端口键与已弃用 `global-client-fingerprint`）、`profile`（`store-fake-ip: false`）、`geodata-*`/`geox-url`（仅补缺失项）、`sniffer`、`tun`（默认禁用，排除 `100.64.0.0/10`）、`dns` 及原节点/策略组/规则段。YAML 检测与提取须兼容 block、单/多行 flow 映射、空标量与引号感知行内注释；缺失或含遗留/泄露特征的 `dns` 须替换为防泄露 FakeIP 配置（`198.18.0.0/15`、`ipv6: false`、`respect-rules: true`、远程 DoH 经主代理组、国内直连 DoH、`nameserver-policy` 分流，保留既有 `enable: false`）；为 `rules:` 中缺失的 IP/Geo 规则补 `,no-resolve`。
- **Sing-Box 1.12+ 热补丁**：回调排除不支持的 `vless+xhttp`（纯 xhttp 源返回 `400`）；策略组不兼容时回退 `ACL4SSR_Online_Mini.ini` 重试；解析前去可选 UTF-8 BOM。迁移规则集至 `MetaCubeX/meta-rules-dat@sing`（移除旧版 `1.1.1.1` → `8.8.8.8` 改写）；通过 `needsDnsSynthesis` 在缺失/不完整时合成防泄露 IPv4-only FakeIP DNS 栈（`route.default_domain_resolver` 使用 `prefer_ipv4`、`store_fakeip: false`、`AsIs` 域名处理，拆分 `rule_set` 与域名/正则规则，避免 1.14+ 专属动作）；已有完整 `dns` 时剥离 `fakeip.inet6_range`（必要时补 `inet4_range`）、清理空 `DIRECT` 出站 `detour`、修复悬空/国内 `dns.final` 并补齐全局 `AAAA` 空 `NOERROR`、`default_domain_resolver`、`dns.strategy` 与 TUN `sniff`/`hijack-dns`；最终按 `log` → `experimental` → `inbounds` → `dns` → `outbounds` → `route` 排序顶层键。
- Clash 与 Sing-Box 复用 `pickPrimaryProxyGroup` 选择主代理组，Sing-Box 复用 `addRuleSet` 添加规则集。`/auto` 内置 Subconverter 防回环检测。

## 品牌、静态资源与 UI

- 全项目标题、文案、`package.json`、`wrangler.toml`、`README.md` 与默认 `SUB_NAME` 统一使用 **AGH** / **Argo-Hub**；`localStorage` 键为 `agh-theme`、`agh-lang`；对外请求 `User-Agent` 含 `Argo-Hub/1.0`。
- 浏览器标题栏固定 **`AGH Subscription`**，`Subs` 页大标题 **`Subscription`**（眉标 `AGH`）；顶栏图标点击清除 hash 并整页刷新回归默认页（启动锁定态禁用）。
- `src/assets.js` 内嵌亮/暗两套 160×160 PNG 图标，顶栏随主题切换、favicon 跟随 `prefers-color-scheme`。
- 视觉与按钮比例参考 R2Gate，Subs 表头与按钮固定英文 `QR` | `Copy` | `Open` | `Download`；订阅默认 `Content-Disposition: inline`（浏览器导航 `clash`/`sing-box` 用 `text/plain; charset=utf-8`），`?download=1` 返回 `attachment`。网页端面向最终用户，不暴露环境变量名或内部细节，详见 [WEB_UI_DESIGN.md](WEB_UI_DESIGN.md)。

## 安全与发布

- 严禁提交真实 `KEY`、KV ID、节点链接、私有订阅域名或 `reference/`。
- 提交、推送、建仓、发布或 `wrangler deploy` 均须获得用户明确授权。
- 修改功能、路由或环境变量后，同步更新 `README.md`、`WEB_UI_DESIGN.md`、`wrangler.toml` 注释、`tests/run-tests.mjs` 与 `dist/_worker.js`。

## 验证

在仓库根目录执行：

```bash
npm test
npm run build
git diff --check
```

- 保持 `tests/run-tests.mjs` 覆盖：启动/待配置锁定、多段 `KEY` 与 `Referrer-Policy`、Nginx 伪装页、KV 读写/重置与回退、`RAW_NODE_URL` 校验与流式限流、内存缓存与 `in-flight` 合并、TXT/CSV/通配符/GBK/严格 IPv6 与端口保留、5 协议替换、优选分配与 Host 池、脱敏还原、Clash/Sing-Box 热补丁（含 BOM/空标量/悬空 `dns.final`/`vless+xhttp` 过滤/模板回退）、后端探测与兜底、错误清洗与 `502` 分类、`/auto` 防回环、响应头与文件名转义、亮暗图标与 UI/移动端关键约束。
- 未在真实 Cloudflare Workers / Pages + KV 环境验证前，不得宣称线上端到端已验证。
