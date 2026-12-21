/**
 * Subscription conversion, backend availability probing with fallback
 * (`https://api.v1.mk` & `https://url.v1.mk`), User-Agent adaptive detection
 * with subconverter anti-loop protection, EdgeTunnel-inspired daily rotating HMAC
 * token for subconverter callbacks, credential redaction/restoration,
 * Clash & Sing-Box 1.12+ config hot-patching, and AGS/AGX-aligned response headers.
 */

import {
  DEFAULT_SUB_CONVERTER_BACKENDS,
  DEFAULTS,
  normalizeBackendUrl,
  timingSafeEqualStr,
} from './config.js';
import {
  base64EncodeUtf8,
  restoreRedactedJsonValue,
  restoreRedactedString,
} from './protocols.js';

const SUBCONVERTER_TEXT_ENCODER = new TextEncoder();

/**
 * Compute HMAC-SHA256 hex digest using Web Crypto API.
 */
async function hmacSha256Hex(secret, message) {
  const key = await crypto.subtle.importKey(
    'raw',
    SUBCONVERTER_TEXT_ENCODER.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, SUBCONVERTER_TEXT_ENCODER.encode(message));
  const bytes = new Uint8Array(sig);
  let hex = '';
  for (let i = 0; i < bytes.length; i++) {
    hex += bytes[i].toString(16).padStart(2, '0');
  }
  return hex.slice(0, 32);
}

/**
 * Generate a daily rotating token for subconverter callback requests,
 * so the real KEY is never leaked to third-party subconverter backends.
 * @param {string} key
 * @param {number} [dayOffset]
 */
export async function generateSubconverterToken(key, dayOffset = 0) {
  const dayNumber = Math.floor(Date.now() / 86400000) + dayOffset;
  return hmacSha256Hex(key, `sc-callback-v1:${dayNumber}`);
}

/**
 * Verify a subconverter callback token against today's and yesterday's rotating keys.
 * @param {string} key
 * @param {string} candidate
 */
export async function verifySubconverterToken(key, candidate) {
  if (!key || !candidate) return false;
  const [today, yesterday] = await Promise.all([
    generateSubconverterToken(key, 0),
    generateSubconverterToken(key, -1),
  ]);
  return timingSafeEqualStr(candidate, today) || timingSafeEqualStr(candidate, yesterday);
}

/**
 * Read a request header case-insensitively from a `Headers` instance or plain object.
 * @param {Headers | Record<string, string> | null | undefined} headers
 * @param {string} name
 * @returns {string}
 */
function readHeaderValue(headers, name) {
  if (!headers) return '';
  if (typeof headers.get === 'function') {
    return headers.get(name) || '';
  }
  const lower = name.toLowerCase();
  for (const [k, v] of Object.entries(headers)) {
    if (k.toLowerCase() === lower) {
      return String(v ?? '');
    }
  }
  return '';
}

/**
 * Detect whether the incoming request originates from a subconverter backend,
 * so `/auto` returns raw/base64 nodes instead of looping back into conversion.
 * @param {string} [userAgent]
 * @param {Headers | Record<string, string> | null} [headers]
 * @returns {boolean}
 */
export function isSubconverterClientRequest(userAgent = '', headers = null) {
  const ua = String(userAgent || '').toLowerCase();
  if (ua.includes('subconverter') || ua.includes('cf-workers-sub')) {
    return true;
  }
  if (
    readHeaderValue(headers, 'subconverter-request') ||
    readHeaderValue(headers, 'subconverter-version')
  ) {
    return true;
  }
  return false;
}

/**
 * Detect desired subscription format from User-Agent / headers (inspired by EdgeTunnel).
 * Returns 'clash' | 'sing-box' | 'base64'.
 * @param {string} [userAgent]
 * @param {Headers | Record<string, string> | null} [headers]
 */
export function detectAdaptiveFormat(userAgent = '', headers = null) {
  if (isSubconverterClientRequest(userAgent, headers)) {
    return 'base64';
  }

  const ua = String(userAgent || '').toLowerCase();

  if (
    ua.includes('clash') ||
    ua.includes('meta') ||
    ua.includes('mihomo') ||
    ua.includes('stash')
  ) {
    return 'clash';
  }

  if (
    ua.includes('sing-box') ||
    ua.includes('singbox') ||
    ua.includes('sfa') ||
    ua.includes('sfi') ||
    ua.includes('sfm') ||
    ua.includes('husi') ||
    ua.includes('nekobox')
  ) {
    return 'sing-box';
  }

  return 'base64';
}

/**
 * Build deduplicated subconverter backend candidate list in priority order:
 * configured backend first, then fallback backends (`api.v1.mk`, `url.v1.mk`).
 */
export function getSubconverterCandidates(preferredBackend) {
  const seen = new Set();
  const candidates = [];
  for (const raw of [preferredBackend, ...DEFAULT_SUB_CONVERTER_BACKENDS]) {
    const normalized = normalizeBackendUrl(raw);
    if (!normalized) continue;
    try {
      const parsed = new URL(normalized);
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') continue;
    } catch {
      continue;
    }
    const key = normalized.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      candidates.push(normalized);
    }
  }
  return candidates;
}

/**
 * Probe a single subconverter backend via `/version` endpoint.
 * @param {string} backend
 * @param {{ fetchImpl?: typeof fetch, timeoutMs?: number }} [options]
 */
export async function checkSubconverterBackend(
  backend,
  { fetchImpl = fetch, timeoutMs = DEFAULTS.BACKEND_CHECK_TIMEOUT_MS } = {}
) {
  const normalized = normalizeBackendUrl(backend);
  if (!normalized) {
    return {
      backend: '',
      ok: false,
      status: 0,
      latencyMs: 0,
      version: '',
      error: '后端地址为空',
    };
  }
  const start = Date.now();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetchImpl(`${normalized}/version`, {
      method: 'GET',
      headers: {
        'User-Agent': 'Subconverter-Check Argo-Hub/1.0',
        Accept: 'text/plain, */*',
      },
      signal: controller.signal,
    });
    if (!response.ok) {
      response.body?.cancel?.().catch(() => {});
      return {
        backend: normalized,
        ok: false,
        status: response.status,
        latencyMs: Date.now() - start,
        version: '',
        error: `HTTP ${response.status}`,
      };
    }

    const text = (await response.text()).trim();
    const latencyMs = Date.now() - start;

    if (!text || /^<!doctype\s+html/i.test(text) || /^<html[\s>]/i.test(text)) {
      return {
        backend: normalized,
        ok: false,
        status: response.status,
        latencyMs,
        version: '',
        error: '返回非 subconverter 响应',
      };
    }

    return {
      backend: normalized,
      ok: true,
      status: response.status,
      latencyMs,
      version: text.slice(0, 80),
      error: '',
    };
  } catch (err) {
    const latencyMs = Date.now() - start;
    const reason =
      err && err.name === 'AbortError'
        ? `超时 (${timeoutMs}ms)`
        : err?.message || String(err);
    return {
      backend: normalized,
      ok: false,
      status: 0,
      latencyMs,
      version: '',
      error: reason,
    };
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Probe candidate subconverter backends and select an available one:
 * - If `preferredBackend` is provided: probe it first. Use it if healthy; only when it fails
 *   probe the default fallback backends (`https://api.v1.mk`, `https://url.v1.mk`) in parallel
 *   and pick the lowest-latency healthy one (`usedFallback: true`).
 * - If `preferredBackend` is empty: probe all default fallback backends in parallel and pick
 *   the lowest-latency healthy one (`usedFallback: false`).
 * @param {string} preferredBackend
 * @param {{ fetchImpl?: typeof fetch, timeoutMs?: number }} [options]
 */
export async function resolveAvailableSubconverterBackend(
  preferredBackend,
  { fetchImpl = fetch, timeoutMs = DEFAULTS.BACKEND_CHECK_TIMEOUT_MS } = {}
) {
  const normalizedPreferred = normalizeBackendUrl(preferredBackend);
  const candidates = getSubconverterCandidates(normalizedPreferred);
  const checks = [];

  if (normalizedPreferred && candidates.length > 0 && candidates[0] === normalizedPreferred) {
    const firstResult = await checkSubconverterBackend(normalizedPreferred, { fetchImpl, timeoutMs });
    checks.push(firstResult);
    if (firstResult.ok) {
      return {
        backend: normalizedPreferred,
        ok: true,
        usedFallback: false,
        preferredBackend: normalizedPreferred,
        checks,
      };
    }
  }

  const fallbackCandidates = normalizedPreferred
    ? candidates.filter((c) => c !== normalizedPreferred)
    : candidates;

  const fallbackResults = await Promise.all(
    fallbackCandidates.map((candidate) =>
      checkSubconverterBackend(candidate, { fetchImpl, timeoutMs })
    )
  );
  checks.push(...fallbackResults);

  const healthyFallbacks = fallbackResults
    .filter((r) => r.ok)
    .sort((a, b) => a.latencyMs - b.latencyMs);

  if (healthyFallbacks.length > 0) {
    const chosen = healthyFallbacks[0].backend;
    return {
      backend: chosen,
      ok: true,
      usedFallback: Boolean(normalizedPreferred && chosen !== normalizedPreferred),
      preferredBackend: normalizedPreferred || chosen,
      checks,
    };
  }

  // None passed /version probe; return preferred/first candidate so caller can still attempt /sub or report error.
  const fallbackFirst = candidates[0] || DEFAULT_SUB_CONVERTER_BACKENDS[0];
  return {
    backend: fallbackFirst,
    ok: false,
    usedFallback: false,
    preferredBackend: normalizedPreferred || fallbackFirst,
    checks,
  };
}

/**
 * Build standard subscription response headers aligned with AGS & AGX.
 * - Default (`download = false`): serves `Content-Disposition: inline` so clicking "打开"
 *   displays the node list / YAML / JSON directly in the browser instead of downloading.
 * - Explicit download (`download = true`): sets `Content-Disposition: attachment`.
 * @param {{
 *   subName?: string,
 *   contentType?: string,
 *   filename?: string | null,
 *   download?: boolean,
 *   webPageUrl?: string | null,
 * }} [options]
 */
export function buildSubscriptionHeaders({
  subName = DEFAULTS.SUB_NAME,
  contentType = 'text/plain; charset=utf-8',
  filename = null,
  download = false,
  webPageUrl = null,
} = {}) {
  const safeName = (subName || DEFAULTS.SUB_NAME).trim() || DEFAULTS.SUB_NAME;
  const headers = new Headers({
    'Content-Type': contentType,
    'Cache-Control': 'no-store, no-cache, must-revalidate',
    Pragma: 'no-cache',
    'X-Content-Type-Options': 'nosniff',
    'Profile-Update-Interval': DEFAULTS.UPDATE_INTERVAL_HOURS,
    'profile-title': `base64:${base64EncodeUtf8(safeName)}`,
  });

  const ext =
    filename && filename.includes('.')
      ? filename.slice(filename.lastIndexOf('.'))
      : '';
  const displayName =
    ext && !safeName.toLowerCase().endsWith(ext.toLowerCase())
      ? `${safeName}${ext}`
      : safeName;
  const encoded = encodeURIComponent(displayName);
  const asciiName = displayName.replace(/[^\x20-\x7E]|["\\]/g, '_') || 'sub';

  if (download) {
    headers.set(
      'Content-Disposition',
      `attachment; filename="${asciiName}"; filename*=UTF-8''${encoded}`
    );
  } else {
    headers.set(
      'Content-Disposition',
      `inline; filename="${asciiName}"; filename*=UTF-8''${encoded}`
    );
  }

  if (webPageUrl) {
    headers.set('Profile-web-page-url', webPageUrl);
  }

  return headers;
}

/**
 * Build the subconverter backend request URL.
 * Uses internal callback endpoint `/__sub/raw?sc_token=...&redact=1`
 * so third-party conversion backends never receive the real `KEY` or node credentials.
 * For `singbox`, appends `&target=singbox` so `/__sub/raw` excludes
 * Sing-Box-unsupported `vless+xhttp` nodes (aligned with AGX).
 * @param {{
 *   origin: string,
 *   target: string,
 *   config: any,
 *   backendOverride?: string | null,
 *   configOverride?: string | null,
 *   redact?: boolean,
 * }} options
 */
export async function buildSubconverterUrl({
  origin,
  target, // 'clash' | 'singbox'
  config,
  backendOverride = null,
  configOverride = null,
  redact = true,
}) {
  const scToken = await generateSubconverterToken(config.key, 0);
  const cbQuery = new URLSearchParams({ sc_token: scToken });
  if (target === 'singbox') {
    cbQuery.set('target', 'singbox');
  }
  if (redact) {
    cbQuery.set('redact', '1');
  }
  const sourceUrl = `${origin}/__sub/raw?${cbQuery.toString()}`;
  const backend =
    normalizeBackendUrl(backendOverride || config.subConverterBackend) ||
    DEFAULT_SUB_CONVERTER_BACKENDS[0];

  const query = new URLSearchParams({
    target,
    url: sourceUrl,
    config: configOverride || config.subConverterConfig,
    emoji: 'true',
    udp: 'true',
    list: 'false',
    tfo: 'false',
    scv: 'false',
    fdn: 'false',
    sort: 'false',
    expand: 'true',
    new_name: 'true',
  });

  return `${backend}/sub?${query.toString()}`;
}

const CLASH_BASE_DNS_BLOCK = `dns:
  enable: true
  default-nameserver:
    - 223.5.5.5
    - 119.29.29.29
    - 114.114.114.114
  use-hosts: true
  nameserver:
    - https://sm2.doh.pub/dns-query
    - https://dns.alidns.com/dns-query
  fallback:
    - 8.8.4.4
    - 208.67.220.220
  fallback-filter:
    geoip: true
    geoip-code: CN
    ipcidr:
      - 240.0.0.0/4
      - 127.0.0.1/32
      - 0.0.0.0/32
    domain:
      - '+.google.com'
      - '+.facebook.com'
      - '+.youtube.com'
`;

/**
 * Patch Clash YAML output from subconverter (adapted from EdgeTunnel's
 * `Clash订阅配置文件热补丁`):
 * - Normalizes `mode: Rule` to lowercase `mode: rule`
 * - Injects a standard base `dns:` block when missing
 *
 * Intentionally omits EdgeTunnel-specific per-UUID `ech-opts` / `grpc-user-agent`
 * node mutations so AGH preserves original node parameters verbatim.
 * @param {string} rawYaml
 * @returns {string}
 */
export function patchClashConfig(rawYaml) {
  let clashYaml = String(rawYaml ?? '')
    .replace(/^\uFEFF/, '')
    .replace(/^mode:\s*Rule\b/gm, 'mode: rule');
  if (!/^dns:\s*(?:\r?\n|$)/m.test(clashYaml)) {
    clashYaml = CLASH_BASE_DNS_BLOCK + clashYaml;
  }
  return clashYaml;
}

/**
 * Validate that a Clash subconverter response looks like Clash YAML (not an HTML error page
 * or plain error text returned with HTTP 200).
 * @param {string} body
 */
function validateClashResponseBody(body) {
  const trimmed = String(body || '').trim();
  if (/^<!doctype\s+html/i.test(trimmed) || /^<html[\s>]/i.test(trimmed)) {
    throw new Error('返回了 HTML 网页而非 Clash YAML');
  }
  if (!/^proxies\s*:/m.test(trimmed)) {
    throw new Error('返回内容不是有效的 Clash YAML（缺少 proxies 段）');
  }
}

/**
 * Detect whether a subconverter error indicates a proxy-group incompatibility with Sing-Box
 * (for example `ACL4SSR_Online_Mini_MultiMode.ini` using fallback/load-balance on v1.mk).
 */
function isSingboxConfigIncompatError(message = '') {
  const lower = String(message).toLowerCase();
  return (
    lower.includes('proxy-group type has no equivalent') ||
    lower.includes('no equivalent selector or urltest')
  );
}

/**
 * Patch legacy subconverter Sing-Box JSON output for Sing-Box 1.12+ compatibility
 * (adapted from EdgeTunnel's `Singbox订阅配置文件热补丁`):
 * - Migrates `geoip`, `source_geoip`, and `geosite` rules to remote binary `rule_set` (.srs)
 *   and enables `experimental.cache_file.enabled`
 * - Migrates TUN inbound legacy fields (`inet4_*`/`inet6_*`, `sniff`, `domain_strategy`)
 * - Adds `action: 'route'` to legacy route/DNS rules
 * - Migrates legacy DNS server `address` formats, `rcode://` servers, `fakeip`,
 *   `address_resolver`/`address_strategy`, and pure `outbound: 'any'` DNS rules
 * - Drops removed keys (`dns.fakeip`, `dns.independent_cache`, `route.geoip`, `route.geosite`,
 *   and `detour: 'DIRECT'`)
 * - Ensures a `REJECT` block outbound exists when referenced
 *
 * Intentionally omits EdgeTunnel-specific UUID/ECH/Fingerprint node mutation so AGH preserves
 * original node parameters verbatim.
 */
export function patchSingboxConfig(rawJson) {
  let config;
  try {
    config = JSON.parse(rawJson);
  } catch {
    return rawJson;
  }
  if (!config || typeof config !== 'object' || Array.isArray(config)) {
    return rawJson;
  }

  const patched = patchSingboxConfigObject(config);
  return patched ? JSON.stringify(patched, null, 2) : rawJson;
}

/**
 * In-place Sing-Box 1.12+ config hot-patcher operating on an already-parsed object.
 * Returns the mutated object on success, or `null` if an unexpected error occurs.
 */
function patchSingboxConfigObject(config) {
  try {
    const toArray = (value) =>
      value === undefined || value === null ? [] : Array.isArray(value) ? value : [value];
    const ensureRoute = () => {
      config.route =
        config.route && typeof config.route === 'object' ? config.route : {};
      return config.route;
    };
    const getDnsRuleServer = (rule) =>
      rule &&
      typeof rule === 'object' &&
      !Array.isArray(rule) &&
      typeof rule.server === 'string'
        ? rule.server
        : null;

    const addRuleSet = (type, code) => {
      if (!code || typeof code !== 'string') return null;
      const route = ensureRoute();
      const tag = `${type}-${code}`;
      const ruleSet = toArray(route.rule_set);
      if (!ruleSet.some((item) => item?.tag === tag)) {
        const legacyOptions = type === 'geoip' ? route.geoip : route.geosite;
        ruleSet.push({
          tag,
          type: 'remote',
          format: 'binary',
          url: `https://raw.githubusercontent.com/SagerNet/sing-${type}/rule-set/${tag}.srs`,
          ...(legacyOptions?.download_detour
            ? { download_detour: legacyOptions.download_detour }
            : {}),
        });
        config.experimental =
          config.experimental && typeof config.experimental === 'object'
            ? config.experimental
            : {};
        config.experimental.cache_file =
          config.experimental.cache_file &&
          typeof config.experimental.cache_file === 'object'
            ? config.experimental.cache_file
            : {};
        config.experimental.cache_file.enabled ??= true;
      }
      route.rule_set = ruleSet;
      return tag;
    };

    const migrateRuleSetFields = (rule) => {
      if (!rule || typeof rule !== 'object' || Array.isArray(rule)) return rule;
      if (rule.type === 'logical' && Array.isArray(rule.rules)) {
        rule.rules = rule.rules.map(migrateRuleSetFields);
        return rule;
      }
      const tags = [];
      for (const geoip of toArray(rule.geoip)) {
        if (typeof geoip !== 'string') continue;
        if (geoip.toLowerCase() === 'private') {
          rule.ip_is_private = true;
        } else {
          tags.push(addRuleSet('geoip', geoip));
        }
      }
      for (const sourceGeoip of toArray(rule.source_geoip)) {
        if (typeof sourceGeoip !== 'string') continue;
        tags.push(addRuleSet('geoip', sourceGeoip));
        rule.rule_set_ip_cidr_match_source = true;
      }
      for (const geosite of toArray(rule.geosite)) {
        if (typeof geosite === 'string') {
          tags.push(addRuleSet('geosite', geosite));
        }
      }
      if (tags.length) {
        rule.rule_set = [...new Set([...toArray(rule.rule_set), ...tags].filter(Boolean))];
      }
      delete rule.geoip;
      delete rule.source_geoip;
      delete rule.geosite;
      return rule;
    };

    const migrateDnsRule = (rule, rcodeServerMap) => {
      rule = migrateRuleSetFields(rule);
      if (!rule || typeof rule !== 'object' || Array.isArray(rule)) return rule;
      if (rule.type === 'logical' && Array.isArray(rule.rules)) {
        rule.rules = rule.rules.map((childRule) =>
          migrateDnsRule(childRule, rcodeServerMap)
        );
        return rule;
      }
      const serverTag = getDnsRuleServer(rule);
      if (serverTag && rcodeServerMap.has(serverTag)) {
        for (const key of [
          'server',
          'strategy',
          'disable_cache',
          'rewrite_ttl',
          'client_subnet',
          'timeout',
        ]) {
          delete rule[key];
        }
        rule.action = 'predefined';
        rule.rcode = rcodeServerMap.get(serverTag);
      } else if (serverTag && !rule.action) {
        rule.action = 'route';
      }
      return rule;
    };

    // Migrate TUN inbound legacy options
    if (Array.isArray(config.inbounds)) {
      for (const inbound of config.inbounds) {
        if (!inbound || typeof inbound !== 'object' || inbound.type !== 'tun') continue;
        for (const migration of [
          { targetKey: 'address', sourceKeys: ['inet4_address', 'inet6_address'] },
          {
            targetKey: 'route_address',
            sourceKeys: ['inet4_route_address', 'inet6_route_address'],
          },
          {
            targetKey: 'route_exclude_address',
            sourceKeys: ['inet4_route_exclude_address', 'inet6_route_exclude_address'],
          },
        ]) {
          const values = toArray(inbound[migration.targetKey]);
          for (const sourceKey of migration.sourceKeys) {
            values.push(...toArray(inbound[sourceKey]));
          }
          if (values.length) {
            inbound[migration.targetKey] = [...new Set(values)];
          }
          for (const sourceKey of migration.sourceKeys) {
            delete inbound[sourceKey];
          }
        }
        if (inbound.tag) {
          const addedRules = [];
          if (inbound.domain_strategy) {
            addedRules.push({
              inbound: inbound.tag,
              action: 'resolve',
              strategy: inbound.domain_strategy,
            });
          }
          if (inbound.sniff) {
            const sniffRule = { inbound: inbound.tag, action: 'sniff' };
            if (inbound.sniff_timeout) {
              sniffRule.timeout = inbound.sniff_timeout;
            }
            addedRules.push(sniffRule);
          }
          if (addedRules.length) {
            const route = ensureRoute();
            route.rules = [...addedRules, ...toArray(route.rules)];
          }
        }
        delete inbound.sniff;
        delete inbound.sniff_timeout;
        delete inbound.domain_strategy;
      }
    }

    // Migrate route rules
    if (
      config.route &&
      typeof config.route === 'object' &&
      Array.isArray(config.route.rules)
    ) {
      const patchRouteRule = (rule) => {
        rule = migrateRuleSetFields(rule);
        if (rule?.type === 'logical' && Array.isArray(rule.rules)) {
          rule.rules = rule.rules.map(patchRouteRule);
        } else if (
          rule &&
          typeof rule === 'object' &&
          !Array.isArray(rule) &&
          rule.outbound &&
          !rule.action
        ) {
          rule.action = 'route';
        }
        return rule;
      };
      config.route.rules = config.route.rules.map(patchRouteRule);
    }

    // Migrate legacy DNS configuration
    const dns = config.dns;
    if (dns && typeof dns === 'object') {
      const legacyFakeIP =
        dns.fakeip && typeof dns.fakeip === 'object' ? dns.fakeip : null;
      const rcodeServerMap = new Map();
      const dnsSchemeTypes = {
        'tcp:': 'tcp',
        'udp:': 'udp',
        'tls:': 'tls',
        'quic:': 'quic',
        'https:': 'https',
        'h3:': 'h3',
      };
      const rcodeMap = {
        success: 'NOERROR',
        format_error: 'FORMERR',
        server_failure: 'SERVFAIL',
        name_error: 'NXDOMAIN',
        not_implemented: 'NOTIMP',
        refused: 'REFUSED',
      };
      let hasFakeIPServer = false;

      const replaceCloudflareDnsIp = (value) => {
        if (typeof value !== 'string') return value;
        return value
          .replace(/(?<![\d.])1\.1\.1\.1(?![\d.])/g, '8.8.8.8')
          .replace(/(?<![\d.])1\.0\.0\.1(?![\d.])/g, '8.8.4.4');
      };

      if (Array.isArray(dns.servers)) {
        const migratedServers = [];
        for (const originalServer of dns.servers) {
          if (
            !originalServer ||
            typeof originalServer !== 'object' ||
            Array.isArray(originalServer)
          ) {
            migratedServers.push(originalServer);
            continue;
          }

          const server = { ...originalServer };
          let parsedAddress = null;
          let parsedRCode = '';
          const rawAddress =
            typeof server.address === 'string'
              ? replaceCloudflareDnsIp(server.address.trim())
              : '';
          if (typeof server.server === 'string') {
            server.server = replaceCloudflareDnsIp(server.server);
          }

          if (rawAddress) {
            const lowerAddress = rawAddress.toLowerCase();
            if (lowerAddress === 'fakeip') {
              parsedAddress = { type: 'fakeip' };
            } else if (lowerAddress === 'local') {
              parsedAddress = { type: 'local' };
            } else if (lowerAddress.startsWith('rcode://')) {
              parsedAddress = { type: 'rcode' };
              parsedRCode = rawAddress.slice('rcode://'.length).toLowerCase();
            } else if (lowerAddress.startsWith('dhcp://')) {
              const dhcpInterface = rawAddress.slice('dhcp://'.length);
              parsedAddress =
                dhcpInterface && dhcpInterface.toLowerCase() !== 'auto'
                  ? { type: 'dhcp', interface: dhcpInterface }
                  : { type: 'dhcp' };
            } else {
              try {
                const addressURL = new URL(rawAddress);
                const type = dnsSchemeTypes[addressURL.protocol.toLowerCase()];
                if (type) {
                  const parsedServer =
                    addressURL.hostname?.startsWith('[') &&
                    addressURL.hostname.endsWith(']')
                      ? addressURL.hostname.slice(1, -1)
                      : addressURL.hostname;
                  parsedAddress = {
                    type,
                    server: parsedServer || addressURL.host || rawAddress,
                    ...(addressURL.port
                      ? { server_port: Number(addressURL.port) }
                      : {}),
                    ...((type === 'https' || type === 'h3') &&
                    addressURL.pathname &&
                    addressURL.pathname !== '/dns-query'
                      ? { path: addressURL.pathname }
                      : {}),
                  };
                }
              } catch {
                // Fall back to udp server below for bare IPs/hostnames (incl. unbracketed IPv6)
              }
              if (!parsedAddress) {
                parsedAddress = { type: 'udp', server: rawAddress };
              }
            }
          }

          if (parsedAddress?.type === 'rcode') {
            const rcode = rcodeMap[parsedRCode] || 'NOERROR';
            if (typeof server.tag === 'string' && server.tag) {
              rcodeServerMap.set(server.tag, rcode);
              rcodeServerMap.set(
                server.tag.startsWith('dns_')
                  ? server.tag.slice(4)
                  : `dns_${server.tag}`,
                rcode
              );
            }
            continue;
          }

          if (parsedAddress) {
            delete server.address;
            Object.assign(server, parsedAddress);
          }
          if (
            server.address_resolver !== undefined &&
            server.domain_resolver === undefined
          ) {
            server.domain_resolver = server.address_resolver;
          }
          if (
            server.address_strategy !== undefined &&
            server.domain_strategy === undefined
          ) {
            server.domain_strategy = server.address_strategy;
          }
          delete server.address_resolver;
          delete server.address_strategy;
          if (server.detour === 'DIRECT') {
            delete server.detour;
          }

          if (server.type === 'fakeip') {
            hasFakeIPServer = true;
            if (legacyFakeIP) {
              for (const key of ['inet4_range', 'inet6_range']) {
                if (legacyFakeIP[key] !== undefined && server[key] === undefined) {
                  server[key] = legacyFakeIP[key];
                }
              }
            }
          }
          migratedServers.push(server);
        }
        dns.servers = migratedServers;
      }

      if (legacyFakeIP && !hasFakeIPServer && legacyFakeIP.enabled !== false) {
        const fakeIPServer = { type: 'fakeip', tag: 'fakeip' };
        for (const rule of Array.isArray(dns.rules) ? dns.rules : []) {
          const serverTag = getDnsRuleServer(rule);
          if (serverTag && serverTag.toLowerCase().includes('fakeip')) {
            fakeIPServer.tag = serverTag;
            break;
          }
        }
        for (const key of ['inet4_range', 'inet6_range']) {
          if (legacyFakeIP[key] !== undefined) {
            fakeIPServer[key] = legacyFakeIP[key];
          }
        }
        if (Array.isArray(dns.servers)) {
          dns.servers.push(fakeIPServer);
        } else {
          dns.servers = [fakeIPServer];
        }
      }

      if (Array.isArray(dns.rules)) {
        const dnsRouteFields = new Set([
          'outbound',
          'server',
          'action',
          'strategy',
          'disable_cache',
          'rewrite_ttl',
          'client_subnet',
          'timeout',
        ]);
        const migratedRules = [];
        for (const rule of dns.rules) {
          const serverTag = getDnsRuleServer(rule);
          const outbound = toArray(rule?.outbound);
          const isOutboundAnyDnsRule =
            rule &&
            typeof rule === 'object' &&
            !Array.isArray(rule) &&
            rule.type !== 'logical' &&
            serverTag &&
            outbound.includes('any') &&
            Object.keys(rule).every((key) => dnsRouteFields.has(key));
          if (isOutboundAnyDnsRule) {
            const route = ensureRoute();
            if (route.default_domain_resolver === undefined) {
              const resolver = { server: serverTag };
              for (const key of [
                'strategy',
                'disable_cache',
                'rewrite_ttl',
                'client_subnet',
                'timeout',
              ]) {
                if (rule[key] !== undefined) {
                  resolver[key] = rule[key];
                }
              }
              route.default_domain_resolver =
                Object.keys(resolver).length === 1 ? resolver.server : resolver;
            }
            continue;
          }
          migratedRules.push(migrateDnsRule(rule, rcodeServerMap));
        }
        dns.rules = migratedRules;
      }

      delete dns.fakeip;
      delete dns.independent_cache;
    }

    if (config.route && typeof config.route === 'object') {
      delete config.route.geoip;
      delete config.route.geosite;
    }
    if (config.ntp?.detour === 'DIRECT') {
      delete config.ntp.detour;
    }

    if (Array.isArray(config.outbounds)) {
      const outboundTags = new Set(
        config.outbounds.map((outbound) => outbound?.tag).filter(Boolean)
      );
      const referencesReject = (value) =>
        value === 'REJECT' ||
        (value &&
          typeof value === 'object' &&
          (Array.isArray(value)
            ? value.some(referencesReject)
            : Object.values(value).some(referencesReject)));
      if (
        !outboundTags.has('REJECT') &&
        referencesReject({ outbounds: config.outbounds, route: config.route })
      ) {
        config.outbounds.push({ type: 'block', tag: 'REJECT' });
      }
    }

    return config;
  } catch {
    return null;
  }
}

/**
 * Call a single subconverter backend URL and validate its response.
 * @param {{
 *   backend: string,
 *   origin: string,
 *   target: string,
 *   config: any,
 *   configOverride?: string | null,
 *   redactionCtx?: any,
 *   fetchImpl: typeof fetch,
 *   timeoutMs: number,
 * }} options
 */
async function callSubconverterBackend({
  backend,
  origin,
  target,
  config,
  configOverride = null,
  redactionCtx = null,
  fetchImpl,
  timeoutMs,
}) {
  const convertUrl = await buildSubconverterUrl({
    origin,
    target,
    config,
    backendOverride: backend,
    configOverride,
    redact: true,
  });
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetchImpl(convertUrl, {
      method: 'GET',
      headers: {
        'User-Agent': `Subconverter-Client Argo-Hub/1.0 (${target})`,
      },
      signal: controller.signal,
    });

    const body = await response.text();
    if (!response.ok) {
      const snippet = body.trim().slice(0, 160);
      throw new Error(
        `HTTP ${response.status}${snippet ? `: ${snippet}` : ''}`
      );
    }

    if (!body.trim()) {
      throw new Error('返回了空内容');
    }

    if (target === 'singbox') {
      let parsed;
      try {
        parsed = JSON.parse(body);
      } catch {
        throw new Error('返回内容不是有效的 Sing-Box JSON');
      }
      if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.outbounds)) {
        throw new Error('Sing-Box JSON 缺少 outbounds 字段');
      }
      const patchedObj = patchSingboxConfigObject(parsed);
      if (patchedObj) {
        const finalObj = redactionCtx
          ? restoreRedactedJsonValue(patchedObj, redactionCtx)
          : patchedObj;
        return JSON.stringify(finalObj, null, 2);
      }
      return redactionCtx ? restoreRedactedString(body, redactionCtx) : body;
    }

    validateClashResponseBody(body);
    const patchedClash = patchClashConfig(body);
    return redactionCtx
      ? restoreRedactedString(patchedClash, redactionCtx)
      : patchedClash;
  } catch (err) {
    const reason =
      err && err.name === 'AbortError'
        ? `请求超时 (${timeoutMs}ms)`
        : err?.message || String(err);
    throw new Error(`${backend}: ${reason}`);
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Call the configured subconverter backend with automatic availability fallback
 * to `https://api.v1.mk` and `https://url.v1.mk`.
 * For `singbox`, automatically retries with `DEFAULTS.SINGBOX_SUB_CONVERTER_CONFIG`
 * (`ACL4SSR_Online_Mini.ini`) when the configured rule template uses proxy-group types
 * rejected by the backend (e.g. `ACL4SSR_Online_Mini_MultiMode.ini` on v1.mk).
 * Returns `{ content, backend, usedFallback, usedConfigFallback, errors }`.
 * @param {{
 *   origin: string,
 *   target: string,
 *   config: any,
 *   redactionCtx?: any,
 *   fetchImpl?: typeof fetch,
 *   timeoutMs?: number,
 *   checkTimeoutMs?: number,
 * }} options
 */
export async function fetchConvertedSubscription({
  origin,
  target, // 'clash' | 'singbox'
  config,
  redactionCtx = null,
  fetchImpl = fetch,
  timeoutMs = DEFAULTS.FETCH_TIMEOUT_MS,
  checkTimeoutMs = DEFAULTS.BACKEND_CHECK_TIMEOUT_MS,
}) {
  const candidates = getSubconverterCandidates(config.subConverterBackend);
  const preferred = normalizeBackendUrl(config.subConverterBackend);
  const errors = [];

  // Probe availability first (EdgeTunnel-inspired health check with fallback order)
  const orderedCandidates = [];
  const probe = await resolveAvailableSubconverterBackend(preferred, {
    fetchImpl,
    timeoutMs: Math.min(checkTimeoutMs, timeoutMs),
  });
  if (probe.ok) {
    orderedCandidates.push(probe.backend);
  }
  const healthyRest = (probe.checks || [])
    .filter((c) => c.ok && c.backend !== probe.backend)
    .sort((a, b) => a.latencyMs - b.latencyMs)
    .map((c) => c.backend);
  for (const c of [...healthyRest, ...candidates]) {
    if (!orderedCandidates.includes(c)) {
      orderedCandidates.push(c);
    }
  }

  for (const backend of orderedCandidates) {
    try {
      const content = await callSubconverterBackend({
        backend,
        origin,
        target,
        config,
        redactionCtx,
        fetchImpl,
        timeoutMs,
      });
      return {
        content,
        backend,
        usedFallback: Boolean(preferred && backend !== preferred),
        usedConfigFallback: false,
        errors,
      };
    } catch (err) {
      const msg = err?.message || String(err);
      errors.push(msg);

      if (
        target === 'singbox' &&
        config.subConverterConfig !== DEFAULTS.SINGBOX_SUB_CONVERTER_CONFIG &&
        isSingboxConfigIncompatError(msg)
      ) {
        try {
          const content = await callSubconverterBackend({
            backend,
            origin,
            target,
            config,
            configOverride: DEFAULTS.SINGBOX_SUB_CONVERTER_CONFIG,
            redactionCtx,
            fetchImpl,
            timeoutMs,
          });
          return {
            content,
            backend,
            usedFallback: Boolean(preferred && backend !== preferred),
            usedConfigFallback: true,
            errors,
          };
        } catch (retryErr) {
          errors.push(retryErr?.message || String(retryErr));
        }
      }
    }
  }

  throw new Error(`调用订阅转换后端全部失败 (${errors.join(' | ')})`);
}
