# Argo-Hub · AGH v2026.12.30.01

Argo-Hub（简称 **AGH**）是运行在 Cloudflare Workers 或 Cloudflare Pages 上的优选节点订阅中心。它为 [Argo-Xray (AGX)](https://github.com/Fiatnorm/Argo-Xray) 与 [Argo-Singbox (AGS)](https://github.com/Fiatnorm/Argo-Singbox) 的原始节点动态替换优选地址与自定义 Host，并提供简洁的网页端管理面板与多格式订阅。

## 支持范围

- **平台**：Cloudflare Workers（控制台粘贴 / Wrangler CLI）与 Cloudflare Pages。
- **协议**：VLESS WS、VLESS XHTTP、VMess WS、Trojan WS、Shadowsocks WS（v2ray-plugin）。
- **优选源**：纯文本 IP/域名、CloudflareST 中英文 CSV、通配符 `*` 域名、IPv4 / IPv6 与任意有效端口（`1–65535`，省略默认 `443`），自动识别 UTF-8 与 GBK。
- **订阅**：`raw`、`base64`、`clash`、`sing-box` 及按客户端自动识别的 `auto`。
- **管理**：KV 在线配置、运行状态诊断、二维码弹窗、浅暗双主题与中英文切换。

## 快速部署

### 方式一：Cloudflare Workers（控制台粘贴）

1. 本地构建单文件产物（需 Node.js ≥ 18，无需安装依赖）：

   ```bash
   npm run build
   ```

2. 在 Cloudflare 控制台进入 **Workers & Pages** 创建 Worker，粘贴 `dist/_worker.js` 全文并部署。
3. 在 **Settings → Variables and Secrets** 添加环境变量 **`KEY`**（作为私密访问路径）。
4. 在 **Settings → Bindings** 添加 KV 命名空间绑定，变量名固定为 **`KV`**。
5. 重新部署后访问 `https://<你的域名>/<KEY>/`，在 **Config** 页面填写必填地址并保存。

### 方式二：Cloudflare Workers（Wrangler CLI）

1. 创建 KV 命名空间，取消 `wrangler.toml` 中 `[[kv_namespaces]]` 注释并填入返回的 `id`：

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

1. 连接本仓库，构建命令与输出目录留空（由 `functions/[[path]].js` 自动接管路由）。
2. 在 **Settings → Environment variables** 添加 **`KEY`**。
3. 在 **Settings → Functions → KV namespace bindings** 绑定 **`KV`**，保存后重新部署。

> 缺少 `KEY` 或未绑定 `KV` 时，面板会停留在锁定状态页提示初始化；未填写节点源或优选地址时，**Subs** 会保持锁定，填写保存后自动解锁并设为默认页。

## 配置说明

部署后进入 **Config** 页面即可在线修改并保存，无需重新部署：

| 页面项 | 要求 | 对应变量 | 说明 |
| --- | :---: | --- | --- |
| 访问密钥 | 启动必填 | `KEY` | 仅在 Cloudflare 后台配置，用于保护面板与订阅路径 |
| KV 存储 | 启动必填 | `KV` | 仅在 Cloudflare 后台绑定，名称固定为 `KV` |
| 原始节点订阅 | 解锁必填 | `RAW_NODE_URL` | 返回明文节点链接（`vless://` / `vmess://` / `trojan://` / `ss://`）的 URL |
| 优选 IP 列表 | 解锁必填 | `PREFERRED_IP_URL` | 返回 TXT 或 CloudflareST CSV 优选列表的 URL，保留全部有效端口 |
| 自定义 Host 列表 | 选填 | `CUSTOM_HOST_SNI_URL` | 每行一个域名，均匀随机分配并同步更新 SNI 与 Host |
| 订阅转换后端 | 选填 | `SUB_CONVERTER_BACKEND` | 留空时自动优选默认后端；自定义地址失败时自动回退 |
| 订阅转换配置 | 选填 | `SUB_CONVERTER_CONFIG` | Clash / Sing-Box 规则模板链接 |
| 订阅名称 | 选填 | `SUB_NAME` | 客户端显示的订阅名称，默认 `Argo-Hub` |

环境变量仅作为未保存网页配置或留空可选字段时的默认值；点击 **Reset** 可恢复默认设置。

## 节点与订阅

- **导入客户端**：在 **Subs** 页面点击 `QR`、`Copy`、`Open` 或 `Download`。`Open` 可在浏览器中直接预览，`Download` 触发文件下载。
- **自适应订阅**：`auto` 会按客户端自动返回 Clash、Sing-Box 或 Base64 订阅。
- **隐私保护**：调用第三方转换后端时仅发送临时回调令牌与脱敏占位节点（隐藏访问密钥、UUID/密码、路径与域名），返回后再于本地还原。
- **防 DNS 泄露与规则优化**：生成 Clash / Mihomo 与 Sing-Box 1.12+ 订阅时，自动补齐防泄露 FakeIP DNS、Geo 规则与 `no-resolve`，并兼容 `sub.v1.mk` 常用远程规则模板；上游转换异常时在 **Status** 页提供可读的错误提示。
- **协议说明**：Sing-Box 与转换后端暂不支持 `VLESS+XHTTP`，生成 `sing-box` 订阅时会自动跳过；该协议仍保留在 `raw`、`base64` 与 `clash` 中。
- **优选分配**：按优选列表顺序均分给各协议节点。优选地址不少于原始节点时全部替换并按 `-01`、`-02` 递增编号；少于原始节点时随机选中部分节点替换为 `-01`，其余保持原地址与原名称。

## 项目结构

| 路径 | 说明 |
| --- | --- |
| [src/](src/) | 核心源码模块（配置、解析、分配、协议、订阅转换、二维码、图标与界面） |
| [functions/[[path]].js](functions/[[path]].js) | Cloudflare Pages 路由适配入口 |
| [dist/_worker.js](dist/_worker.js) | 单文件 Worker 部署产物（`npm run build` 生成） |
| [build.mjs](build.mjs) | 零依赖构建脚本 |
| [wrangler.toml](wrangler.toml) | Cloudflare Workers 部署配置 |
| [tests/run-tests.mjs](tests/run-tests.mjs) | 单元与集成测试（`npm test`） |

## 问题反馈

遇到配置或订阅问题时，请先在面板 **Status** 页点击 `Check again` 查看状态提示。提交反馈时附上部署方式（Workers / Pages）、问题表现与复现步骤，**提交前请移除 `KEY`、真实节点链接和订阅地址**：[GitHub Issues](https://github.com/Fiatnorm/Argo-Hub/issues)

## 许可证

项目以 [GNU General Public License v3.0](LICENSE) 发布。

## 致谢

- 感谢 [edgetunnel](https://github.com/cmliu/edgetunnel) 提供 KV 持久化、路径鉴权、UA 自适应、Nginx 伪装页及订阅热补丁等参考。
- 感谢 [ArgoX](https://github.com/fscarmen/ArgoX) 与 [sba](https://github.com/fscarmen/sba) 提供协议与实现思路。
- 感谢 **肥羊** 提供 [sub-web-modify](https://github.com/youshandefeiyang/sub-web-modify) 与公共转换后端（`api.v1.mk` / `url.v1.mk`）。

## 免责声明

本项目仅供非营利的学习与技术交流使用。部署与使用须遵守平台条款及所在地适用的法律法规；作者不对使用者的不当行为及其后果承担责任。
