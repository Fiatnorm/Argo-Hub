/**
 * Argo-Hub (AGH) Preferred Node Subscription Generator
 * Cloudflare Workers / Pages entry point.
 */

import {
  APP_ICON_MIME,
  getAppIconDarkBytes,
  getAppIconLightBytes,
} from './assets.js';
import {
  getReadinessState,
  hasKvBinding,
  loadConfig,
  resetConfigInKV,
  saveConfigToKV,
  timingSafeEqualStr,
  validateResolvedConfig,
} from './config.js';
import {
  clearRemoteTextCache,
  fetchRemoteText,
  parseDomainList,
  parsePreferredIPList,
} from './ip-parser.js';
import { allocatePreferredIPs, buildBalancedDomainPool } from './allocator.js';
import {
  base64EncodeUtf8,
  buildNodeUri,
  buildRedactionContext,
  parseRawNodeList,
  redactNode,
} from './protocols.js';
import {
  buildSubscriptionHeaders,
  detectAdaptiveFormat,
  fetchConvertedSubscription,
  resolveAvailableSubconverterBackend,
  verifySubconverterToken,
} from './subconverter.js';
import { generateQRSvg } from './qrcode.js';
import {
  renderNginxDisguise,
  renderSubscriptionPanel,
} from './ui.js';

/**
 * Return EdgeTunnel-style Nginx disguise response for rejected / unauthorized requests.
 */
function unauthorizedResponse() {
  return new Response(renderNginxDisguise(), {
    status: 404,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}

/**
 * Return an HTML panel response with anti-referrer & nosniff security headers
 * so external links never leak the secret `/{KEY}/` URL via `Referer`.
 */
function htmlResponse(html, status = 200) {
  return new Response(html, {
    status,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
      'Referrer-Policy': 'no-referrer',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}

/**
 * Return a plain-text or JSON error response.
 */
function errorResponse(message, status = 400, asJson = false, extra = null) {
  if (asJson) {
    return new Response(
      JSON.stringify({ ok: false, error: message, ...(extra || {}) }, null, 2),
      {
        status,
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Cache-Control': 'no-store',
        },
      }
    );
  }
  return new Response(message, {
    status,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

/**
 * Return a JSON response helper.
 */
function jsonResponse(payload, status = 200) {
  return new Response(JSON.stringify(payload, null, 2), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

/**
 * Format an actionable error message when RAW_NODE_URL content is not raw node URIs.
 */
function formatRawNodeContentError(detectedFormat, skippedCount) {
  const formatHints = {
    html: '检测到 HTML 网页内容（可能填写了面板页或错误页地址）',
    'clash-yaml': '检测到 Clash YAML 配置内容',
    json: '检测到 JSON 内容（如 Sing-Box 配置）',
    base64: '检测到 Base64 编码内容（请填写未编码的原始节点链接源）',
    empty: '返回内容为空',
  };
  const detail = formatHints[detectedFormat] || `未匹配到有效节点 URI（跳过 ${skippedCount} 行）`;
  return `RAW_NODE_URL 返回内容不是有效的 AGS/AGX 原始节点格式：${detail}。仅支持每行一条 vless://、vmess://、trojan:// 或 ss:// 原始节点链接。`;
}

/**
 * Fetch and validate RAW_NODE_URL and optional CUSTOM_HOST_SNI_URL.
 */
async function loadParsedNodesAndDomains(
  config,
  { fetchImpl = fetch, excludeProtocols = [], preferredIpPromise = null } = {}
) {
  const fetches = [
    fetchRemoteText(config.rawNodeUrl, 'RAW_NODE_URL', fetchImpl),
    config.customHostSniUrl
      ? fetchRemoteText(config.customHostSniUrl, 'CUSTOM_HOST_SNI_URL', fetchImpl)
      : Promise.resolve(''),
  ];
  if (preferredIpPromise) fetches.push(preferredIpPromise);

  const [rawNodeText, customDomainText, preferredIpText = ''] = await Promise.all(fetches);

  const parsedNodes = parseRawNodeList(rawNodeText);
  if (parsedNodes.nodes.length === 0) {
    throw new Error(
      formatRawNodeContentError(parsedNodes.detectedFormat, parsedNodes.skippedLines.length)
    );
  }

  const excludedSet = new Set(excludeProtocols);
  const eligibleNodes =
    excludedSet.size > 0
      ? parsedNodes.nodes.filter((n) => !excludedSet.has(n.protocol))
      : parsedNodes.nodes;
  if (eligibleNodes.length === 0) {
    throw new Error(
      `当前原始节点列表不包含目标格式支持的节点（已排除：${[...excludedSet].join('、')}）。Sing-Box 不支持 vless+xhttp，请使用 raw / base64 / clash 或添加 WS 协议节点。`
    );
  }

  const parsedDomains = config.customHostSniUrl
    ? parseDomainList(customDomainText)
    : { domains: [], stats: { validCount: 0 } };

  return { parsedNodes, eligibleNodes, parsedDomains, preferredIpText };
}

/**
 * Fetch RAW_NODE_URL and optional CUSTOM_HOST_SNI_URL and build a deterministic
 * redaction/restoration context for subconverter conversion without exposing secrets.
 * @param {any} rawConfig
 * @param {{ fetchImpl?: typeof fetch, excludeProtocols?: string[] }} [options]
 */
async function loadRedactionContext(
  rawConfig,
  { fetchImpl = fetch, excludeProtocols = [] } = {}
) {
  const config = validateResolvedConfig(rawConfig);
  const { parsedNodes, parsedDomains } = await loadParsedNodesAndDomains(config, {
    fetchImpl,
    excludeProtocols,
  });
  return buildRedactionContext(parsedNodes.nodes, parsedDomains.domains);
}

/**
 * Fetch upstream data, parse preferred IPs (all valid ports 1-65535), allocate to raw nodes,
 * apply balanced SNI/Host replacement, and render final node URI list.
 * @param {any} rawConfig
 * @param {{ fetchImpl?: typeof fetch, rng?: () => number, excludeProtocols?: string[], redact?: boolean }} [options]
 */
export async function generatePreferredNodes(
  rawConfig,
  { fetchImpl = fetch, rng = Math.random, excludeProtocols = [], redact = false } = {}
) {
  const config = validateResolvedConfig(rawConfig);
  const preferredIpPromise = fetchRemoteText(
    config.preferredIpUrl,
    'PREFERRED_IP_URL',
    fetchImpl
  );
  const { parsedNodes, eligibleNodes, parsedDomains, preferredIpText } =
    await loadParsedNodesAndDomains(config, {
      fetchImpl,
      excludeProtocols,
      preferredIpPromise,
    });

  const parsedIps = parsePreferredIPList(preferredIpText, { rng });
  if (parsedIps.entries.length === 0) {
    throw new Error(
      `PREFERRED_IP_URL 未解析到任何有效优选地址（无效行 ${parsedIps.stats.invalidSkipped} 条，请检查格式为 IP/域名 或 IP/域名:端口）`
    );
  }

  const redactionCtx = redact
    ? buildRedactionContext(parsedNodes.nodes, parsedDomains.domains)
    : null;

  const plan = allocatePreferredIPs(eligibleNodes, parsedIps.entries, rng);
  const domainPool = buildBalancedDomainPool(parsedDomains.domains, plan.length, rng);

  const outputProtocolCounts = {
    'vless+ws': 0,
    'vless+xhttp': 0,
    'trojan+ws': 0,
    'vmess+ws': 0,
    'ss+ws': 0,
  };
  const redactedNodeCache = redactionCtx ? new Map() : null;
  const uris = plan.map((item, idx) => {
    const proto = item.node.protocol;
    if (Object.prototype.hasOwnProperty.call(outputProtocolCounts, proto)) {
      outputProtocolCounts[proto] += 1;
    }
    const customDomain = domainPool.length > 0 ? domainPool[idx] : null;
    if (redactionCtx) {
      let redactedNode = redactedNodeCache.get(item.node);
      if (!redactedNode) {
        redactedNode = redactNode(item.node, redactionCtx);
        redactedNodeCache.set(item.node, redactedNode);
      }
      const redactedDomain = customDomain
        ? redactionCtx.domainToPlaceholder.get(customDomain) || customDomain
        : null;
      return buildNodeUri(redactedNode, item.target, item.remark, redactedDomain);
    }
    return buildNodeUri(item.node, item.target, item.remark, customDomain);
  });

  return {
    config,
    uris,
    rawText: uris.join('\n'),
    meta: {
      ok: true,
      kvBound: Boolean(config.kvBound),
      kvHasConfig: Boolean(config.kvHasConfig),
      kvError: config.kvError || '',
      subName: config.subName,
      rawNodeCount: parsedNodes.nodes.length,
      skippedRawLines: parsedNodes.skippedLines.length,
      protocolCounts: parsedNodes.protocolCounts,
      outputProtocolCounts,
      preferredIpCount: parsedIps.entries.length,
      stats: parsedIps.stats,
      customDomainCount: parsedDomains.domains.length,
      outputNodeCount: uris.length,
      subConverterBackend: config.subConverterBackend,
    },
  };
}

/**
 * Constant-time check for path KEY match (checks first path segment safely).
 */
function checkTokenAuth(pathname, key) {
  if (!key) return { ok: false };
  if (pathname === '/robots.txt' || pathname === '/__sub/raw') return { ok: false };

  let decoded;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    return { ok: false };
  }

  if (!decoded.startsWith('/')) return { ok: false };

  if (!key.includes('/')) {
    const rest = decoded.slice(1);
    const slashIdx = rest.indexOf('/');
    const firstSeg = slashIdx === -1 ? rest : rest.slice(0, slashIdx);
    if (!timingSafeEqualStr(firstSeg, key)) {
      return { ok: false };
    }
    const subPath = slashIdx === -1 ? '' : rest.slice(slashIdx + 1);
    return {
      ok: true,
      needsSlashRedirect: slashIdx === -1,
      subPath,
      basePath: `/${encodeURIComponent(key)}/`,
    };
  }

  const candidate = decoded.slice(1, 1 + key.length);
  const nextChar = decoded[1 + key.length];
  if (candidate.length !== key.length || !timingSafeEqualStr(candidate, key)) {
    return { ok: false };
  }
  const encodedBase = `/${key.split('/').map(encodeURIComponent).join('/')}/`;
  if (nextChar === undefined) {
    return { ok: true, subPath: '', needsSlashRedirect: true, basePath: encodedBase };
  }
  if (nextChar === '/') {
    return {
      ok: true,
      subPath: decoded.slice(key.length + 2),
      needsSlashRedirect: false,
      basePath: encodedBase,
    };
  }
  return { ok: false };
}

/**
 * Determine whether the incoming request expects inline browser display for YAML/JSON.
 */
function isBrowserNavigation(request) {
  const accept = (request.headers.get('Accept') || '').toLowerCase();
  return accept.includes('text/html');
}

/**
 * Produce HTTP Response for a given subscription format.
 * Matches AGS/AGX behavior:
 * - Normal / "打开" requests serve `Content-Disposition: inline` so the browser renders text.
 * - Explicit `?download=1` requests serve `Content-Disposition: attachment` to download a file.
 */
async function handleSubscriptionRoute({
  format,
  request,
  url,
  config,
  basePath,
  fetchImpl = fetch,
}) {
  const webPageUrl = `${url.origin}${basePath}`;
  const downloadParam = url.searchParams.get('download');
  const isDownload = downloadParam === '1' || downloadParam === 'true';
  const browserView = !isDownload && isBrowserNavigation(request);

  if (format === 'clash' || format === 'sing-box') {
    const target = format === 'clash' ? 'clash' : 'singbox';
    const validated = validateResolvedConfig(config);
    const excludeProtocols = target === 'singbox' ? ['vless+xhttp'] : [];
    const redactionCtx = await loadRedactionContext(validated, {
      fetchImpl,
      excludeProtocols,
    });
    const result = await fetchConvertedSubscription({
      origin: url.origin,
      target,
      config: validated,
      redactionCtx,
      fetchImpl,
    });
    const contentType = browserView
      ? 'text/plain; charset=utf-8'
      : format === 'clash'
        ? 'text/yaml; charset=utf-8'
        : 'application/json; charset=utf-8';
    const headers = buildSubscriptionHeaders({
      subName: validated.subName,
      contentType,
      filename: format === 'clash' ? 'clash.yaml' : 'sing-box.json',
      download: isDownload,
      webPageUrl,
    });
    headers.set('X-Subconverter-Backend', result.backend);
    if (result.usedFallback) {
      headers.set('X-Subconverter-Fallback', '1');
    }
    if (result.usedConfigFallback) {
      headers.set('X-Subconverter-Config-Fallback', '1');
    }
    return new Response(result.content, { status: 200, headers });
  }

  const generated = await generatePreferredNodes(config, { fetchImpl });

  if (format === 'raw') {
    const headers = buildSubscriptionHeaders({
      subName: generated.config.subName,
      contentType: 'text/plain; charset=utf-8',
      filename: 'raw.txt',
      download: isDownload,
      webPageUrl,
    });
    return new Response(generated.rawText, { status: 200, headers });
  }

  // Default / base64
  const b64 = base64EncodeUtf8(generated.rawText);
  const headers = buildSubscriptionHeaders({
    subName: generated.config.subName,
    contentType: 'text/plain; charset=utf-8',
    filename: 'base64.txt',
    download: isDownload,
    webPageUrl,
  });
  return new Response(b64, { status: 200, headers });
}

/**
 * Strip sensitive internal fields before exposing config to the authenticated UI API.
 */
function serializePublicConfig(config) {
  return {
    rawNodeUrl: config.rawNodeUrl,
    preferredIpUrl: config.preferredIpUrl,
    customHostSniUrl: config.customHostSniUrl,
    subConverterBackend: config.subConverterBackend,
    subConverterConfig: config.subConverterConfig,
    subName: config.subName,
  };
}

/**
 * Build a clear startup error message when KEY and/or KV are missing.
 */
function formatMissingStartupError(readiness) {
  const missing = [];
  if (readiness.missingKey) missing.push('KEY');
  if (readiness.missingKv) missing.push('KV');
  return `请先在 Cloudflare 后台配置：${missing.join('、')}。`;
}

/**
 * Build a clear error message when RAW_NODE_URL and/or PREFERRED_IP_URL are missing or invalid.
 */
function formatMissingRequiredConfigError(readiness) {
  const missing = [];
  if (readiness.missingRawNodeUrl) missing.push('原始节点订阅');
  if (readiness.missingPreferredIpUrl) missing.push('优选 IP 列表');
  return `请先在 Config 中填写并保存：${missing.join('、')}。`;
}

/**
 * Create a request handler with injectable `fetchImpl` for unit/integration testing.
 */
export function createWorkerHandler({ fetchImpl = fetch } = {}) {
  return async function handleRequest(request, env = {}) {
    const url = new URL(request.url);
    const pathname = url.pathname;

    if (pathname === '/robots.txt') {
      return new Response('User-agent: *\nDisallow: /\n', {
        status: 200,
        headers: { 'Content-Type': 'text/plain; charset=utf-8' },
      });
    }

    const config = await loadConfig(env);
    const readiness = getReadinessState(config);

    // Both KEY and KV are required to start the project.
    // When either is missing, lock the UI on the Status view (Config & Subs grayed out)
    // and never expose KEY or secret details.
    if (readiness.startupLocked) {
      const accept = (request.headers.get('Accept') || '').toLowerCase();
      const expectsJson =
        (accept.includes('application/json') && !accept.includes('text/html')) ||
        pathname.includes('/api/');
      if (expectsJson) {
        return errorResponse(formatMissingStartupError(readiness), 503, true, {
          kvBound: Boolean(config.kvBound),
          missingKey: readiness.missingKey,
          missingKv: readiness.missingKv,
          startupLocked: true,
          subsUnlocked: false,
        });
      }
      const html = renderSubscriptionPanel({
        basePath: '/',
        config,
        startupLocked: true,
        missingKey: readiness.missingKey,
        missingKv: readiness.missingKv,
        missingRawNodeUrl: true,
        missingPreferredIpUrl: true,
        subsUnlocked: false,
      });
      return htmlResponse(html, 503);
    }

    // Internal callback endpoint used ONLY by subconverter backend with daily rotating HMAC token
    if (pathname === '/__sub/raw') {
      const scToken = url.searchParams.get('sc_token') || '';
      const valid = await verifySubconverterToken(config.key, scToken);
      if (!valid) {
        return unauthorizedResponse();
      }
      if (!readiness.subsUnlocked) {
        return errorResponse(formatMissingRequiredConfigError(readiness), 400);
      }
      const targetParam = (url.searchParams.get('target') || '').toLowerCase();
      const redactParam = url.searchParams.get('redact');
      const shouldRedact = redactParam === '1' || redactParam === 'true';
      const excludeProtocols =
        targetParam === 'singbox' || targetParam === 'sing-box'
          ? ['vless+xhttp']
          : [];
      try {
        const generated = await generatePreferredNodes(config, {
          fetchImpl,
          excludeProtocols,
          redact: shouldRedact,
        });
        return new Response(generated.rawText, {
          status: 200,
          headers: {
            'Content-Type': 'text/plain; charset=utf-8',
            'Cache-Control': 'no-store',
          },
        });
      } catch (err) {
        const msg = err?.message || '生成订阅失败';
        return errorResponse(msg, msg.includes('不包含目标格式支持') ? 400 : 502);
      }
    }

    // Strict path KEY authentication — all other routes return EdgeTunnel-style Nginx disguise
    const auth = checkTokenAuth(pathname, config.key);
    if (!auth.ok) {
      return unauthorizedResponse();
    }

    if (auth.needsSlashRedirect) {
      return Response.redirect(`${url.origin}${auth.basePath}${url.search}`, 302);
    }

    const subPath = auth.subPath.toLowerCase();

    // Static PNG brand icons & favicons (light icon for light backgrounds, dark icon for dark backgrounds)
    if (
      subPath === 'favicon.png' ||
      subPath === 'favicon.ico' ||
      subPath === 'logo.png' ||
      subPath === 'logo-light.png'
    ) {
      return new Response(getAppIconLightBytes(), {
        status: 200,
        headers: {
          'Content-Type': APP_ICON_MIME,
          'Cache-Control': 'public, max-age=86400',
        },
      });
    }
    if (subPath === 'favicon-dark.png' || subPath === 'logo-dark.png') {
      return new Response(getAppIconDarkBytes(), {
        status: 200,
        headers: {
          'Content-Type': APP_ICON_MIME,
          'Cache-Control': 'public, max-age=86400',
        },
      });
    }

    // Dynamic QR code SVG endpoint (supports ?target=auto|raw|base64|clash|sing-box)
    if (subPath === 'auto-qr.svg') {
      if (!readiness.subsUnlocked) {
        return errorResponse(formatMissingRequiredConfigError(readiness), 400);
      }
      const allowedTargets = new Set(['auto', 'raw', 'base64', 'clash', 'sing-box', 'singbox']);
      const requestedTarget = (url.searchParams.get('target') || 'auto').toLowerCase();
      const target = allowedTargets.has(requestedTarget)
        ? requestedTarget === 'singbox'
          ? 'sing-box'
          : requestedTarget
        : 'auto';

      const targetUrl = `${url.origin}${auth.basePath}${target}`;

      try {
        const svg = generateQRSvg(targetUrl, { margin: 4 });
        return new Response(svg, {
          status: 200,
          headers: {
            'Content-Type': 'image/svg+xml; charset=utf-8',
            'Cache-Control': 'private, max-age=3600',
          },
        });
      } catch (err) {
        return errorResponse(err?.message || '二维码生成失败', 400);
      }
    }

    // Subscription Center HTML UI
    if (subPath === '' || subPath === 'index.html') {
      const qrSvgs = {};
      if (readiness.subsUnlocked) {
        for (const r of ['raw', 'auto', 'base64', 'clash', 'sing-box']) {
          try {
            qrSvgs[r] = generateQRSvg(`${url.origin}${auth.basePath}${r}`, { margin: 4 });
          } catch {}
        }
      }
      const html = renderSubscriptionPanel({
        basePath: auth.basePath,
        config,
        startupLocked: false,
        missingKey: false,
        missingKv: false,
        missingRawNodeUrl: readiness.missingRawNodeUrl,
        missingPreferredIpUrl: readiness.missingPreferredIpUrl,
        subsUnlocked: readiness.subsUnlocked,
        qrSvgs,
      });
      return htmlResponse(html, 200);
    }

    // KV Config GET / POST API
    if (subPath === 'api/config') {
      if (request.method === 'GET') {
        return jsonResponse({
          ok: true,
          kvBound: config.kvBound,
          kvHasConfig: config.kvHasConfig,
          kvError: config.kvError || '',
          ...readiness,
          config: serializePublicConfig(config),
          defaults: config.defaults,
        });
      }
      if (request.method === 'POST') {
        if (!hasKvBinding(env)) {
          return errorResponse(
            '未绑定 Cloudflare KV 命名空间（绑定名称必须为 KV），无法保存配置。',
            503,
            true,
            { kvBound: false, startupLocked: true, subsUnlocked: false }
          );
        }
        try {
          const body = await request.json();
          const updated = await saveConfigToKV(env, body);
          clearRemoteTextCache(fetchImpl);
          const updatedReadiness = getReadinessState(updated);
          return jsonResponse({
            ok: true,
            saved: true,
            kvBound: true,
            kvHasConfig: true,
            ...updatedReadiness,
            config: serializePublicConfig(updated),
            defaults: updated.defaults,
          });
        } catch (err) {
          return errorResponse(err?.message || '保存配置失败', 400, true, { kvBound: true });
        }
      }
      return errorResponse('Method Not Allowed', 405, true);
    }

    // KV Config Reset API
    if (subPath === 'api/config/reset') {
      if (request.method !== 'POST') {
        return errorResponse('Method Not Allowed', 405, true);
      }
      if (!hasKvBinding(env)) {
        return errorResponse(
          '未绑定 Cloudflare KV 命名空间（绑定名称必须为 KV），无法重置配置。',
          503,
          true,
          { kvBound: false, startupLocked: true, subsUnlocked: false }
        );
      }
      try {
        const reset = await resetConfigInKV(env);
        clearRemoteTextCache(fetchImpl);
        const resetReadiness = getReadinessState(reset);
        return jsonResponse({
          ok: true,
          kvBound: true,
          kvHasConfig: false,
          ...resetReadiness,
          config: serializePublicConfig(reset),
          defaults: reset.defaults,
        });
      } catch (err) {
        return errorResponse(err?.message || '重置配置失败', 500, true);
      }
    }

    // Subconverter backend health check API
    if (subPath === 'api/check-backend') {
      const requested = url.searchParams.get('backend') || config.subConverterBackend;
      const result = await resolveAvailableSubconverterBackend(requested, { fetchImpl });
      return jsonResponse({ ok: result.ok, ...result });
    }

    // Metadata endpoint for Status Health Check view
    if (subPath === 'api/meta') {
      const backendCheckPromise = resolveAvailableSubconverterBackend(
        config.subConverterBackend,
        { fetchImpl }
      );
      if (!readiness.subsUnlocked) {
        const backendCheck = await backendCheckPromise;
        return errorResponse(formatMissingRequiredConfigError(readiness), 400, true, {
          kvBound: config.kvBound,
          kvHasConfig: config.kvHasConfig,
          kvError: config.kvError || '',
          ...readiness,
          backendCheck,
        });
      }
      try {
        const [generated, backendCheck] = await Promise.all([
          generatePreferredNodes(config, { fetchImpl }),
          backendCheckPromise,
        ]);
        return jsonResponse({
          ...generated.meta,
          ...readiness,
          backendCheck,
        });
      } catch (err) {
        const backendCheck = await backendCheckPromise;
        return errorResponse(err?.message || '配置校验或获取失败', 400, true, {
          kvBound: config.kvBound,
          kvHasConfig: config.kvHasConfig,
          kvError: config.kvError || '',
          ...readiness,
          backendCheck,
        });
      }
    }

    // The 5 subscription endpoints (gated on RAW_NODE_URL + PREFERRED_IP_URL)
    const subRouteFormats = {
      raw: 'raw',
      base64: 'base64',
      clash: 'clash',
      'sing-box': 'sing-box',
      singbox: 'sing-box',
      auto: 'auto',
    };
    const matchedSubRoute = Object.prototype.hasOwnProperty.call(subRouteFormats, subPath)
      ? subRouteFormats[subPath]
      : null;
    if (matchedSubRoute) {
      if (!readiness.subsUnlocked) {
        return errorResponse(formatMissingRequiredConfigError(readiness), 400);
      }
      try {
        const format =
          matchedSubRoute === 'auto'
            ? detectAdaptiveFormat(request.headers.get('User-Agent') || '', request.headers)
            : matchedSubRoute;
        return await handleSubscriptionRoute({
          format,
          request,
          url,
          config,
          basePath: auth.basePath,
          fetchImpl,
        });
      } catch (err) {
        const msg = err?.message || '生成订阅失败';
        const isValidation =
          !msg.startsWith('调用订阅转换后端全部失败') &&
          /未配置|仅接受|不是合法|仅允许|仅支持|不是有效的|未解析到|不包含目标格式支持/.test(
            msg
          );
        return errorResponse(msg, isValidation ? 400 : 502);
      }
    }

    return unauthorizedResponse();
  };
}

export default {
  fetch: createWorkerHandler(),
};
