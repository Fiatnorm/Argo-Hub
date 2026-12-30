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
import { isValidIPv6, readResponseBufferWithLimit } from './ip-parser.js';
import {
  base64EncodeUtf8,
  restoreRedactedJsonValue,
  restoreRedactedString,
} from './protocols.js';

const SUBCONVERTER_TEXT_ENCODER = new TextEncoder();
const SUBCONVERTER_TEXT_DECODER = new TextDecoder('utf-8');
const MAX_CONVERTED_RESPONSE_BYTES = 10 * 1024 * 1024;
const MAX_BACKEND_CHECK_BYTES = 64 * 1024;
const PROXY_GROUP_EXCLUDE_RE =
  /直连|direct|拦截|reject|block|广告|ban|漏网|final|自动|auto|故障|fallback|负载|balance/i;

// Shared anti-DNS-leak defaults aligned across Clash/Mihomo and Sing-Box 1.12+
// (IP-literal DoH requires no bootstrap DNS resolver; FakeIP enabled, IPv6 disabled for DNS & FakeIP)
const REMOTE_DOH_URLS = Object.freeze([
  'https://8.8.8.8/dns-query',
  'https://1.1.1.1/dns-query',
]);
const DIRECT_DOH_URLS = Object.freeze([
  'https://1.12.12.12/dns-query',
  'https://223.5.5.5/dns-query',
]);
const FAKEIP_RANGE_V4 = '198.18.0.0/15';
const DIRECT_DNS_IPS = Object.freeze(['223.5.5.5', '1.12.12.12']);
const PRIVATE_DOMAIN_SUFFIXES = Object.freeze([
  'lan',
  'local',
  'localdomain',
  'localhost',
  'home.arpa',
]);
const CONNECTIVITY_AND_NTP_SUFFIXES = Object.freeze([
  'msftconnecttest.com',
  'msftncsi.com',
  'ntp.org',
]);
const NTP_DOMAIN_PATTERNS_CLASH = Object.freeze([
  'time.*.com',
  'time.*.gov',
  'time.*.edu.cn',
  'ntp.*.com',
]);
const STUN_DOMAIN_PATTERNS_CLASH = Object.freeze([
  '+.stun.*.*',
  '+.stun.*.*.*',
  '+.stun.*.*.*.*',
]);
const NTP_DOMAIN_REGEXES_SINGBOX = Object.freeze([
  '^time\\.[^.]+\\.(?:com|gov|edu\\.cn)$',
  '^ntp\\.[^.]+\\.com$',
]);
const STUN_DOMAIN_REGEXES_SINGBOX = Object.freeze([
  '^(?:.+\\.)?stun\\.[^.]+\\.[^.]+(?:\\.[^.]+){0,2}$',
]);
const GOOGLE_CN_DOMAIN_SUFFIXES = Object.freeze([
  'googleapis.cn',
  'xn--ngstr-lra8j.com',
]);
// Aligned with ACL4SSR-BypassCN/config/ACL4SSR_BypassCN_Base.yaml
const CLASH_FAKEIP_FILTER = Object.freeze([
  'localhost',
  ...PRIVATE_DOMAIN_SUFFIXES.map((s) => `*.${s}`),
  'localhost.ptlogin2.qq.com',
  'localhost.sec.qq.com',
  'localhost.work.weixin.qq.com',
  'geosite:private',
  'geosite:connectivity-check',
  ...CONNECTIVITY_AND_NTP_SUFFIXES.map((s) => `+.${s}`),
  'time-ios.apple.com',
  ...NTP_DOMAIN_PATTERNS_CLASH,
  ...STUN_DOMAIN_PATTERNS_CLASH,
]);
const SINGBOX_TOP_LEVEL_ORDER = Object.freeze([
  'log',
  'experimental',
  'inbounds',
  'dns',
  'outbounds',
  'route',
]);

/**
 * Pick the primary manual proxy selector group name from candidate `{ name, isSelect }[]`.
 * Shared by Clash/Mihomo YAML and Sing-Box JSON hot-patchers so selection priority stays aligned.
 * @param {Array<{ name: string, isSelect: boolean }>} candidates
 * @returns {string | null}
 */
function pickPrimaryProxyGroup(candidates) {
  if (!Array.isArray(candidates) || candidates.length === 0) return null;

  const exactPreferred = candidates.find((g) => g.name === '🚀 节点选择');
  if (exactPreferred) return exactPreferred.name;

  const selectors = candidates.filter((g) => g.isSelect && !PROXY_GROUP_EXCLUDE_RE.test(g.name));

  const cnSelect = selectors.find((g) => /节点选择|代理选择|手动选择|手动切换|节点切换|国外流量/.test(g.name));
  if (cnSelect) return cnSelect.name;

  const enSelect = selectors.find((g) => /^(?:proxy|proxies|select)$/i.test(g.name));
  if (enSelect) return enSelect.name;

  if (selectors.length > 0) return selectors[0].name;

  const anySelect = candidates.find((g) => g.isSelect);
  return anySelect ? anySelect.name : candidates[0].name;
}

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
 * Check whether a text payload looks like an HTML document (including comment-prefixed pages).
 * @param {string} text
 * @returns {boolean}
 */
function isHtmlDocument(text) {
  const trimmed = String(text ?? '').replace(/^\uFEFF/, '').trim();
  if (!trimmed) return false;
  return (
    /^<!doctype\s+html/i.test(trimmed) ||
    /^<html[\s>]/i.test(trimmed) ||
    (/<html[\s>]/i.test(trimmed.slice(0, 400)) && /<(?:head|title|body)[\s>]/i.test(trimmed))
  );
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

    const textBuffer = await readResponseBufferWithLimit(response, MAX_BACKEND_CHECK_BYTES);
    const text = SUBCONVERTER_TEXT_DECODER.decode(textBuffer).trim();
    const latencyMs = Date.now() - start;

    if (!text || isHtmlDocument(text)) {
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
    config: configOverride || config.subConverterConfig || DEFAULTS.SUB_CONVERTER_CONFIG,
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

/**
 * Check whether a top-level YAML key exists at column 0 (block, scalar, or inline flow style).
 * @param {string[]} lines
 * @param {string} key
 * @returns {boolean}
 */
function hasYamlTopLevelKey(lines, key) {
  const re = new RegExp(`^${key}\\s*:`);
  return lines.some((line) => re.test(line));
}

/**
 * Strip a YAML 1.2 inline comment (`# ...`) outside quotes while preserving
 * unquoted `#fragment` URL suffixes like `https://8.8.8.8/dns-query#Proxy`.
 * @param {string} line
 * @returns {string}
 */
function stripYamlComment(line) {
  const str = String(line ?? '');
  let quote = '';
  for (let i = 0; i < str.length; i++) {
    const ch = str[i];
    if (quote) {
      if (quote === '"' && ch === '\\') {
        i++;
      } else if (quote === "'" && ch === "'" && str[i + 1] === "'") {
        i++;
      } else if (ch === quote) {
        quote = '';
      }
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
    } else if (ch === '#' && (i === 0 || /\s/.test(str[i - 1]))) {
      return str.slice(0, i);
    }
  }
  return str;
}

/**
 * Extract the top-level YAML block range `[startIdx, endIdx)` for a given key (e.g. `dns`, `proxy-groups`, `rules`).
 * Supports indented block sections, single-line/multi-line flow mappings (`dns: { ... }`),
 * and explicit null/empty scalars (`dns: null` / `dns: ~`).
 * Returns `null` if the key does not exist at column 0.
 * @param {string[]} lines
 * @param {string} key
 * @returns {{ startIdx: number, endIdx: number } | null}
 */
function findYamlTopLevelSection(lines, key) {
  const blockRe = new RegExp(`^${key}:\\s*(?:#.*)?$`);
  const flowStartRe = new RegExp(`^${key}:\\s*\\{`);
  const nullScalarRe = new RegExp(`^${key}:\\s*(?:null|~|""|'')\\s*(?:#.*)?$`, 'i');
  let startIdx = -1;
  for (let i = 0; i < lines.length; i++) {
    if (flowStartRe.test(lines[i])) {
      const { lastIdx } = readYamlFlowBlock(lines, i, lines.length);
      return { startIdx: i, endIdx: lastIdx + 1 };
    }
    if (nullScalarRe.test(lines[i])) {
      return { startIdx: i, endIdx: i + 1 };
    }
    if (blockRe.test(lines[i])) {
      startIdx = i;
      break;
    }
  }
  if (startIdx === -1) return null;

  let endIdx = lines.length;
  for (let i = startIdx + 1; i < lines.length; i++) {
    const line = lines[i];
    if (!line.trim() || /^\s*#/.test(line)) continue;
    // Another top-level key at column 0
    if (/^[A-Za-z0-9_-]+\s*:/.test(line)) {
      endIdx = i;
      break;
    }
  }
  return { startIdx, endIdx };
}

/**
 * Strip surrounding single or double YAML quotes from a scalar string.
 * @param {string} raw
 * @returns {string}
 */
function unquoteYamlScalar(raw) {
  const trimmed = String(raw || '').trim();
  if (trimmed.length >= 2) {
    if (trimmed.startsWith('"') && trimmed.endsWith('"')) {
      return trimmed.slice(1, -1).replace(/\\"/g, '"').replace(/\\\\/g, '\\');
    }
    if (trimmed.startsWith("'") && trimmed.endsWith("'")) {
      return trimmed.slice(1, -1).replace(/''/g, "'");
    }
  }
  return trimmed;
}

/**
 * Escape a string for safe insertion inside a YAML double-quoted scalar.
 * @param {string} value
 * @returns {string}
 */
function escapeYamlDoubleQuoted(value) {
  return String(value).replace(/\\/g, '\\\\').replace(/"/g, '\\"');
}

/**
 * Read a quote-aware YAML flow mapping entry (`- { ... }`) across one or more lines,
 * handling nested braces and braces inside quoted strings safely.
 * @param {string[]} lines
 * @param {number} startIdx
 * @param {number} endIdx
 * @returns {{ text: string, lastIdx: number }}
 */
function readYamlFlowBlock(lines, startIdx, endIdx) {
  let text = stripYamlComment(lines[startIdx]).trim();
  let depth = 0;
  let quote = '';
  let idx = startIdx;

  const scanLine = (str) => {
    for (let k = 0; k < str.length; k++) {
      const ch = str[k];
      if (quote) {
        if (quote === '"' && ch === '\\') {
          k++;
        } else if (quote === "'" && ch === "'" && str[k + 1] === "'") {
          k++;
        } else if (ch === quote) {
          quote = '';
        }
        continue;
      }
      if (ch === '"' || ch === "'") quote = ch;
      else if (ch === '{') depth++;
      else if (ch === '}') depth--;
    }
  };

  scanLine(text);
  while (depth > 0 && idx + 1 < endIdx) {
    idx++;
    const next = stripYamlComment(lines[idx]).trim();
    if (!next) continue;
    text += ' ' + next;
    scanLine(next);
  }
  return { text, lastIdx: idx };
}

/**
 * Detect the primary manual proxy selector group name from parsed Clash/Mihomo YAML lines.
 * Falls back to `null` when no proxy group exists so generated DNS entries never reference a missing group.
 * @param {string[]} lines
 * @returns {string | null}
 */
function detectClashProxyGroupName(lines) {
  const section = findYamlTopLevelSection(lines, 'proxy-groups');
  if (!section) return null;

  const groups = [];
  let current = null;
  for (let i = section.startIdx + 1; i < section.endIdx; i++) {
    const trimmed = lines[i].trim();
    if (!trimmed || trimmed.startsWith('#')) continue;

    // Flow style: - { name: "...", type: select, ... }
    if (trimmed.startsWith('- {')) {
      const { text: full, lastIdx } = readYamlFlowBlock(lines, i, section.endIdx);
      const nameMatch = full.match(/name:\s*("(?:\\.|[^"])*"|'(?:''|[^'])*'|[^,}]+)/);
      const typeMatch = full.match(/type:\s*("(?:\\.|[^"])*"|'(?:''|[^'])*'|[^,}]+)/);
      if (nameMatch) {
        groups.push({
          name: unquoteYamlScalar(nameMatch[1]),
          type: typeMatch ? unquoteYamlScalar(typeMatch[1]).toLowerCase() : '',
        });
      }
      i = lastIdx;
      current = null;
      continue;
    }

    // Block style: - name: ...
    const cleanLine = stripYamlComment(trimmed).trim();
    const blockName = cleanLine.match(/^-\s+name:\s*(.+)$/);
    if (blockName) {
      current = { name: unquoteYamlScalar(blockName[1]), type: '' };
      groups.push(current);
      continue;
    }
    if (current) {
      const typeMatch = cleanLine.match(/^type:\s*(.+)$/);
      if (typeMatch && !current.type) {
        current.type = unquoteYamlScalar(typeMatch[1]).toLowerCase();
      }
    }
  }

  return pickPrimaryProxyGroup(
    groups.map((g) => ({ name: g.name, isSelect: g.type === 'select' }))
  );
}

/**
 * Check whether a host string is a strictly validated literal IPv6 address (bare or bracketed).
 * Reuses `isValidIPv6` from `ip-parser.js` so malformed colon strings never enable IPv6.
 * @param {string} rawHost
 * @returns {boolean}
 */
function isIpv6LiteralHost(rawHost) {
  let host = unquoteYamlScalar(rawHost);
  if (host.startsWith('[') && host.endsWith(']')) {
    host = host.slice(1, -1);
  }
  return isValidIPv6(host);
}

/**
 * Check whether parsed Clash/Mihomo YAML `proxies:` lines contain any literal IPv6 server address.
 * Used to decide top-level `ipv6:` while keeping `dns.ipv6: false` and omitting `fake-ip-range6`.
 * @param {string[]} lines
 * @returns {boolean}
 */
function hasClashIpv6ProxyServer(lines) {
  const section = findYamlTopLevelSection(lines, 'proxies');
  if (!section) return false;

  for (let i = section.startIdx + 1; i < section.endIdx; i++) {
    const trimmed = lines[i].trim();
    if (!trimmed || trimmed.startsWith('#')) continue;

    if (trimmed.startsWith('- {')) {
      const { text: full, lastIdx } = readYamlFlowBlock(lines, i, section.endIdx);
      const serverMatch = full.match(/\bserver:\s*("(?:\\.|[^"])*"|'(?:''|[^'])*'|[^,}]+)/);
      if (serverMatch && isIpv6LiteralHost(serverMatch[1])) {
        return true;
      }
      i = lastIdx;
      continue;
    }

    const cleanLine = stripYamlComment(trimmed).trim();
    const blockServer = cleanLine.match(/^(?:-\s+)?server:\s*("(?:\\.|[^"])*"|'(?:''|[^'])*'|[^#\r\n]+)/);
    if (blockServer && isIpv6LiteralHost(blockServer[1])) {
      return true;
    }
  }
  return false;
}

/**
 * Extract the raw value of the `nameserver:` field inside a comment-stripped Clash `dns:` section
 * without bleeding into neighboring keys such as `direct-nameserver:` or `proxy-server-nameserver:`.
 * @param {string} cleanDnsText
 * @returns {string}
 */
function extractYamlDnsNameserverValue(cleanDnsText) {
  if (/^dns:\s*\{/i.test(cleanDnsText)) {
    const match = cleanDnsText.match(/(?:^|[{,\s])nameserver\s*:\s*/);
    if (!match) return '';
    let idx = match.index + match[0].length;
    const start = idx;
    let quote = '';
    let bracketDepth = 0;
    for (; idx < cleanDnsText.length; idx++) {
      const ch = cleanDnsText[idx];
      if (quote) {
        if (quote === '"' && ch === '\\') idx++;
        else if (quote === "'" && ch === "'" && cleanDnsText[idx + 1] === "'") idx++;
        else if (ch === quote) quote = '';
        continue;
      }
      if (ch === '"' || ch === "'") quote = ch;
      else if (ch === '[') bracketDepth++;
      else if (ch === ']') bracketDepth = Math.max(0, bracketDepth - 1);
      else if (bracketDepth === 0 && (ch === ',' || ch === '}')) break;
    }
    return cleanDnsText.slice(start, idx);
  }

  const lines = cleanDnsText.split('\n');
  for (let i = 0; i < lines.length; i++) {
    const match = lines[i].match(/^(\s*)nameserver\s*:\s*(.*)$/);
    if (!match) continue;
    const baseIndent = match[1].length;
    const collected = [match[2]];
    for (let j = i + 1; j < lines.length; j++) {
      const line = lines[j];
      if (!line.trim()) continue;
      const indent = (line.match(/^(\s*)/)?.[1] || '').length;
      if (indent <= baseIndent && !/^\s*-/.test(line)) break;
      collected.push(line);
    }
    return collected.join('\n');
  }
  return '';
}

/**
 * Determine whether an existing Clash `dns:` section should be replaced by the
 * standardized anti-DNS-leak FakeIP DNS block:
 * - Respects explicitly disabled DNS (`enable: false`)
 * - Replaces empty/null `dns:` sections
 * - Replaces legacy `fallback:` / `fallback-filter:` syntax (compatibility & leak risk)
 * - Replaces domestic default `nameserver:` (unmatched domains leak domestically)
 * - Replaces IPv6-enabled DNS (`dns.ipv6: true`) or `fake-ip-range6:`
 * - Replaces non-`fake-ip` modes (e.g. `redir-host` or missing `enhanced-mode`)
 * - Replaces configs missing `respect-rules: true`, `proxy-server-nameserver:`, or `direct-nameserver:`
 * @param {string} dnsSectionText
 * @returns {boolean}
 */
function shouldReplaceClashDnsBlock(dnsSectionText) {
  const cleaned = String(dnsSectionText || '')
    .split(/\r?\n/)
    .map((line) => stripYamlComment(line))
    .join('\n');
  const lower = cleaned.toLowerCase();
  if (/(?:^|[{,\s])enable\s*:\s*false\b/m.test(lower)) return false;

  if (/(?:^|[{,\s])fallback(?:-filter)?\s*:/m.test(lower)) {
    return true;
  }
  if (
    /(?:^|[{,\s])ipv6\s*:\s*true\b/m.test(lower) ||
    /(?:^|[{,\s])fake-ip-range6\s*:/m.test(lower)
  ) {
    return true;
  }

  const domesticDnsRe =
    /(sm2\.doh\.pub|doh\.pub|dns\.alidns\.com|alidns\.com|223\.5\.5\.5|223\.6\.6\.6|119\.29\.29\.29|114\.114\.114\.114|1\.12\.12\.12)/;
  const nameserverValue = extractYamlDnsNameserverValue(lower);
  if (nameserverValue && domesticDnsRe.test(nameserverValue)) {
    return true;
  }

  if (!/(?:^|[{,\s])enhanced-mode\s*:\s*fake-ip\b/m.test(lower)) return true;
  if (!/(?:^|[{,\s])respect-rules\s*:\s*true\b/m.test(lower)) return true;
  if (!/(?:^|[{,\s])proxy-server-nameserver\s*:/m.test(lower)) return true;
  if (!/(?:^|[{,\s])direct-nameserver\s*:/m.test(lower)) return true;

  return false;
}

const CLASH_BASE_OVERRIDE_KEY_RE =
  /^(?:mixed-port|port|socks-port|allow-lan|bind-address|mode|log-level|ipv6|unified-delay|tcp-concurrent|find-process-mode|global-client-fingerprint|external-controller|secret)\s*:/;

/**
 * Build top-level Mihomo base options aligned with `ACL4SSR-BypassCN/config/ACL4SSR_BypassCN_Base.yaml`.
 * Sets `ipv6: true` only when proxy nodes contain literal IPv6 server addresses;
 * DNS & FakeIP always disable IPv6 separately to prevent AAAA leaks.
 * @param {string} eol
 * @param {{ enableCoreIpv6?: boolean }} [options]
 */
function buildClashBaseOptionsBlock(eol = '\n', { enableCoreIpv6 = false } = {}) {
  return [
    'mixed-port: 7890',
    'allow-lan: false',
    'mode: rule',
    'log-level: info',
    `ipv6: ${enableCoreIpv6 ? 'true' : 'false'}`,
    'unified-delay: true',
    'tcp-concurrent: true',
    'find-process-mode: strict',
    '',
    'external-controller: 127.0.0.1:9090',
    'secret: ""',
  ].join(eol);
}

/**
 * Build Mihomo `tun:` template block aligned with `ACL4SSR-BypassCN/config/ACL4SSR_BypassCN_Base.yaml`
 * (disabled by default; enable on demand).
 * @param {string} eol
 */
function buildClashTunBlock(eol = '\n') {
  return [
    'tun:',
    '  enable: false',
    '  stack: mixed',
    '  auto-route: true',
    '  auto-detect-interface: true',
    '  strict-route: false',
    '  mtu: 1500',
    '  dns-hijack:',
    '    - "any:53"',
    '    - "tcp://any:53"',
    '  route-exclude-address:',
    '    - 127.0.0.0/8',
    '    - 255.255.255.255/32',
    '    - 10.0.0.0/8',
    '    - 100.64.0.0/10',
    '    - 172.16.0.0/12',
    '    - 192.168.0.0/16',
    '    - 169.254.0.0/16',
    '    - 224.0.0.0/4',
    '    - fc00::/7',
    '    - fe80::/10',
    '    - ff00::/8',
  ].join(eol);
}

/**
 * Build anti-DNS-leak Mihomo/Clash DNS block:
 * - Default remote DoH (`8.8.8.8` & `1.1.1.1`, queried concurrently) via the active proxy selector
 * - Direct & proxy-server DoH (`1.12.12.12` & `223.5.5.5`, queried concurrently) via `#DIRECT`
 * - `use-hosts: false`, `ipv6: false`, `enhanced-mode: fake-ip` (IPv4 range only, no `fake-ip-range6`)
 * - `respect-rules: true`, `direct-nameserver-follow-policy: true`, no legacy `fallback:`
 * - Whitelist `nameserver-policy` (`category-anticensorship` & Google CN -> remote, private -> system, CN -> direct)
 * @param {string | null} proxyGroup
 * @param {string} eol
 * @returns {string}
 */
function buildClashAntiLeakDnsBlock(proxyGroup, eol = '\n') {
  const remoteSuffix = proxyGroup ? `#${escapeYamlDoubleQuoted(proxyGroup)}` : '';
  const remoteDohLines = REMOTE_DOH_URLS.map(
    (url) => `    - "${url}${remoteSuffix}"`
  );
  const policyRemoteLines = REMOTE_DOH_URLS.map(
    (url) => `      - "${url}${remoteSuffix}"`
  );
  const directDohLines = DIRECT_DOH_URLS.map(
    (url) => `    - "${url}#DIRECT"`
  );
  const policyDirectLines = DIRECT_DOH_URLS.map(
    (url) => `      - "${url}#DIRECT"`
  );
  const privateSuffixKey = [
    ...PRIVATE_DOMAIN_SUFFIXES.map((s) => `+.${s}`),
    'localhost',
  ].join(',');
  const googleCnKey = GOOGLE_CN_DOMAIN_SUFFIXES.map((s) => `+.${s}`).join(',');

  return [
    'dns:',
    '  enable: true',
    '  cache-algorithm: arc',
    '  listen: 127.0.0.1:1053',
    '  ipv6: false',
    '  use-hosts: false',
    '  enhanced-mode: fake-ip',
    `  fake-ip-range: ${FAKEIP_RANGE_V4}`,
    '  fake-ip-filter-mode: blacklist',
    '  fake-ip-filter:',
    ...CLASH_FAKEIP_FILTER.map((item) => `    - "${item}"`),
    '  respect-rules: true',
    '  default-nameserver:',
    ...DIRECT_DNS_IPS.map((ip) => `    - ${ip}`),
    '  proxy-server-nameserver:',
    ...directDohLines,
    '  direct-nameserver-follow-policy: true',
    '  direct-nameserver:',
    ...directDohLines,
    '  nameserver:',
    ...remoteDohLines,
    '  nameserver-policy:',
    '    "geosite:category-anticensorship":',
    ...policyRemoteLines,
    `    "${googleCnKey}":`,
    ...policyRemoteLines,
    '    "geosite:private":',
    '      - system',
    `    "${privateSuffixKey}":`,
    '      - system',
    '    "geosite:cn,geolocation-cn":',
    ...policyDirectLines,
  ].join(eol);
}

/**
 * Build Mihomo `sniffer:` block aligned with `ACL4SSR-BypassCN/config/ACL4SSR_BypassCN_Base.yaml`.
 * @param {string} eol
 */
function buildClashSnifferBlock(eol = '\n') {
  return [
    'sniffer:',
    '  enable: true',
    '  force-dns-mapping: true',
    '  parse-pure-ip: true',
    '  override-destination: true',
    '  sniff:',
    '    HTTP:',
    '      ports: [80, 8080-8880]',
    '      override-destination: true',
    '    TLS:',
    '      ports: [443, 8443]',
    '    QUIC:',
    '      ports: [443, 8443]',
    '  skip-domain:',
    '    - "Mijia Cloud"',
    '    - "+.push.apple.com"',
    '    - "dlg.io.mi.com"',
  ].join(eol);
}

/**
 * Build Mihomo `profile:` block aligned with `ACL4SSR-BypassCN/config/ACL4SSR_BypassCN_Base.yaml`.
 * @param {string} eol
 */
function buildClashProfileBlock(eol = '\n') {
  return [
    'profile:',
    '  store-selected: true',
    '  store-fake-ip: false',
  ].join(eol);
}

/**
 * Build missing Mihomo `geodata-mode` & `geox-url` fields aligned with
 * `ACL4SSR-BypassCN/config/ACL4SSR_BypassCN_Base.yaml` so `geosite:*` DNS policies
 * work reliably via `testingcf.jsdelivr.net`.
 * @param {string[]} lines
 * @param {string} eol
 */
function buildClashGeoxBlock(lines, eol = '\n') {
  const out = [];
  if (!hasYamlTopLevelKey(lines, 'geodata-mode')) {
    out.push('geodata-mode: true');
  }
  if (!hasYamlTopLevelKey(lines, 'geo-auto-update')) {
    out.push('geo-auto-update: true');
  }
  if (!hasYamlTopLevelKey(lines, 'geo-update-interval')) {
    out.push('geo-update-interval: 24');
  }
  if (!hasYamlTopLevelKey(lines, 'geox-url')) {
    out.push(
      'geox-url:',
      '  geoip: https://testingcf.jsdelivr.net/gh/MetaCubeX/meta-rules-dat@release/geoip.dat',
      '  geosite: https://testingcf.jsdelivr.net/gh/MetaCubeX/meta-rules-dat@release/geosite.dat',
      '  mmdb: https://testingcf.jsdelivr.net/gh/MetaCubeX/meta-rules-dat@release/country.mmdb',
      '  asn: https://testingcf.jsdelivr.net/gh/MetaCubeX/meta-rules-dat@release/GeoLite2-ASN.mmdb'
    );
  }
  return out.join(eol);
}

/**
 * Ensure `GEOIP` / `IP-CIDR` / `IP-CIDR6` / `IP-ASN` rules inside the top-level `rules:` block
 * carry `,no-resolve` so domain routing stays AsIs without premature local DNS resolution leaks.
 * Supports both unquoted and quoted YAML rule strings.
 * @param {string[]} lines
 */
function ensureClashIpRulesNoResolve(lines) {
  const section = findYamlTopLevelSection(lines, 'rules');
  if (!section) return;
  for (let i = section.startIdx + 1; i < section.endIdx; i++) {
    const line = lines[i];
    if (!/^\s*-\s*["']?(?:GEOIP|IP-CIDR|IP-CIDR6|IP-ASN)\s*,/i.test(line)) continue;
    if (/,\s*no-resolve\b/i.test(line)) continue;
    const match = line.match(
      /^(\s*-\s*)(["']?)((?:GEOIP|IP-CIDR|IP-CIDR6|IP-ASN)\s*,[^,#'"\r\n]+,[^,#'"\r\n]+?)\2(\s*(?:#.*)?)$/i
    );
    if (match) {
      lines[i] = `${match[1]}${match[2]}${match[3]},no-resolve${match[2]}${match[4]}`;
    }
  }
}

/**
 * Patch Clash / Mihomo YAML output from subconverter following the exact section order of
 * `ACL4SSR-BypassCN/config/ACL4SSR_BypassCN_Base.yaml`:
 * 1. Base options (`mixed-port: 7890`, `allow-lan: false`, `mode: rule`, `log-level: info`,
 *    `ipv6` auto-detected from proxy literal addresses, `unified-delay: true`, `tcp-concurrent: true`,
 *    `find-process-mode: strict`, `external-controller`, `secret`; strips deprecated
 *    `global-client-fingerprint` and conflicting `port`/`socks-port`/`bind-address`)
 *    and `profile:` (`store-selected: true`, `store-fake-ip: false`)
 * 2. `geodata-mode` / `geo-auto-update` / `geo-update-interval` / `geox-url` (only missing keys)
 * 3. `sniffer:`
 * 4. `tun:` (`enable: false` safe default)
 * 5. Anti-DNS-leak `dns:` block (`fake-ip` `198.18.0.0/15`, `use-hosts: false`, `ipv6: false`,
 *    no `fake-ip-range6`, `fake-ip-filter` incl. NTP/STUN, `respect-rules: true`,
 *    `default-nameserver`, `proxy-server-nameserver`, `direct-nameserver-follow-policy: true`,
 *    `direct-nameserver`, remote DoH `8.8.8.8`/`1.1.1.1` via detected proxy selector, `nameserver-policy`)
 * 6. Existing subconverter body (`proxies:`, `proxy-groups:`, `rules:`, etc.) with `,no-resolve`
 *    appended to `GEOIP` / `IP-CIDR` / `IP-CIDR6` / `IP-ASN` rules missing it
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
  const eol = clashYaml.includes('\r\n') ? '\r\n' : '\n';
  const lines = clashYaml.split(/\r?\n/);
  const proxyGroup = detectClashProxyGroupName(lines);
  const enableCoreIpv6 = hasClashIpv6ProxyServer(lines);

  ensureClashIpRulesNoResolve(lines);

  const dnsSection = findYamlTopLevelSection(lines, 'dns');
  const dnsBlock = buildClashAntiLeakDnsBlock(proxyGroup, eol);
  let replacedDns = false;
  if (dnsSection) {
    const existingDnsText = lines.slice(dnsSection.startIdx, dnsSection.endIdx).join('\n');
    if (shouldReplaceClashDnsBlock(existingDnsText)) {
      lines.splice(dnsSection.startIdx, dnsSection.endIdx - dnsSection.startIdx);
      if (
        dnsSection.startIdx > 0 &&
        dnsSection.startIdx < lines.length &&
        !lines[dnsSection.startIdx - 1].trim() &&
        !lines[dnsSection.startIdx].trim()
      ) {
        lines.splice(dnsSection.startIdx, 1);
      }
      replacedDns = true;
    }
  }

  // Remove existing top-level base scalar keys (plus conflicting port/socks-port/bind-address)
  // before `proxies:` so aligned base options never collide or duplicate.
  const proxiesSectionBefore = findYamlTopLevelSection(lines, 'proxies');
  const headerLimit = proxiesSectionBefore ? proxiesSectionBefore.startIdx : lines.length;
  const remainingLines = [];
  for (let i = 0; i < lines.length; i++) {
    if (i < headerLimit && CLASH_BASE_OVERRIDE_KEY_RE.test(lines[i])) {
      continue;
    }
    remainingLines.push(lines[i]);
  }
  while (remainingLines.length > 0 && !remainingLines[0].trim()) {
    remainingLines.shift();
  }

  clashYaml = remainingLines.join(eol);

  const headerBlocks = [buildClashBaseOptionsBlock(eol, { enableCoreIpv6 })];
  if (!hasYamlTopLevelKey(remainingLines, 'profile')) {
    headerBlocks.push(buildClashProfileBlock(eol));
  }
  const geoxBlock = buildClashGeoxBlock(remainingLines, eol);
  if (geoxBlock) {
    headerBlocks.push(geoxBlock);
  }
  if (!hasYamlTopLevelKey(remainingLines, 'sniffer')) {
    headerBlocks.push(buildClashSnifferBlock(eol));
  }
  if (!hasYamlTopLevelKey(remainingLines, 'tun')) {
    headerBlocks.push(buildClashTunBlock(eol));
  }
  if (!dnsSection || replacedDns) {
    headerBlocks.push(dnsBlock);
  }

  const headerText = headerBlocks.join(eol + eol);
  clashYaml = clashYaml ? `${headerText}${eol}${eol}${clashYaml}` : `${headerText}${eol}`;
  return clashYaml;
}

/**
 * Validate that a Clash subconverter response looks like Clash YAML (not an HTML error page
 * or plain error text returned with HTTP 200).
 * @param {string} body
 */
function validateClashResponseBody(body) {
  const trimmed = String(body || '').replace(/^\uFEFF/, '').trim();
  if (isHtmlDocument(trimmed)) {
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
    config = JSON.parse(String(rawJson ?? '').replace(/^\uFEFF/, ''));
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
 * Detect the primary proxy outbound tag (selector/urltest) from a Sing-Box config
 * so synthesized remote DNS and rule_set downloads route through the user's proxy group.
 * @param {any} config
 * @returns {string | null}
 */
function detectSingboxProxyGroupTag(config) {
  const outbounds = Array.isArray(config?.outbounds) ? config.outbounds : [];
  const candidates = outbounds.filter(
    (o) => o && typeof o === 'object' && typeof o.tag === 'string' && o.tag.trim() && (o.type === 'selector' || o.type === 'urltest')
  );
  if (candidates.length === 0) {
    const routeFinal = typeof config?.route?.final === 'string' ? config.route.final.trim() : '';
    if (routeFinal && !/^(direct|block|reject)$/i.test(routeFinal)) {
      return routeFinal;
    }
    return null;
  }

  return pickPrimaryProxyGroup(
    candidates.map((o) => ({ name: o.tag, isSelect: o.type === 'selector' }))
  );
}

/**
 * Parse an IP-literal DoH URL string into a Sing-Box 1.12+ HTTPS DNS server entry.
 * Omits `domain_resolver` because IP literals require no bootstrap domain lookup.
 * @param {string} tag
 * @param {string} dohUrl
 * @param {string | null} [detour]
 */
function buildSingboxDohServer(tag, dohUrl, detour = null) {
  const parsed = new URL(dohUrl);
  const host =
    parsed.hostname.startsWith('[') && parsed.hostname.endsWith(']')
      ? parsed.hostname.slice(1, -1)
      : parsed.hostname;
  return {
    tag,
    type: 'https',
    server: host,
    ...(parsed.port ? { server_port: Number(parsed.port) } : {}),
    path: parsed.pathname || '/dns-query',
    ...(detour ? { detour } : {}),
  };
}

/**
 * Determine whether a Sing-Box DNS server entry targets domestic/local resolution.
 * @param {any} server
 * @returns {boolean}
 */
function isDomesticSingboxDnsServer(server) {
  if (!server || typeof server !== 'object') return false;
  const tag = String(server.tag || '').toLowerCase();
  const srv = String(server.server || '').toLowerCase();
  return (
    server.type === 'local' ||
    /(?:^|[-_])(?:direct|local|cn|alidns|dnspod)(?:$|[-_])|dns_cn/.test(tag) ||
    /(?:223\.5\.5\.5|223\.6\.6\.6|1\.12\.12\.12|119\.29\.29\.29|114\.114\.114\.114|alidns|doh\.pub)/.test(srv)
  );
}

/**
 * Determine whether a Sing-Box DNS server entry represents a remote upstream resolver.
 * @param {any} server
 * @returns {boolean}
 */
function isRemoteSingboxDnsServer(server) {
  if (!server || typeof server !== 'object' || server.type === 'fakeip' || server.type === 'local') {
    return false;
  }
  const tag = String(server.tag || '').toLowerCase();
  const srv = String(server.server || '').toLowerCase();
  const hasProxyDetour =
    typeof server.detour === 'string' && server.detour && !/^direct$/i.test(server.detour);
  return (
    !isDomesticSingboxDnsServer(server) &&
    (hasProxyDetour ||
      /(?:^|[-_])(?:remote|proxy|google|foreign|overseas|cf)(?:$|[-_])/.test(tag) ||
      /(?:^|\/\/|@)(?:8\.8\.8\.8|8\.8\.4\.4|1\.1\.1\.1|1\.0\.0\.1)(?::\d+)?(?:$|\/)/.test(srv) ||
      /\b(?:dns\.google|cloudflare-dns\.com)\b/.test(srv))
  );
}

/**
 * Reorder top-level Sing-Box config keys to follow `ACL4SSR_BypassCN_Base.yaml` reading order
 * (`log`, `experimental`, `inbounds`, `dns`, `outbounds`, `route`), preserving any extra keys.
 * @param {Record<string, any>} config
 * @returns {Record<string, any>}
 */
function orderSingboxTopLevelKeys(config) {
  const ordered = {};
  for (const key of SINGBOX_TOP_LEVEL_ORDER) {
    if (Object.prototype.hasOwnProperty.call(config, key)) {
      ordered[key] = config[key];
    }
  }
  for (const key of Object.keys(config)) {
    if (!Object.prototype.hasOwnProperty.call(ordered, key)) {
      ordered[key] = config[key];
    }
  }
  return ordered;
}

/**
 * Build standardized anti-DNS-leak Sing-Box 1.12+ DNS config aligned with
 * `ACL4SSR-BypassCN/config/ACL4SSR_BypassCN_Base.yaml`:
 * - FakeIP enabled (`198.18.0.0/15`, no `inet6_range`), IPv6 disabled (`strategy: 'ipv4_only'`,
 *   `AAAA` predefined empty `NOERROR`)
 * - IP-literal DoH (no bootstrap resolver): remote `8.8.8.8` + `1.1.1.1` via proxy group,
 *   direct `1.12.12.12` + `223.5.5.5`, local for private domains / `geosite-private`
 * - Bypasses FakeIP for `geosite-connectivity-check` & NTP (via `dns-direct`) and STUN
 *   (via `dns-remote`, avoiding WebRTC/STUN domestic DNS leaks)
 * - Keeps `rule_set` in separate rules from `domain_suffix`/`domain_regex` (Sing-Box AND semantics)
 * - Avoids 1.14-only `evaluate`/`respond`/`race` actions for broad 1.12/1.13/1.14 compatibility
 * @param {string | null} proxyGroupTag
 * @param {(type: string, code: string, opts?: { defaultDetour?: string | null }) => string | null} addRuleSet
 */
function buildSingboxAntiLeakDns(proxyGroupTag, addRuleSet) {
  const privateTag = addRuleSet('geosite', 'private', {
    defaultDetour: proxyGroupTag,
  });
  const connectivityTag = addRuleSet('geosite', 'connectivity-check', {
    defaultDetour: proxyGroupTag,
  });
  const antiCensorshipTag = addRuleSet('geosite', 'category-anticensorship', {
    defaultDetour: proxyGroupTag,
  });
  const cnTag = addRuleSet('geosite', 'cn', {
    defaultDetour: proxyGroupTag,
  });
  const geoCnTag = addRuleSet('geosite', 'geolocation-cn', {
    defaultDetour: proxyGroupTag,
  });

  const servers = [
    buildSingboxDohServer('dns-remote', REMOTE_DOH_URLS[0], proxyGroupTag),
    buildSingboxDohServer('dns-remote-cf', REMOTE_DOH_URLS[1], proxyGroupTag),
    buildSingboxDohServer('dns-direct', DIRECT_DOH_URLS[0]),
    buildSingboxDohServer('dns-direct-ali', DIRECT_DOH_URLS[1]),
    { tag: 'dns-local', type: 'local' },
    { tag: 'dns-fakeip', type: 'fakeip', inet4_range: FAKEIP_RANGE_V4 },
  ];

  const rules = [
    {
      domain: ['localhost'],
      query_type: ['A'],
      action: 'predefined',
      rcode: 'NOERROR',
      answer: ['*. IN A 127.0.0.1'],
    },
    {
      domain: ['localhost'],
      query_type: ['AAAA'],
      action: 'predefined',
      rcode: 'NXDOMAIN',
    },
    {
      query_type: ['AAAA'],
      action: 'predefined',
      rcode: 'NOERROR',
    },
    {
      domain_regex: ['^[a-z][a-z0-9_-]*$'],
      domain_suffix: [...PRIVATE_DOMAIN_SUFFIXES],
      action: 'route',
      server: 'dns-local',
    },
    {
      rule_set: [privateTag],
      action: 'route',
      server: 'dns-local',
    },
    {
      rule_set: [connectivityTag],
      action: 'route',
      server: 'dns-direct',
    },
    {
      domain_suffix: [...CONNECTIVITY_AND_NTP_SUFFIXES],
      domain_regex: [...NTP_DOMAIN_REGEXES_SINGBOX],
      action: 'route',
      server: 'dns-direct',
    },
    {
      clash_mode: 'direct',
      action: 'route',
      server: 'dns-direct',
    },
    {
      domain_regex: [...STUN_DOMAIN_REGEXES_SINGBOX],
      action: 'route',
      server: 'dns-remote',
    },
    {
      clash_mode: 'global',
      query_type: ['A'],
      action: 'route',
      server: 'dns-fakeip',
    },
    {
      rule_set: [antiCensorshipTag],
      query_type: ['A'],
      action: 'route',
      server: 'dns-fakeip',
    },
    {
      rule_set: [antiCensorshipTag],
      action: 'route',
      server: 'dns-remote',
    },
    {
      domain_suffix: [...GOOGLE_CN_DOMAIN_SUFFIXES],
      query_type: ['A'],
      action: 'route',
      server: 'dns-fakeip',
    },
    {
      domain_suffix: [...GOOGLE_CN_DOMAIN_SUFFIXES],
      action: 'route',
      server: 'dns-remote',
    },
    {
      rule_set: [cnTag, geoCnTag],
      action: 'route',
      server: 'dns-direct',
    },
    {
      query_type: ['A'],
      action: 'route',
      server: 'dns-fakeip',
    },
  ];

  return {
    servers,
    rules,
    final: 'dns-remote',
    strategy: 'ipv4_only',
  };
}

/**
 * In-place Sing-Box 1.12+ config hot-patcher operating on an already-parsed object:
 * - Migrates `geoip`/`source_geoip`/`geosite` to MetaCubeX binary `.srs` `rule_set` + `experimental.cache_file`
 * - Migrates TUN inbound legacy fields and ensures `sniff`/`hijack-dns` rules exist when TUN is present
 * - Preserves `1.1.1.1` / `1.0.0.1` (removes legacy edgetunnel DNS IP rewrite)
 * - Synthesizes standardized anti-DNS-leak FakeIP DNS (`dns-remote` 8.8.8.8 + `dns-remote-cf` 1.1.1.1,
 *   `dns-direct` 1.12.12.12 + `dns-direct-ali` 223.5.5.5, `dns-local`, IPv4-only `dns-fakeip`,
 *   `AAAA` predefined `NOERROR`, `final: 'dns-remote'`, `strategy: 'ipv4_only'`, and
 *   `route.default_domain_resolver: { server: 'dns-direct', strategy: 'prefer_ipv4' }`) when `dns`
 *   is missing, empty, lacks a `fakeip` server, or lacks a remote upstream server
 * - On already-complete configs, strips `inet6_range` from `fakeip`, routes remote DNS servers through
 *   the active proxy selector instead of `DIRECT`, injects `AAAA` empty `NOERROR` before route rules,
 *   and repairs missing `route.default_domain_resolver` / `dns.final` / `dns.strategy`
 * - Keeps `domain_strategy` unset for AsIs domain resolution across outbounds/routing
 *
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
    const ensureCacheFile = () => {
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
      return config.experimental.cache_file;
    };
    const getDnsRuleServer = (rule) =>
      rule &&
      typeof rule === 'object' &&
      !Array.isArray(rule) &&
      typeof rule.server === 'string'
        ? rule.server
        : null;
    const proxyGroupTag = detectSingboxProxyGroupTag(config);
    const isEmptyDirectOutbound = (tag) => {
      if (typeof tag !== 'string' || tag.toLowerCase() !== 'direct') return false;
      const outbounds = Array.isArray(config.outbounds) ? config.outbounds : [];
      const match = outbounds.find((o) => o && typeof o === 'object' && o.tag === tag);
      if (!match) return tag === 'DIRECT';
      return (
        match.type === 'direct' &&
        Object.keys(match).every((k) => k === 'type' || k === 'tag')
      );
    };
    const needsDnsSynthesis = (dnsObj) => {
      const servers = Array.isArray(dnsObj?.servers) ? dnsObj.servers : [];
      return (
        servers.length === 0 ||
        !servers.some((s) => s?.type === 'fakeip') ||
        !servers.some((s) => isRemoteSingboxDnsServer(s))
      );
    };

    const addRuleSet = (type, code, { defaultDetour = null } = {}) => {
      if (!code || typeof code !== 'string') return null;
      const route = ensureRoute();
      const tag = `${type}-${code}`;
      const ruleSet = toArray(route.rule_set);
      if (!ruleSet.some((item) => item?.tag === tag)) {
        const legacyOptions = type === 'geoip' ? route.geoip : route.geosite;
        const detour = legacyOptions?.download_detour || defaultDetour || null;
        const url = `https://testingcf.jsdelivr.net/gh/MetaCubeX/meta-rules-dat@sing/geo/${type}/${code}.srs`;
        ruleSet.push({
          tag,
          type: 'remote',
          format: 'binary',
          url,
          ...(detour ? { download_detour: detour } : {}),
        });
        ensureCacheFile();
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
            typeof server.address === 'string' ? server.address.trim() : '';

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
          if (isEmptyDirectOutbound(server.detour)) {
            if (isRemoteSingboxDnsServer(server) && proxyGroupTag) {
              server.detour = proxyGroupTag;
            } else {
              delete server.detour;
            }
          }

          if (server.type === 'fakeip') {
            hasFakeIPServer = true;
            if (legacyFakeIP?.inet4_range !== undefined && server.inet4_range === undefined) {
              server.inet4_range = legacyFakeIP.inet4_range;
            }
            delete server.inet6_range;
            server.inet4_range ??= FAKEIP_RANGE_V4;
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
        if (legacyFakeIP.inet4_range !== undefined) {
          fakeIPServer.inet4_range = legacyFakeIP.inet4_range;
        }
        if (Array.isArray(dns.servers)) {
          dns.servers.push(fakeIPServer);
        } else {
          dns.servers = [fakeIPServer];
        }
      }

      const willReplaceDns = needsDnsSynthesis(dns);

      if (Array.isArray(dns.rules) && !willReplaceDns) {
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

    // Ensure complete anti-DNS-leak FakeIP DNS stack for Sing-Box 1.12+
    const shouldSynthesizeDns = needsDnsSynthesis(config.dns);

    if (shouldSynthesizeDns) {
      config.dns = buildSingboxAntiLeakDns(proxyGroupTag, addRuleSet);
      const route = ensureRoute();
      const validServerTags = new Set(config.dns.servers.map((s) => s.tag));
      const existingResolverTag =
        typeof route.default_domain_resolver === 'string'
          ? route.default_domain_resolver
          : route.default_domain_resolver?.server;
      if (!existingResolverTag || !validServerTags.has(existingResolverTag)) {
        route.default_domain_resolver = {
          server: 'dns-direct',
          strategy: 'prefer_ipv4',
        };
      }
      const cacheFile = ensureCacheFile();
      cacheFile.store_fakeip ??= false;
    } else {
      const directCandidate = config.dns.servers.find(
        (s) => typeof s?.tag === 'string' && isDomesticSingboxDnsServer(s)
      );
      const remoteCandidate = config.dns.servers.find(
        (s) => typeof s?.tag === 'string' && isRemoteSingboxDnsServer(s)
      );

      for (const srv of config.dns.servers) {
        if (srv?.type === 'fakeip') {
          delete srv.inet6_range;
          srv.inet4_range ??= FAKEIP_RANGE_V4;
        }
        if (isRemoteSingboxDnsServer(srv) && !srv.detour && proxyGroupTag) {
          srv.detour = proxyGroupTag;
        }
      }

      const route = ensureRoute();
      if (route.default_domain_resolver === undefined && directCandidate) {
        route.default_domain_resolver = {
          server: directCandidate.tag,
          strategy: 'prefer_ipv4',
        };
      }

      if (remoteCandidate) {
        const currentFinalServer = config.dns.final
          ? config.dns.servers.find((s) => s?.tag === config.dns.final)
          : null;
        if (!currentFinalServer || isDomesticSingboxDnsServer(currentFinalServer)) {
          config.dns.final = remoteCandidate.tag;
        }
      }
      config.dns.strategy = 'ipv4_only';

      if (Array.isArray(config.dns.rules)) {
        const hasAaaaGuard = config.dns.rules.some(
          (r) =>
            r &&
            typeof r === 'object' &&
            r.action === 'predefined' &&
            toArray(r.query_type).includes('AAAA') &&
            !r.domain &&
            !r.domain_suffix &&
            !r.domain_keyword &&
            !r.domain_regex &&
            !r.rule_set &&
            !r.clash_mode &&
            !r.outbound &&
            !r.type
        );
        if (!hasAaaaGuard) {
          const insertAt = config.dns.rules.findIndex((r) => r?.action !== 'predefined');
          const aaaaRule = {
            query_type: ['AAAA'],
            action: 'predefined',
            rcode: 'NOERROR',
          };
          if (insertAt === -1) {
            config.dns.rules.push(aaaaRule);
          } else {
            config.dns.rules.splice(insertAt, 0, aaaaRule);
          }
        }
      }

      if (config.experimental?.cache_file && typeof config.experimental.cache_file === 'object') {
        config.experimental.cache_file.store_fakeip ??= false;
      }
    }

    // Ensure TUN sniff & DNS hijack rules exist when a TUN inbound is present (Sing-Box 1.12+)
    const hasTunInbound =
      Array.isArray(config.inbounds) &&
      config.inbounds.some((inbound) => inbound && typeof inbound === 'object' && inbound.type === 'tun');
    if (hasTunInbound) {
      const route = ensureRoute();
      const routeRules = toArray(route.rules);
      const hasSniff = routeRules.some(
        (r) => r && typeof r === 'object' && r.action === 'sniff'
      );
      if (!hasSniff) {
        routeRules.unshift({ action: 'sniff' });
      }
      const hasHijackDns = routeRules.some(
        (r) => r && typeof r === 'object' && r.action === 'hijack-dns'
      );
      if (!hasHijackDns) {
        const insertAt = routeRules.findIndex((r) => r?.action !== 'sniff' && r?.action !== 'resolve');
        const hijackRule = { protocol: 'dns', action: 'hijack-dns' };
        if (insertAt === -1) {
          routeRules.push(hijackRule);
        } else {
          routeRules.splice(insertAt, 0, hijackRule);
        }
      }
      route.rules = routeRules;
    }

    if (config.route && typeof config.route === 'object') {
      delete config.route.geoip;
      delete config.route.geosite;
    }
    if (isEmptyDirectOutbound(config.ntp?.detour)) {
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

    return orderSingboxTopLevelKeys(config);
  } catch {
    return null;
  }
}

/**
 * Declarative table of known upstream / subconverter error patterns.
 * Append new `{ match, message }` entries here as new error signatures are discovered.
 */
const SUBCONVERTER_ERROR_RULES = Object.freeze([
  {
    match: /proxy-group type has no equivalent|no equivalent selector or urltest/i,
    message: '规则模板包含目标内核不支持的策略组类型',
  },
  {
    match: /routing rule is missing its value/i,
    message: '规则模板含空值或无效路由规则（不兼容 Sing-Box 转换）',
  },
  {
    match: /no nodes were found|no valid nodes/i,
    message: '未识别到有效节点',
  },
  {
    match: /error.*(?:downloading|fetching).*config|failed to fetch.*config|cannot download.*config/i,
    message: '转换后端拉取远程规则模板失败',
  },
  {
    match: /error.*parsing.*regexp|opening parenthesis without closing/i,
    message: '规则模板含损坏的正则规则（例如含逗号的 DOMAIN-REGEX）',
  },
  {
    match: /exceeded cpu time|worker exceeded resource|\b1102\b/i,
    message: 'Worker CPU 或资源超限',
  },
  {
    match: /worker threw exception|\b1101\b/i,
    message: 'Worker 运行异常',
  },
  {
    match: /bad gateway/i,
    message: '上游网关错误（Bad Gateway）',
  },
  {
    match: /gateway time-?out/i,
    message: '上游网关超时（Gateway Timeout）',
  },
]);

/**
 * Extract a concise `<title>` text from an HTML error page without exposing markup.
 * @param {string} html
 * @returns {string}
 */
function extractHtmlErrorTitle(html) {
  const match = String(html || '').match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  if (!match) return '';
  return match[1]
    .replace(/<[^>]+>/g, '')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/gi, '&')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 80);
}

/**
 * Format an upstream HTTP error response body into a concise, human-readable message.
 * Strips HTML error-page boilerplate (e.g. Cloudflare / Nginx 502 pages), extracts `<title>`
 * when available, and matches known error rules while keeping short raw clues for debugging.
 * @param {number} status
 * @param {string} body
 * @returns {string}
 */
export function formatUpstreamErrorSnippet(status, body) {
  const trimmed = String(body ?? '').trim();
  if (!trimmed) return '';

  if (isHtmlDocument(trimmed)) {
    const title = extractHtmlErrorTitle(trimmed);
    const matched = title ? SUBCONVERTER_ERROR_RULES.find((r) => r.match.test(title)) : null;
    if (matched) return `${matched.message}（${title}）`;
    if (title) return `${title}（HTML 错误页）`;
    if (status === 502) return '上游网关错误（HTML 错误页）';
    if (status === 503) return '上游服务暂不可用（HTML 错误页）';
    if (status === 504) return '上游响应超时（HTML 错误页）';
    if (status >= 520 && status <= 527) return `Cloudflare 源站连接异常（HTTP ${status}）`;
    return '返回了 HTML 错误页';
  }

  const compact = trimmed.replace(/\s+/g, ' ').slice(0, 160);
  const matched = SUBCONVERTER_ERROR_RULES.find((r) => r.match.test(compact));
  return matched ? `${matched.message}（${compact}）` : compact;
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

    const contentLengthHeader = Number(response.headers.get('content-length') || 0);
    if (Number.isFinite(contentLengthHeader) && contentLengthHeader > MAX_CONVERTED_RESPONSE_BYTES) {
      response.body?.cancel?.().catch(() => {});
      throw new Error(`响应体积过大 (${Math.round(contentLengthHeader / 1024 / 1024)}MB，上限 10MB)`);
    }
    const bodyBuffer = await readResponseBufferWithLimit(response, MAX_CONVERTED_RESPONSE_BYTES);
    const body = SUBCONVERTER_TEXT_DECODER.decode(bodyBuffer);
    if (!response.ok) {
      const snippet = formatUpstreamErrorSnippet(response.status, body);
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
        parsed = JSON.parse(body.replace(/^\uFEFF/, ''));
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
