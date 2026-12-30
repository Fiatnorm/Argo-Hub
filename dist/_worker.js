// Auto-generated single-file Cloudflare Worker bundle.
// Source modules live under ./src/ (run `node build.mjs` to rebuild).

// ==================== src/assets.js ====================
/**
 * Embedded AGH (Argo-Hub) brand icons & favicons (160x160 PNG).
 * Light icon: dark cube for light backgrounds.
 * Dark icon: white cube for dark backgrounds.
 */

const APP_ICON_MIME = 'image/png';

const APP_ICON_LIGHT_PNG_BASE64 = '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';
const APP_ICON_DARK_PNG_BASE64 = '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c4155513OM2hCQzAFdwivpdffrnoDLiGc4RHP2JR1CmkisgEaP3r1KmTmTx5sifECy64wFbn8traWvPEE094QuRq/eyzz3Jt7qCQAbiZNGmSxxVLKtwV9jAGjhEenMO9vz3scuQCtA737t3b2xvOnDnT9OhR/G3CTz/91EyYMMEjVx+Q836jPTUGebQm6P058+STT3rc3HXXXQau/BbBKdwiTLj2t0dVjo0AIWDfffc1l156qSdEPods164d1QV4++23DcsHy8urr75a0JbFAhzAxdVXX23gxs8BHMIlwoNbOPb3ibIcKwFaIo4++mhzww03eELkc8mDDy7+I5QvvfSSd8Vff/315v33+R1Ke3Y2cnzGd8QHF36v4Yz3+xAeXMKpv08cyrEUoCWmS5cuZsqUKZ4QzznHe8DGNnn59u3bzcMPP+wJ8f777zdbtmzx6tP8Hz7iK8LDdzjw+ztw4ECPM/rBob89TuVYC9ASdfbZZ3svUvjcsnv37rY6l3/yySfm1ltv9d62efbZZ72/3ZFrTMkBf5ME3xAevuKz37VTTjnFwNGsWbMMnPnb41hOhAAhrmXLlp7AeAXHkxvHHnss1QXgYybe6eczztdff72gLckFfEF4+LZs2bIiV+ACThAevsNVUaeYViRGgJa/Nm3amJtvvtm7I1522WXmgAP40r9trcvzP2hfu5YfWqirT9r/2D5+/Hjvwps7d26R+fgOB1yUcAI3RZ2qXNHc4RMnQOvwqaeeah566CFPiP369bPVufyrr77yliPuCDxq9M033+Ta4n6ArQ8++KAnvKlTpxp88duMzwgPDuDC356UcmIFaAk+77zzvA33PffcY0466SRbnctXr15tWJ4QYqmHLXMdY3LwwgsveMIbO3aswXa/WfiIr7y6xXd/e9LKiRcghB966KFmxIgRnhDHjBljjjzySKoLsGTJEsMeikeM/I+bF3SMqIBN2MZeD1v9ZuATviE8fMVnf58kllMhQEv8cccdZ+68805PiBdddJGpqamxTV7+008/maeeesoTIo8cxeGxL2zAFi4ObMNGz9j6/2pqagy+IDx8w8f6plRkqRKgjUivXr28vSFBO+OMM2x1Lufv+7KMEXQeQeKRpVxjSAfMydzYgC3Y5J8a2/GBvR4++dvTUE6lAG1gBg8e7N0N+QyZPyxt622+atUqw7KGCBYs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';

const APP_ICON_LIGHT_DATA_URI = `data:image/png;base64,${APP_ICON_LIGHT_PNG_BASE64}`;
const APP_ICON_DARK_DATA_URI = `data:image/png;base64,${APP_ICON_DARK_PNG_BASE64}`;

function decodeBase64Bytes(base64) {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

let cachedLightIconBytes = null;
let cachedDarkIconBytes = null;

function getAppIconLightBytes() {
  if (!cachedLightIconBytes) {
    cachedLightIconBytes = decodeBase64Bytes(APP_ICON_LIGHT_PNG_BASE64);
  }
  return cachedLightIconBytes;
}

function getAppIconDarkBytes() {
  if (!cachedDarkIconBytes) {
    cachedDarkIconBytes = decodeBase64Bytes(APP_ICON_DARK_PNG_BASE64);
  }
  return cachedDarkIconBytes;
}

// ==================== src/config.js ====================
/**
 * Default constants, KV-backed configuration loader/saver (EdgeTunnel style),
 * and strict validation utilities for Argo-Hub (AGH).
 */

const DEFAULT_SUB_CONVERTER_BACKENDS = Object.freeze([
  'https://api.v1.mk',
  'https://url.v1.mk',
]);

const DEFAULTS = Object.freeze({
  SUB_CONVERTER_BACKEND: DEFAULT_SUB_CONVERTER_BACKENDS[0],
  SUB_CONVERTER_CONFIG:
    'https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/refs/heads/master/Clash/config/ACL4SSR_Online_Mini_MultiMode.ini',
  SINGBOX_SUB_CONVERTER_CONFIG:
    'https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/refs/heads/master/Clash/config/ACL4SSR_Online_Mini.ini',
  SUB_NAME: 'Argo-Hub',
  FETCH_TIMEOUT_MS: 12000,
  BACKEND_CHECK_TIMEOUT_MS: 4500,
  REMOTE_CACHE_TTL_MS: 20000,
  REMOTE_CACHE_MAX_ENTRIES: 32,
  UPDATE_INTERVAL_HOURS: '24',
  KV_CONFIG_KEY: 'config.json',
});

const CONFIG_TEXT_ENCODER = new TextEncoder();

const CONFIG_FIELDS = Object.freeze([
  'rawNodeUrl',
  'preferredIpUrl',
  'customHostSniUrl',
  'subConverterBackend',
  'subConverterConfig',
  'subName',
]);

/**
 * Strip surrounding whitespace from a string value.
 */
function cleanString(value) {
  if (typeof value !== 'string') return '';
  return value.trim();
}

/**
 * Normalize a backend URL (strip trailing slashes).
 */
function normalizeBackendUrl(raw) {
  const value = cleanString(raw);
  if (!value) return '';
  return value.replace(/\/+$/, '');
}

/**
 * Check whether a Cloudflare KV namespace binding (`env.KV`) is available.
 */
function hasKvBinding(env = {}) {
  return Boolean(
    env &&
      env.KV &&
      typeof env.KV.get === 'function' &&
      typeof env.KV.put === 'function'
  );
}

/**
 * Validate a single HTTP(S) URL. Returns URL instance or throws a descriptive Error.
 */
function validateHttpUrl(value, label) {
  const trimmed = cleanString(value);
  if (!trimmed) {
    throw new Error(`${label} 未配置`);
  }
  if (/[\s\r\n,;]/.test(trimmed)) {
    throw new Error(`${label} 仅允许填写单个有效链接`);
  }
  let parsed;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new Error(`${label} 不是合法的 URL: ${trimmed}`);
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error(`${label} 仅支持 http:// 或 https:// 协议`);
  }
  return parsed;
}

/**
 * Non-throwing check for whether a string is a single valid HTTP(S) URL.
 */
function isValidHttpUrl(value) {
  try {
    validateHttpUrl(value, 'URL');
    return true;
  } catch {
    return false;
  }
}

/**
 * @typedef {Object} ConfigDefaults
 * @property {string} rawNodeUrl
 * @property {string} preferredIpUrl
 * @property {string} customHostSniUrl
 * @property {string} subConverterBackend
 * @property {string} subConverterConfig
 * @property {string} subName
 */

/**
 * @typedef {Object} ResolvedConfig
 * @property {string} key
 * @property {boolean} kvBound
 * @property {boolean} kvHasConfig
 * @property {string} [kvError]
 * @property {string} rawNodeUrl
 * @property {string} preferredIpUrl
 * @property {string} customHostSniUrl
 * @property {string} subConverterBackend
 * @property {string} subConverterConfig
 * @property {string} subName
 * @property {ConfigDefaults} defaults
 */

/**
 * Compute startup and subscription readiness flags from resolved config.
 * - Both KEY and KV are required to start the project.
 * - Both RAW_NODE_URL and PREFERRED_IP_URL are required to unlock Subs.
 * @param {Partial<ResolvedConfig>} [config]
 */
function getReadinessState(config = {}) {
  const missingKey = !cleanString(config.key);
  const missingKv = !Boolean(config.kvBound);
  const startupLocked = missingKey || missingKv;
  const rawNodeUrlValid = isValidHttpUrl(config.rawNodeUrl);
  const preferredIpUrlValid = isValidHttpUrl(config.preferredIpUrl);
  const missingRawNodeUrl = !rawNodeUrlValid;
  const missingPreferredIpUrl = !preferredIpUrlValid;
  const subsUnlocked = !startupLocked && rawNodeUrlValid && preferredIpUrlValid;

  return {
    missingKey,
    missingKv,
    startupLocked,
    missingRawNodeUrl,
    missingPreferredIpUrl,
    subsUnlocked,
  };
}

/**
 * Validate RAW_NODE_URL:
 * - Must be a single valid http:// or https:// URL
 * - Does NOT check whether the URL pathname ends with `/raw`;
 *   content format validation (vless/vmess/trojan/ss raw URIs) happens after fetching.
 */
function validateRawNodeUrl(value) {
  return validateHttpUrl(value, 'RAW_NODE_URL').toString();
}

/**
 * Build default configuration object from Worker `env` + built-in defaults.
 * @param {Record<string, any>} [env]
 * @returns {ConfigDefaults}
 */
function getEnvDefaults(env = {}) {
  return {
    rawNodeUrl: cleanString(env.RAW_NODE_URL),
    preferredIpUrl: cleanString(env.PREFERRED_IP_URL),
    customHostSniUrl: cleanString(env.CUSTOM_HOST_SNI_URL),
    subConverterBackend: normalizeBackendUrl(cleanString(env.SUB_CONVERTER_BACKEND)),
    subConverterConfig:
      cleanString(env.SUB_CONVERTER_CONFIG) || DEFAULTS.SUB_CONVERTER_CONFIG,
    subName: cleanString(env.SUB_NAME) || DEFAULTS.SUB_NAME,
  };
}

/**
 * Sanitize an untrusted config object using the strict field whitelist.
 */
function pickStoredConfig(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return {};
  }
  const picked = {};
  for (const field of CONFIG_FIELDS) {
    if (Object.prototype.hasOwnProperty.call(input, field) && typeof input[field] === 'string') {
      picked[field] =
        field === 'subConverterBackend'
          ? normalizeBackendUrl(input[field])
          : cleanString(input[field]);
    }
  }
  return picked;
}

/**
 * Resolve configuration synchronously from Worker `env` and an optional KV config object.
 * Query parameter overrides are intentionally NOT supported; config persists in KV.
 * @param {Record<string, any>} [env]
 * @param {Record<string, any>|null} [storedConfig]
 * @returns {ResolvedConfig}
 */
function resolveConfig(env = {}, storedConfig = null) {
  const key = cleanString(env.KEY);
  const defaults = getEnvDefaults(env);
  const saved = pickStoredConfig(storedConfig);
  const hasSaved = (field) => Object.prototype.hasOwnProperty.call(saved, field);

  const rawNodeUrl = hasSaved('rawNodeUrl') ? saved.rawNodeUrl : defaults.rawNodeUrl;
  const preferredIpUrl = hasSaved('preferredIpUrl')
    ? saved.preferredIpUrl
    : defaults.preferredIpUrl;
  const customHostSniUrl = hasSaved('customHostSniUrl')
    ? saved.customHostSniUrl
    : defaults.customHostSniUrl;
  const subConverterBackend = hasSaved('subConverterBackend')
    ? saved.subConverterBackend
    : defaults.subConverterBackend;
  const subConverterConfig =
    (hasSaved('subConverterConfig') && saved.subConverterConfig
      ? saved.subConverterConfig
      : defaults.subConverterConfig) || DEFAULTS.SUB_CONVERTER_CONFIG;
  const subName =
    (hasSaved('subName') && saved.subName ? saved.subName : defaults.subName) ||
    DEFAULTS.SUB_NAME;

  return {
    key,
    kvBound: hasKvBinding(env),
    kvHasConfig: Object.keys(saved).length > 0,
    rawNodeUrl,
    preferredIpUrl,
    customHostSniUrl,
    subConverterBackend: normalizeBackendUrl(subConverterBackend),
    subConverterConfig,
    subName,
    defaults,
  };
}

/**
 * Load effective runtime configuration from Worker `env` + Cloudflare KV (`config.json`).
 * Falls back cleanly to `env` defaults if KV is unbound or unreadable.
 * @param {Record<string, any>} [env]
 * @returns {Promise<ResolvedConfig>}
 */
async function loadConfig(env = {}) {
  const kvBound = hasKvBinding(env);
  let stored = null;
  let kvError = '';

  if (kvBound) {
    try {
      const rawJson = await env.KV.get(DEFAULTS.KV_CONFIG_KEY);
      if (rawJson) {
        stored = JSON.parse(rawJson);
      }
    } catch (err) {
      kvError = err?.message || String(err);
    }
  }

  const config = resolveConfig(env, stored);
  return {
    ...config,
    kvBound,
    kvError,
  };
}

/**
 * Validate a config payload submitted from the Config UI before persisting to KV.
 * Non-empty fields are strictly validated; empty optional fields are cleared or reset to defaults.
 */
function validateConfigPayload(payload) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    throw new Error('请求体必须是有效的 JSON 对象');
  }

  const sanitized = {};
  for (const field of CONFIG_FIELDS) {
    if (Object.prototype.hasOwnProperty.call(payload, field)) {
      const val = payload[field];
      if (val !== null && val !== undefined && typeof val !== 'string') {
        throw new Error(`字段 ${field} 必须是字符串`);
      }
      sanitized[field] = cleanString(val || '');
    } else {
      sanitized[field] = '';
    }
  }

  if (sanitized.rawNodeUrl) {
    sanitized.rawNodeUrl = validateRawNodeUrl(sanitized.rawNodeUrl);
  }
  if (sanitized.preferredIpUrl) {
    sanitized.preferredIpUrl = validateHttpUrl(
      sanitized.preferredIpUrl,
      'PREFERRED_IP_URL'
    ).toString();
  }
  if (sanitized.customHostSniUrl) {
    sanitized.customHostSniUrl = validateHttpUrl(
      sanitized.customHostSniUrl,
      'CUSTOM_HOST_SNI_URL'
    ).toString();
  }
  if (sanitized.subConverterBackend) {
    sanitized.subConverterBackend = normalizeBackendUrl(
      validateHttpUrl(sanitized.subConverterBackend, 'SUB_CONVERTER_BACKEND').toString()
    );
  } else {
    sanitized.subConverterBackend = '';
  }
  if (sanitized.subConverterConfig) {
    sanitized.subConverterConfig = validateHttpUrl(
      sanitized.subConverterConfig,
      'SUB_CONVERTER_CONFIG'
    ).toString();
  } else {
    sanitized.subConverterConfig = '';
  }

  return sanitized;
}

/**
 * Persist validated configuration JSON to Cloudflare KV (`config.json`).
 */
async function saveConfigToKV(env, payload) {
  if (!hasKvBinding(env)) {
    throw new Error('未绑定 Cloudflare KV 命名空间（绑定名称必须为 KV），无法保存配置');
  }
  const validated = validateConfigPayload(payload);
  await env.KV.put(DEFAULTS.KV_CONFIG_KEY, JSON.stringify(validated, null, 2));
  return resolveConfig(env, validated);
}

/**
 * Reset KV-stored config back to defaults (env vars / built-in defaults).
 */
async function resetConfigInKV(env) {
  if (!hasKvBinding(env)) {
    throw new Error('未绑定 Cloudflare KV 命名空间（绑定名称必须为 KV），无法重置配置');
  }
  if (typeof env.KV.delete === 'function') {
    await env.KV.delete(DEFAULTS.KV_CONFIG_KEY);
  } else {
    await env.KV.put(DEFAULTS.KV_CONFIG_KEY, JSON.stringify({}, null, 2));
  }
  return resolveConfig(env, null);
}

/**
 * Validate resolved config URLs required to generate subscriptions and return normalized copy.
 * @param {ResolvedConfig} config
 * @returns {ResolvedConfig}
 */
function validateResolvedConfig(config) {
  const rawNodeUrl = validateRawNodeUrl(config.rawNodeUrl);
  const preferredIpUrl = validateHttpUrl(config.preferredIpUrl, 'PREFERRED_IP_URL').toString();
  const customHostSniUrl = config.customHostSniUrl
    ? validateHttpUrl(config.customHostSniUrl, 'CUSTOM_HOST_SNI_URL').toString()
    : '';
  const subConverterBackend = config.subConverterBackend
    ? normalizeBackendUrl(
        validateHttpUrl(config.subConverterBackend, 'SUB_CONVERTER_BACKEND').toString()
      )
    : '';
  const subConverterConfig = config.subConverterConfig
    ? validateHttpUrl(config.subConverterConfig, 'SUB_CONVERTER_CONFIG').toString()
    : DEFAULTS.SUB_CONVERTER_CONFIG;

  return {
    ...config,
    rawNodeUrl,
    preferredIpUrl,
    customHostSniUrl,
    subConverterBackend,
    subConverterConfig,
  };
}

/**
 * Constant-time string comparison to avoid timing attacks on KEY.
 */
function timingSafeEqualStr(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  const bufA = CONFIG_TEXT_ENCODER.encode(a);
  const bufB = CONFIG_TEXT_ENCODER.encode(b);
  const maxLen = Math.max(bufA.length, bufB.length);
  let diff = bufA.length ^ bufB.length;
  for (let i = 0; i < maxLen; i++) {
    diff |= (bufA[i] ?? 0) ^ (bufB[i] ?? 0);
  }
  return diff === 0;
}

// ==================== src/ip-parser.js ====================
/**
 * Remote text fetching & parsing for preferred IPs/domains and custom SNI/Host domains.
 */


const MAX_REMOTE_TEXT_BYTES = 5 * 1024 * 1024;
const DOMAIN_HOSTNAME_RE =
  /^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;

/**
 * Validate a domain hostname according to RFC length and label rules.
 */
function isValidDomain(host) {
  return typeof host === 'string' && host.length > 0 && host.length <= 253 && DOMAIN_HOSTNAME_RE.test(host);
}

/**
 * Validate a bare IPv6 literal strictly via WHATWG URL parsing.
 */
function isValidIPv6(host) {
  if (!/^[0-9a-fA-F:]+$/.test(host) || !isBareIPv6(host)) return false;
  try {
    new URL(`http://[${host}]`);
    return true;
  } catch {
    return false;
  }
}

/**
 * Check if a string looks like a bare IPv6 literal (contains 2+ colons, no brackets).
 */
function isBareIPv6(host) {
  if (typeof host !== 'string' || host.startsWith('[')) return false;
  const first = host.indexOf(':');
  return first !== -1 && host.indexOf(':', first + 1) !== -1;
}

/**
 * Check if a host string is valid (IPv4, IPv6, or hostname).
 */
function isValidHost(host) {
  if (!host) return false;
  if (isValidIPv6(host)) {
    return true;
  }
  // IPv4
  if (/^\d{1,3}(?:\.\d{1,3}){3}$/.test(host)) {
    return host.split('.').every((oct) => {
      const n = Number(oct);
      return Number.isInteger(n) && n >= 0 && n <= 255;
    });
  }
  return isValidDomain(host);
}

const WILDCARD_CHARS = 'abcdefghijklmnopqrstuvwxyz0123456789';

/**
 * Expand `*` wildcard placeholders in a hostname to random lowercase alphanumeric labels
 * (3-15 chars per `*`, adapted from EdgeTunnel).
 * @param {string} host
 * @param {() => number} [rng]
 * @returns {string}
 */
function expandWildcardHost(host, rng = Math.random) {
  if (typeof host !== 'string' || !host.includes('*')) return host;
  return host.replace(/\*/g, () => {
    const len = Math.floor(rng() * 13) + 3;
    let out = '';
    for (let i = 0; i < len; i++) {
      out += WILDCARD_CHARS[Math.floor(rng() * WILDCARD_CHARS.length)];
    }
    return out;
  });
}

/**
 * Parse a single CSV line supporting double-quoted fields.
 * @param {string} line
 * @returns {string[]}
 */
function splitCsvLine(line) {
  const result = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

/**
 * Detect whether lines represent a supported preferred-IP CSV format
 * (CloudflareST Chinese or English headers) and return column indices.
 * Keeps all valid TCP ports (1-65535); does NOT filter by TLS column.
 * @param {string[]} lines
 * @returns {{ ipIdx: number, portIdx: number } | null}
 */
function detectCsvColumns(lines) {
  if (lines.length < 2) return null;
  const first = lines[0].replace(/^\uFEFF/, '').trim();
  if (!first.includes(',')) return null;

  const headers = splitCsvLine(first).map((h) => h.trim().toLowerCase());
  const ipIdx = headers.findIndex(
    (h) =>
      h === 'ip地址' ||
      h === 'ip address' ||
      h === 'ip' ||
      h === 'host' ||
      h === 'address' ||
      h.includes('ip地址') ||
      h.includes('ip address')
  );
  if (ipIdx === -1) return null;

  const looksLikeHeader = headers.some(
    (h) =>
      h === '端口' ||
      h === 'port' ||
      h === '数据中心' ||
      h === 'colo' ||
      h === 'datacenter' ||
      h.includes('延迟') ||
      h.includes('delay') ||
      h.includes('latency') ||
      h.includes('下载速度') ||
      h.includes('speed') ||
      h === 'tls'
  );
  if (!looksLikeHeader) return null;

  const portIdx = headers.findIndex((h) => h === '端口' || h === 'port' || h.includes('端口'));
  return { ipIdx, portIdx };
}

/**
 * Parse a single preferred IP / domain line into `{ host, uriHost, port }`.
 * - Ignores empty lines, comment lines, and everything after `#`
 * - Expands wildcard `*` in hostnames to random lowercase alphanumeric labels
 * - Wraps IPv6 addresses in brackets for `uriHost`, keeps bare for `host` (VMess JSON `add`)
 * - Defaults missing port to `443`
 * - Accepts any valid TCP port (1-65535), including high/custom TLS ports
 *
 * Returns `{ entry }` if valid, or `{ ignored: true, reason }` if skipped.
 * @param {string} rawLine
 * @param {() => number} [rng]
 */
function parsePreferredEntry(rawLine, rng = Math.random) {
  if (typeof rawLine !== 'string') {
    return { ignored: true, reason: 'empty' };
  }

  // Strip BOM and inline remarks after '#'
  let line = rawLine.replace(/^\uFEFF/, '');
  const hashIdx = line.indexOf('#');
  if (hashIdx !== -1) {
    line = line.slice(0, hashIdx);
  }
  line = line.trim();

  if (!line || line.startsWith('//') || line.startsWith(';')) {
    return { ignored: true, reason: 'comment_or_empty' };
  }

  let host = '';
  let portStr = '';

  if (line.startsWith('[')) {
    // Bracketed IPv6: [2606:4700::1] or [2606:4700::1]:443
    const match = line.match(/^\[([0-9a-fA-F:]+)\](?::(\d+))?$/);
    if (!match) {
      return { ignored: true, reason: 'invalid_format' };
    }
    host = match[1];
    portStr = match[2] || '443';
  } else if (isBareIPv6(line)) {
    // Bare IPv6 without port: 2606:4700::1
    if (!/^[0-9a-fA-F:]+$/.test(line)) {
      return { ignored: true, reason: 'invalid_format' };
    }
    host = line;
    portStr = '443';
  } else {
    // IPv4 or domain with optional :port
    const colonIdx = line.lastIndexOf(':');
    if (colonIdx !== -1) {
      host = line.slice(0, colonIdx).trim();
      portStr = line.slice(colonIdx + 1).trim();
    } else {
      host = line;
      portStr = '443';
    }
  }

  if (host.includes('*')) {
    host = expandWildcardHost(host, rng);
  }

  if (!isValidHost(host)) {
    return { ignored: true, reason: 'invalid_host' };
  }

  if (!/^\d+$/.test(portStr)) {
    return { ignored: true, reason: 'invalid_port' };
  }

  const port = Number(portStr);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    return { ignored: true, reason: 'invalid_port' };
  }

  const uriHost = isBareIPv6(host) ? `[${host}]` : host;
  return {
    entry: {
      host,     // bare host (used by VMess JSON `add`)
      uriHost,  // bracketed for IPv6 (used by URI formats)
      port,
    },
  };
}

/**
 * Parse a complete preferred IP / domain text or CSV list.
 * Supports plain TXT (`IP/domain[:port][#remark]`), wildcard domains (`*.example.com`),
 * and CloudflareST-compatible CSV formats (keeping all valid TCP ports 1-65535).
 * Returns `{ entries, stats }`.
 * @param {string} text
 * @param {{ rng?: () => number }} [options]
 */
function parsePreferredIPList(text, { rng = Math.random } = {}) {
  const rawLines = String(text || '').replace(/^\uFEFF/, '').split(/\r?\n/);
  const nonEmptyLines = rawLines
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith('#') && !l.startsWith('//') && !l.startsWith(';'));
  const entries = [];
  const seen = new Set();
  const stats = {
    totalLines: rawLines.length,
    validCount: 0,
    duplicateSkipped: 0,
    invalidSkipped: 0,
  };

  const recordCandidate = (rawLine) => {
    const result = parsePreferredEntry(rawLine, rng);
    if (result.ignored) {
      if (result.reason !== 'comment_or_empty' && result.reason !== 'empty') {
        stats.invalidSkipped++;
      }
      return;
    }
    const key = `${result.entry.uriHost.toLowerCase()}:${result.entry.port}`;
    if (seen.has(key)) {
      stats.duplicateSkipped++;
      return;
    }
    seen.add(key);
    entries.push(result.entry);
  };

  const csvCols = detectCsvColumns(nonEmptyLines);
  if (csvCols) {
    for (let i = 1; i < nonEmptyLines.length; i++) {
      const cols = splitCsvLine(nonEmptyLines[i]);
      const rawHost = (cols[csvCols.ipIdx] || '').trim();
      if (!rawHost) {
        stats.invalidSkipped++;
        continue;
      }
      const rawPort = csvCols.portIdx !== -1 ? (cols[csvCols.portIdx] || '').trim() : '';
      let candidate = rawHost;
      if (rawPort) {
        if (isBareIPv6(rawHost)) {
          candidate = `[${rawHost}]:${rawPort}`;
        } else if (
          (!rawHost.startsWith('[') && rawHost.includes(':')) ||
          (rawHost.startsWith('[') && rawHost.includes(']:'))
        ) {
          candidate = rawHost;
        } else {
          candidate = `${rawHost}:${rawPort}`;
        }
      }
      recordCandidate(candidate);
    }
    stats.validCount = entries.length;
    return { entries, stats };
  }

  for (const line of rawLines) {
    recordCandidate(line);
  }

  stats.validCount = entries.length;
  return { entries, stats };
}

/**
 * Parse a custom SNI / Host domain list (one domain per line).
 * Ignores empty lines, comment lines, and inline `#` remarks.
 * Returns `{ domains, stats }`.
 */
function parseDomainList(text) {
  const lines = String(text || '').split(/\r?\n/);
  const domains = [];
  const seen = new Set();
  const stats = {
    totalLines: lines.length,
    validCount: 0,
    duplicateSkipped: 0,
    invalidSkipped: 0,
  };

  for (const rawLine of lines) {
    let line = rawLine.replace(/^\uFEFF/, '');
    const hashIdx = line.indexOf('#');
    if (hashIdx !== -1) line = line.slice(0, hashIdx);
    line = line.trim();

    if (!line || line.startsWith('//') || line.startsWith(';')) continue;

    // Strip optional scheme, query, or trailing path if user pasted a URL
    line = line.replace(/^https?:\/\//i, '').split(/[/?]/)[0].split(':')[0].trim().toLowerCase();

    if (!isValidDomain(line)) {
      stats.invalidSkipped++;
      continue;
    }

    if (seen.has(line)) {
      stats.duplicateSkipped++;
      continue;
    }
    seen.add(line);
    domains.push(line);
  }

  stats.validCount = domains.length;
  return { domains, stats };
}

/**
 * Decode an ArrayBuffer trying UTF-8 / GB18030 / GBK / GB2312 based on Content-Type charset hint
 * (adapted from EdgeTunnel's GB/UTF-8 auto-decoding).
 * @param {ArrayBuffer} buffer
 * @param {string} [contentType]
 * @returns {string}
 */
function decodeResponseText(buffer, contentType = '') {
  const charset = String(contentType || '').toLowerCase().match(/charset=([^\s;]+)/)?.[1] || '';
  const decoders =
    charset.includes('gb')
      ? ['gb18030', 'gbk', 'gb2312', 'utf-8']
      : ['utf-8', 'gb18030', 'gbk', 'gb2312'];

  for (const encoding of decoders) {
    try {
      return new TextDecoder(encoding, { fatal: true, ignoreBOM: false }).decode(buffer);
    } catch {
      // Encoding unsupported in runtime or byte sequence invalid for this charset
    }
  }
  return new TextDecoder('utf-8').decode(buffer);
}

const REMOTE_FETCH_CACHE = new WeakMap();
let remoteCacheEpoch = 0;

function getFetchCacheBucket(fetchImpl) {
  const key = typeof fetchImpl === 'function' ? fetchImpl : fetch;
  let bucket = REMOTE_FETCH_CACHE.get(key);
  if (!bucket) {
    bucket = { entries: new Map(), inflight: new Map() };
    REMOTE_FETCH_CACHE.set(key, bucket);
  }
  return bucket;
}

/**
 * Invalidate in-memory remote text cache (e.g. after saving or resetting KV config).
 * Also advances `remoteCacheEpoch` so stale in-flight fetches won't repopulate cache.
 * @param {typeof fetch | null} [fetchImpl]
 */
function clearRemoteTextCache(fetchImpl = null) {
  remoteCacheEpoch += 1;
  if (fetchImpl && typeof fetchImpl === 'function') {
    const bucket = REMOTE_FETCH_CACHE.get(fetchImpl);
    if (bucket) bucket.entries.clear();
  }
}

/**
 * Read a Response body into an ArrayBuffer while enforcing a strict byte limit,
 * preventing unbounded memory buffering when `Content-Length` is absent or inaccurate.
 * @param {Response} response
 * @param {number} maxBytes
 * @returns {Promise<ArrayBuffer>}
 */
async function readResponseBufferWithLimit(response, maxBytes) {
  const limitMb = Math.max(1, Math.round(maxBytes / 1024 / 1024));
  if (!response.body || typeof response.body.getReader !== 'function') {
    const buffer = await response.arrayBuffer();
    if (buffer.byteLength > maxBytes) {
      throw new Error(`响应体积过大 (${Math.round(buffer.byteLength / 1024 / 1024)}MB，上限 ${limitMb}MB)`);
    }
    return buffer;
  }

  const reader = response.body.getReader();
  const chunks = [];
  let total = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > maxBytes) {
        await reader.cancel().catch(() => {});
        throw new Error(`响应体积过大 (>${limitMb}MB，上限 ${limitMb}MB)`);
      }
      chunks.push(value);
    }
  } finally {
    if (reader.releaseLock) {
      try {
        reader.releaseLock();
      } catch {}
    }
  }

  const combined = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    combined.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return combined.buffer;
}

/**
 * Fetch remote text with GBK/UTF-8 encoding detection, streaming 5MB size limit, timeout,
 * isolate-level short-TTL memory caching, and in-flight request coalescing.
 * @param {string} url
 * @param {string} label
 * @param {typeof fetch} [fetchImpl]
 * @param {number} [timeoutMs]
 * @param {{ cacheTtlMs?: number }} [options]
 * @returns {Promise<string>}
 */
async function fetchRemoteText(
  url,
  label,
  fetchImpl = fetch,
  timeoutMs = DEFAULTS.FETCH_TIMEOUT_MS,
  { cacheTtlMs = DEFAULTS.REMOTE_CACHE_TTL_MS } = {}
) {
  const useCache = Number.isFinite(cacheTtlMs) && cacheTtlMs > 0;
  const bucket = useCache ? getFetchCacheBucket(fetchImpl) : null;
  const requestEpoch = remoteCacheEpoch;

  if (bucket) {
    const cached = bucket.entries.get(url);
    if (cached) {
      if (cached.epoch === remoteCacheEpoch && Date.now() < cached.expiresAt) {
        return cached.text;
      }
      bucket.entries.delete(url);
    }

    const pending = bucket.inflight.get(url);
    if (pending && pending.epoch === remoteCacheEpoch) {
      return pending.promise;
    }
  }

  const promise = (async () => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const response = await fetchImpl(url, {
        method: 'GET',
        headers: {
          'User-Agent': 'Argo-Hub/1.0',
          Accept: 'text/plain, text/csv, */*',
        },
        signal: controller.signal,
        cf: { cacheTtl: 0 },
      });
      if (!response.ok) {
        response.body?.cancel?.().catch(() => {});
        throw new Error(`HTTP ${response.status} ${response.statusText}`.trim());
      }
      const contentLengthHeader = Number(response.headers.get('content-length') || 0);
      if (Number.isFinite(contentLengthHeader) && contentLengthHeader > MAX_REMOTE_TEXT_BYTES) {
        response.body?.cancel?.().catch(() => {});
        throw new Error(`响应体积过大 (${Math.round(contentLengthHeader / 1024 / 1024)}MB，上限 5MB)`);
      }
      const contentType = response.headers.get('content-type') || '';
      const buffer = await readResponseBufferWithLimit(response, MAX_REMOTE_TEXT_BYTES);
      const text = decodeResponseText(buffer, contentType);

      if (bucket && requestEpoch === remoteCacheEpoch) {
        const now = Date.now();
        if (bucket.entries.size >= DEFAULTS.REMOTE_CACHE_MAX_ENTRIES) {
          for (const [k, v] of bucket.entries) {
            if (v.epoch !== remoteCacheEpoch || now >= v.expiresAt) {
              bucket.entries.delete(k);
            }
          }
          if (bucket.entries.size >= DEFAULTS.REMOTE_CACHE_MAX_ENTRIES) {
            const oldestKey = bucket.entries.keys().next().value;
            if (oldestKey !== undefined) bucket.entries.delete(oldestKey);
          }
        }
        bucket.entries.set(url, {
          text,
          expiresAt: now + cacheTtlMs,
          epoch: requestEpoch,
        });
      }

      return text;
    } catch (err) {
      const reason =
        err && err.name === 'AbortError'
          ? `请求超时 (${timeoutMs}ms)`
          : err?.message || String(err);
      throw new Error(`获取 ${label} 失败: ${reason}`);
    } finally {
      clearTimeout(timer);
      if (bucket && bucket.inflight.get(url)?.promise === promise) {
        bucket.inflight.delete(url);
      }
    }
  })();

  if (bucket) {
    bucket.inflight.set(url, { promise, epoch: requestEpoch });
  }
  return promise;
}

// ==================== src/allocator.js ====================
/**
 * Balanced random allocation algorithms:
 * 1. Preferred IP -> Raw Nodes allocation (M >= N and M < N rules, naming, ordering)
 * 2. Custom SNI / Host domain pool (balanced Fisher-Yates shuffle)
 */

/**
 * In-place Fisher-Yates shuffle returning a new shuffled array.
 * `rng` defaults to `Math.random` and can be injected for deterministic tests.
 */
function fisherYatesShuffle(items, rng = Math.random) {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Select `count` unique indices uniformly at random from `[0, total - 1]`.
 */
function sampleUniqueIndices(total, count, rng = Math.random) {
  if (count <= 0 || total <= 0) return new Set();
  if (count >= total) {
    return new Set(Array.from({ length: total }, (_, i) => i));
  }
  const indices = Array.from({ length: total }, (_, i) => i);
  const shuffled = fisherYatesShuffle(indices, rng);
  return new Set(shuffled.slice(0, count));
}

/**
 * Format 1-based sequence index as zero-padded two digits (01, 02, ..., 09, 10, ..., 100).
 */
function formatSequence(seq) {
  return String(seq).padStart(2, '0');
}

/**
 * Allocate preferred IPs to raw nodes according to specification 3.1:
 *
 * Let M = preferredIPs.length, N = rawNodes.length.
 * Preferred IPs are assigned strictly in list order (matching edgetunnel).
 * - M >= N:
 *   1. Each node gets floor(M / N) preferred IPs.
 *   2. Remaining M % N preferred IPs are assigned to M % N distinct randomly chosen nodes.
 *   3. Each generated node is named `${originalName}-${pad2(seq)}` starting from `01`.
 * - M < N:
 *   1. Randomly pick M distinct nodes; each gets 1 preferred IP in list order and is named `${originalName}-01`.
 *   2. Remaining N - M nodes keep their ORIGINAL address/port AND ORIGINAL name (no suffix).
 * - Output ordering:
 *   Ordered by original node index (0..N-1), with each node's variants strictly ascending -01, -02, -03...
 *
 * Returns array of plan entries:
 * `{ node, target: { host, uriHost, port } | null, remark: string, usedPreferred: boolean }`
 */
function allocatePreferredIPs(rawNodes, preferredIPs, rng = Math.random) {
  const N = rawNodes.length;
  const M = preferredIPs.length;

  if (N === 0) return [];

  if (M === 0) {
    return rawNodes.map((node) => ({
      node,
      target: null,
      remark: node.remark,
      usedPreferred: false,
    }));
  }

  const plan = [];

  if (M >= N) {
    const base = Math.floor(M / N);
    const rem = M % N;
    const bonusSet = sampleUniqueIndices(N, rem, rng);

    let ipCursor = 0;
    for (let i = 0; i < N; i++) {
      const node = rawNodes[i];
      const count = base + (bonusSet.has(i) ? 1 : 0);
      for (let seq = 1; seq <= count; seq++) {
        plan.push({
          node,
          target: preferredIPs[ipCursor++],
          remark: `${node.remark}-${formatSequence(seq)}`,
          usedPreferred: true,
        });
      }
    }
  } else {
    // M < N
    const selectedSet = sampleUniqueIndices(N, M, rng);
    let ipCursor = 0;
    for (let i = 0; i < N; i++) {
      const node = rawNodes[i];
      if (selectedSet.has(i)) {
        plan.push({
          node,
          target: preferredIPs[ipCursor++],
          remark: `${node.remark}-01`,
          usedPreferred: true,
        });
      } else {
        plan.push({
          node,
          target: null,
          remark: node.remark,
          usedPreferred: false,
        });
      }
    }
  }

  return plan;
}

/**
 * Build a balanced, randomly shuffled domain assignment pool of length K from D domains:
 * - Each domain appears `floor(K / D)` times
 * - Remaining `K % D` slots are drawn randomly without replacement from the D domains
 * - The resulting length-K array is shuffled via Fisher-Yates
 *
 * Guarantees: max(count) - min(count) <= 1 for any two domains.
 */
function buildBalancedDomainPool(domains, totalNodes, rng = Math.random) {
  const D = domains.length;
  const K = totalNodes;
  if (D === 0 || K <= 0) return [];

  const base = Math.floor(K / D);
  const rem = K % D;
  const pool = [];

  for (let i = 0; i < D; i++) {
    for (let c = 0; c < base; c++) {
      pool.push(domains[i]);
    }
  }

  if (rem > 0) {
    const extraIndices = sampleUniqueIndices(D, rem, rng);
    for (const idx of extraIndices) {
      pool.push(domains[idx]);
    }
  }

  return fisherYatesShuffle(pool, rng);
}

// ==================== src/protocols.js ====================
/**
 * Protocol parsers and mutators supporting all 5 AGX / AGS node formats:
 * - vless+ws
 * - vless+xhttp
 * - trojan+ws
 * - vmess+ws
 * - ss+ws (Shadowsocks with v2ray-plugin)
 *
 * Preserves all unrelated parameters verbatim without double-encoding or reordering.
 */


const PROTOCOLS_TEXT_ENCODER = new TextEncoder();
const PROTOCOLS_TEXT_DECODER = new TextDecoder('utf-8');

/**
 * UTF-8 safe Base64 decode (handles standard, URL-safe `-`/`_`, whitespace, and missing `=`).
 */
function base64DecodeUtf8(input) {
  let clean = String(input || '').replace(/\s+/g, '').replace(/-/g, '+').replace(/_/g, '/');
  const padLen = clean.length % 4;
  if (padLen === 2) clean += '==';
  else if (padLen === 3) clean += '=';
  else if (padLen === 1) {
    throw new Error('无效的 Base64 字符串长度');
  }
  const binary = atob(clean);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return PROTOCOLS_TEXT_DECODER.decode(bytes);
}

/**
 * UTF-8 safe Base64 encode (standard Base64 with `=` padding).
 */
function base64EncodeUtf8(input) {
  const bytes = PROTOCOLS_TEXT_ENCODER.encode(String(input ?? ''));
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...chunk);
  }
  return btoa(binary);
}

/**
 * Safely decode a URI component without throwing on malformed `%` sequences.
 */
function safeDecodeURIComponent(value) {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

/**
 * Update raw query string key-value pairs in-place without disturbing unrelated parameters.
 * `updates` maps lowercase param name -> raw encoded value string (or transformer fn).
 */
function updateRawQuery(rawQuery, updates) {
  if (!rawQuery) {
    const added = [];
    for (const [k, v] of Object.entries(updates)) {
      if (typeof v === 'string') {
        added.push(`${k}=${v}`);
      }
    }
    return added.join('&');
  }

  const pairs = rawQuery.split('&');
  const seen = new Set();

  const updated = pairs.map((pair) => {
    if (!pair) return pair;
    const eqIdx = pair.indexOf('=');
    const key = eqIdx === -1 ? pair : pair.slice(0, eqIdx);
    const val = eqIdx === -1 ? '' : pair.slice(eqIdx + 1);
    const lowerKey = key.toLowerCase();

    if (Object.prototype.hasOwnProperty.call(updates, lowerKey)) {
      seen.add(lowerKey);
      const spec = updates[lowerKey];
      const nextVal = typeof spec === 'function' ? spec(val) : spec;
      return `${key}=${nextVal}`;
    }
    return pair;
  });

  // Note: for sni/host we only append if explicitly requested via string and not already present.
  // For function updaters (like plugin), we never synthesize absent params.
  for (const [k, v] of Object.entries(updates)) {
    if (!seen.has(k) && typeof v === 'string') {
      updated.push(`${k}=${v}`);
    }
  }

  return updated.join('&');
}

/**
 * Detect a query param value (raw) by case-insensitive key name.
 */
function getRawQueryParam(rawQuery, targetKey) {
  if (!rawQuery) return null;
  const lower = targetKey.toLowerCase();
  for (const pair of rawQuery.split('&')) {
    if (!pair) continue;
    const eqIdx = pair.indexOf('=');
    const key = (eqIdx === -1 ? pair : pair.slice(0, eqIdx)).toLowerCase();
    if (key === lower) {
      return eqIdx === -1 ? '' : pair.slice(eqIdx + 1);
    }
  }
  return null;
}

/**
 * Parse a standard `@host:port?query#remark` URI (vless, trojan, ss).
 */
function parseGenericUri(uri, scheme) {
  const withoutScheme = uri.slice(scheme.length + 3); // strip "scheme://"
  const hashIdx = withoutScheme.indexOf('#');
  const beforeHash = hashIdx === -1 ? withoutScheme : withoutScheme.slice(0, hashIdx);
  const rawRemark = hashIdx === -1 ? '' : withoutScheme.slice(hashIdx + 1);

  const queryIdx = beforeHash.indexOf('?');
  const authority = queryIdx === -1 ? beforeHash : beforeHash.slice(0, queryIdx);
  const rawQuery = queryIdx === -1 ? '' : beforeHash.slice(queryIdx + 1);

  const atIdx = authority.lastIndexOf('@');
  if (atIdx === -1) {
    throw new Error(`无效的 ${scheme} 节点 URI (缺少 @): ${uri.slice(0, 60)}`);
  }

  const userInfo = authority.slice(0, atIdx);
  const hostPort = authority.slice(atIdx + 1);

  let host = '';
  let port = '';
  if (hostPort.startsWith('[')) {
    const match = hostPort.match(/^\[([0-9a-fA-F:]+)\](?::(\d+))?$/);
    if (!match) {
      throw new Error(`无效的 ${scheme} IPv6 地址: ${hostPort}`);
    }
    host = match[1];
    port = match[2] || '443';
  } else {
    const colonIdx = hostPort.lastIndexOf(':');
    if (colonIdx !== -1 && !isBareIPv6(hostPort)) {
      host = hostPort.slice(0, colonIdx);
      port = hostPort.slice(colonIdx + 1);
    } else {
      host = hostPort;
      port = '443';
    }
  }

  let protocol = scheme;
  if (scheme === 'vless') {
    const netType = (getRawQueryParam(rawQuery, 'type') || 'ws').toLowerCase();
    protocol =
      netType === 'xhttp' || netType === 'splithttp' ? 'vless+xhttp' : 'vless+ws';
  } else if (scheme === 'trojan') {
    protocol = 'trojan+ws';
  } else if (scheme === 'ss') {
    protocol = 'ss+ws';
  }

  return {
    scheme,
    protocol,
    raw: uri,
    userInfo,
    host,
    port,
    rawQuery,
    remark: rawRemark ? safeDecodeURIComponent(rawRemark) : `${scheme.toUpperCase()}`,
  };
}

/**
 * Parse a `vmess://` URI into structured representation.
 */
function parseVmessUri(uri) {
  const payload = uri.slice('vmess://'.length).trim();
  const hashIdx = payload.indexOf('#');
  const b64Part = hashIdx === -1 ? payload : payload.slice(0, hashIdx);
  const jsonText = base64DecodeUtf8(b64Part);
  const obj = JSON.parse(jsonText);

  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) {
    throw new Error('vmess 节点解码后不是有效 JSON 对象');
  }

  const remark =
    typeof obj.ps === 'string' && obj.ps.trim() ? obj.ps.trim() : 'VMess';

  return {
    scheme: 'vmess',
    protocol: 'vmess+ws',
    raw: uri,
    vmessConfig: obj,
    host: String(obj.add || ''),
    port: obj.port,
    remark,
  };
}

/**
 * Parse a single raw node URI string.
 * Returns structured node object or null if unsupported.
 */
function parseNodeUri(rawLine) {
  const line = String(rawLine || '').trim();
  if (!line || line.startsWith('#') || line.startsWith('//')) return null;

  const lower = line.toLowerCase();
  if (lower.startsWith('vless://')) return parseGenericUri(line, 'vless');
  if (lower.startsWith('trojan://')) return parseGenericUri(line, 'trojan');
  if (lower.startsWith('ss://')) return parseGenericUri(line, 'ss');
  if (lower.startsWith('vmess://')) return parseVmessUri(line);

  return null;
}

/**
 * Detect non-raw subscription content so we can report actionable errors in Status view.
 */
function detectNonRawContentFormat(text) {
  const trimmed = String(text || '').replace(/^\uFEFF/, '').trim();
  if (!trimmed) return 'empty';
  if (/^<!doctype\s+html/i.test(trimmed) || /^<html[\s>]/i.test(trimmed)) return 'html';
  if (/^proxies\s*:/m.test(trimmed) && /^proxy-groups\s*:/m.test(trimmed)) return 'clash-yaml';
  if (/^proxies\s*:/m.test(trimmed)) return 'clash-yaml';
  if ((trimmed.startsWith('{') && trimmed.endsWith('}')) || (trimmed.startsWith('[') && trimmed.endsWith(']'))) {
    try {
      JSON.parse(trimmed);
      return 'json';
    } catch {
      // Not valid JSON
    }
  }
  const compact = trimmed.replace(/\s+/g, '');
  if (!trimmed.includes('://') && /^[A-Za-z0-9+/=_-]+$/.test(compact)) {
    try {
      const decoded = base64DecodeUtf8(compact);
      if (/^(vless|vmess|trojan|ss):\/\//im.test(decoded)) {
        return 'base64';
      }
    } catch {
      // Not valid base64
    }
  }
  return 'unknown';
}

/**
 * Parse a raw multi-line node list (response from RAW_NODE_URL).
 * Returns `{ nodes, skippedLines, protocolCounts, detectedFormat }`.
 */
function parseRawNodeList(text) {
  const cleaned = String(text || '').replace(/^\uFEFF/, '');
  const lines = cleaned.split(/\r?\n/);
  const nodes = [];
  const skippedLines = [];
  const protocolCounts = {
    'vless+ws': 0,
    'vless+xhttp': 0,
    'trojan+ws': 0,
    'vmess+ws': 0,
    'ss+ws': 0,
  };

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (!trimmed || trimmed.startsWith('#') || trimmed.startsWith('//')) continue;

    try {
      const node = parseNodeUri(trimmed);
      if (node) {
        nodes.push(node);
        protocolCounts[node.protocol] = (protocolCounts[node.protocol] || 0) + 1;
      } else {
        skippedLines.push(trimmed);
      }
    } catch {
      skippedLines.push(trimmed);
    }
  }

  const detectedFormat = nodes.length > 0 ? 'raw' : detectNonRawContentFormat(cleaned);
  return { nodes, skippedLines, protocolCounts, detectedFormat };
}

/**
 * Rewrite v2ray-plugin parameter value, updating `host` and `servername` to `customDomain`.
 */
function rewriteV2rayPlugin(encodedPlugin, customDomain) {
  const decoded = safeDecodeURIComponent(encodedPlugin);
  const segments = decoded.split(';');
  let hasHost = false;
  let hasServername = false;

  const nextSegments = segments.map((seg) => {
    const lower = seg.toLowerCase();
    if (lower.startsWith('host=')) {
      hasHost = true;
      return `host=${customDomain}`;
    }
    if (lower.startsWith('servername=')) {
      hasServername = true;
      return `servername=${customDomain}`;
    }
    return seg;
  });

  if (!hasHost) nextSegments.push(`host=${customDomain}`);
  if (!hasServername) nextSegments.push(`servername=${customDomain}`);

  return encodeURIComponent(nextSegments.join(';'));
}

/**
 * Build placeholder key matching Shadowsocks 2022 byte-length requirements.
 * @param {string} method
 * @param {number} index
 * @returns {string}
 */
function buildSs2022PlaceholderKey(method, index) {
  const byteLen = method.includes('128') ? 16 : 32;
  const bytes = new Uint8Array(byteLen);
  bytes[byteLen - 1] = index & 0xff;
  bytes[byteLen - 2] = (index >>> 8) & 0xff;
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

/**
 * Decode Shadowsocks `userInfo` into `{ method, password, encoded }`.
 * Returns null if unable to split into method & password.
 * @param {string} userInfo
 */
function parseSsUserInfo(userInfo) {
  const raw = String(userInfo || '');
  const safeDecoded = safeDecodeURIComponent(raw);
  const directColon = safeDecoded.indexOf(':');
  if (directColon !== -1 && /^[a-z0-9-]+$/i.test(safeDecoded.slice(0, directColon))) {
    return {
      method: safeDecoded.slice(0, directColon),
      password: safeDecoded.slice(directColon + 1),
      encoded: false,
    };
  }
  try {
    const decoded = base64DecodeUtf8(safeDecoded);
    const colon = decoded.indexOf(':');
    if (colon !== -1) {
      return {
        method: decoded.slice(0, colon),
        password: decoded.slice(colon + 1),
        encoded: true,
      };
    }
  } catch {
    // Fall back to opaque userInfo
  }
  return null;
}

/**
 * Split a WS/XHTTP path into `{ pathOnly, querySuffix }` so early-data params like `?ed=2560`
 * remain visible to subconverter while the secret path segment is redacted.
 * @param {string} rawPath
 */
function splitPathAndQuery(rawPath) {
  const str = String(rawPath || '');
  const qIdx = str.indexOf('?');
  if (qIdx === -1) return { pathOnly: str, querySuffix: '' };
  return { pathOnly: str.slice(0, qIdx), querySuffix: str.slice(qIdx) };
}

/**
 * Extract plugin key-value pairs from a decoded `v2ray-plugin` string.
 * @param {string} encodedPlugin
 */
function parseV2rayPluginSegments(encodedPlugin) {
  return safeDecodeURIComponent(encodedPlugin || '').split(';');
}

/**
 * Build a deterministic, stateless redaction & restoration context from parsed nodes
 * and optional custom SNI/Host domains so third-party subconverter backends never see
 * real UUIDs, passwords, paths, or host/SNI domains.
 * Sorted unique value indexing ensures identical placeholders across Worker isolates.
 * @param {any[]} nodes
 * @param {string[]} [customDomains]
 */
function buildRedactionContext(nodes = [], customDomains = []) {
  const secrets = new Set();
  const ss2022Passwords = new Map(); // password -> method
  const ssUserInfos = []; // { userInfo, method, password, encoded }
  const domains = new Set();
  const paths = new Set();

  const recordDomain = (value) => {
    const d = String(value || '').trim();
    if (d) domains.add(d);
  };
  const recordPath = (value) => {
    const { pathOnly } = splitPathAndQuery(value);
    if (pathOnly && pathOnly !== '/') paths.add(pathOnly);
  };

  for (const node of nodes) {
    if (!node) continue;
    if (node.scheme === 'vmess') {
      const cfg = node.vmessConfig || {};
      if (cfg.id) secrets.add(String(cfg.id));
      recordDomain(cfg.sni);
      recordDomain(cfg.host);
      recordPath(cfg.path);
    } else if (node.scheme === 'ss') {
      const ss = parseSsUserInfo(node.userInfo);
      if (ss) {
        if (ss.password) {
          if (ss.method.toLowerCase().startsWith('2022-blake3-')) {
            ss2022Passwords.set(ss.password, ss.method.toLowerCase());
          } else {
            secrets.add(ss.password);
          }
          ssUserInfos.push({ userInfo: node.userInfo, ...ss });
        }
      } else if (node.userInfo) {
        secrets.add(String(node.userInfo));
      }
      const pluginVal = getRawQueryParam(node.rawQuery, 'plugin');
      if (pluginVal) {
        for (const seg of parseV2rayPluginSegments(pluginVal)) {
          const eq = seg.indexOf('=');
          if (eq === -1) continue;
          const k = seg.slice(0, eq).toLowerCase();
          const v = seg.slice(eq + 1);
          if (k === 'host' || k === 'servername') recordDomain(v);
          else if (k === 'path') recordPath(v);
        }
      }
    } else {
      if (node.userInfo) secrets.add(String(node.userInfo));
      const sniVal = getRawQueryParam(node.rawQuery, 'sni');
      const hostVal = getRawQueryParam(node.rawQuery, 'host');
      const pathVal = getRawQueryParam(node.rawQuery, 'path');
      if (sniVal !== null) recordDomain(safeDecodeURIComponent(sniVal));
      if (hostVal !== null) recordDomain(safeDecodeURIComponent(hostVal));
      if (pathVal !== null) recordPath(safeDecodeURIComponent(pathVal));
    }
  }

  for (const d of customDomains) {
    recordDomain(d);
  }

  const secretToPlaceholder = new Map();
  const domainToPlaceholder = new Map();
  const pathToPlaceholder = new Map();
  const restoreEntries = [];

  const sortedSecrets = [...secrets].sort();
  let secretIdx = 1;
  for (const real of sortedSecrets) {
    const ph = `00000000-0000-4000-8000-${String(secretIdx++).padStart(12, '0')}`;
    secretToPlaceholder.set(real, ph);
    restoreEntries.push({ ph, real, type: 'secret' });
  }

  const sortedSs2022 = [...ss2022Passwords.entries()].sort((a, b) =>
    a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0
  );
  let ss2022Idx = 1;
  for (const [real, method] of sortedSs2022) {
    const ph = buildSs2022PlaceholderKey(method, ss2022Idx++);
    secretToPlaceholder.set(real, ph);
    restoreEntries.push({ ph, real, type: 'secret' });
  }

  // Also map encoded SS userInfo blobs in case any backend passes raw userInfo through
  const seenUserInfoPh = new Set();
  for (const info of ssUserInfos) {
    const phPass = secretToPlaceholder.get(info.password);
    if (!phPass) continue;
    const joined = `${info.method}:${phPass}`;
    const phUserInfo = info.encoded ? base64EncodeUtf8(joined) : encodeURIComponent(joined);
    if (!seenUserInfoPh.has(phUserInfo)) {
      seenUserInfoPh.add(phUserInfo);
      restoreEntries.push({ ph: phUserInfo, real: info.userInfo, type: 'secret' });
    }
  }

  const sortedDomains = [...domains].sort();
  let domainIdx = 1;
  for (const real of sortedDomains) {
    const ph = `agh-h-${domainIdx++}.example.com`;
    domainToPlaceholder.set(real, ph);
    restoreEntries.push({ ph, real, type: 'domain' });
  }

  const sortedPaths = [...paths].sort();
  let pathIdx = 1;
  for (const real of sortedPaths) {
    const ph = `/agh-p-${pathIdx++}`;
    pathToPlaceholder.set(real, ph);
    restoreEntries.push({ ph, real, type: 'path' });
  }

  return {
    secretToPlaceholder,
    domainToPlaceholder,
    pathToPlaceholder,
    restoreEntries,
  };
}

/**
 * Redact a single parsed node using `buildRedactionContext`.
 * Keeps transport, TLS, ALPN, cipher method, and `?ed=...` early-data parameters intact.
 * @param {any} node
 * @param {ReturnType<typeof buildRedactionContext>} ctx
 */
function redactNode(node, ctx) {
  if (!node || !ctx) return node;
  const mapDomain = (val) => {
    const d = String(val || '').trim();
    return ctx.domainToPlaceholder.get(d) || d;
  };
  const mapPath = (val) => {
    const { pathOnly, querySuffix } = splitPathAndQuery(val);
    const replaced = ctx.pathToPlaceholder.get(pathOnly);
    return replaced ? `${replaced}${querySuffix}` : val;
  };

  if (node.scheme === 'vmess') {
    const nextCfg = { ...node.vmessConfig };
    if (nextCfg.id && ctx.secretToPlaceholder.has(String(nextCfg.id))) {
      nextCfg.id = ctx.secretToPlaceholder.get(String(nextCfg.id));
    }
    if (nextCfg.sni) nextCfg.sni = mapDomain(nextCfg.sni);
    if (nextCfg.host) nextCfg.host = mapDomain(nextCfg.host);
    if (nextCfg.path) nextCfg.path = mapPath(nextCfg.path);
    return { ...node, vmessConfig: nextCfg };
  }

  if (node.scheme === 'ss') {
    let nextUserInfo = node.userInfo;
    const ss = parseSsUserInfo(node.userInfo);
    if (ss) {
      const phPass = ctx.secretToPlaceholder.get(ss.password);
      if (phPass) {
        const joined = `${ss.method}:${phPass}`;
        nextUserInfo = ss.encoded ? base64EncodeUtf8(joined) : encodeURIComponent(joined);
      }
    } else if (ctx.secretToPlaceholder.has(String(node.userInfo))) {
      nextUserInfo = ctx.secretToPlaceholder.get(String(node.userInfo));
    }
    const nextQuery = updateRawQuery(node.rawQuery, {
      plugin: (val) => {
        const segments = parseV2rayPluginSegments(val).map((seg) => {
          const eq = seg.indexOf('=');
          if (eq === -1) return seg;
          const k = seg.slice(0, eq);
          const lowerK = k.toLowerCase();
          const v = seg.slice(eq + 1);
          if (lowerK === 'host' || lowerK === 'servername') return `${k}=${mapDomain(v)}`;
          if (lowerK === 'path') return `${k}=${mapPath(v)}`;
          return seg;
        });
        return encodeURIComponent(segments.join(';'));
      },
    });
    return { ...node, userInfo: nextUserInfo, rawQuery: nextQuery };
  }

  // vless+ws, vless+xhttp, trojan+ws
  const nextUserInfo = ctx.secretToPlaceholder.get(String(node.userInfo)) || node.userInfo;
  const nextQuery = updateRawQuery(node.rawQuery, {
    sni: (val) => encodeURIComponent(mapDomain(safeDecodeURIComponent(val))),
    host: (val) => encodeURIComponent(mapDomain(safeDecodeURIComponent(val))),
    path: (val) => encodeURIComponent(mapPath(safeDecodeURIComponent(val))),
  });
  return { ...node, userInfo: nextUserInfo, rawQuery: nextQuery };
}

/**
 * Escape a string for safe literal RegExp usage.
 * @param {string} str
 */
function escapeRegExp(str) {
  return String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const RESTORE_RULES_CACHE = new WeakMap();

/**
 * Compile and cache longest-first RegExp restoration rules for a redaction context.
 * Eliminates repeated sorting and RegExp compilation during recursive JSON restoration.
 */
function getCompiledRestorePlan(restoreEntries) {
  let cached = RESTORE_RULES_CACHE.get(restoreEntries);
  if (cached) return cached;

  const ordered = [...restoreEntries].sort((a, b) => b.ph.length - a.ph.length);
  const rules = [];
  let minLen = Infinity;

  for (const item of ordered) {
    if (!item || !item.ph) continue;
    if (item.ph.length < minLen) minLen = item.ph.length;
    if (item.type === 'path') {
      rules.push({
        re: new RegExp(`${escapeRegExp(item.ph)}(?![0-9])`, 'g'),
        replacement: item.real,
      });
      const escapedPh = item.ph.replace(/\//g, '\\/');
      if (escapedPh !== item.ph) {
        rules.push({
          re: new RegExp(`${escapeRegExp(escapedPh)}(?![0-9])`, 'g'),
          replacement: item.real.replace(/\//g, '\\/'),
        });
      }
      const encPh = encodeURIComponent(item.ph);
      rules.push({
        re: new RegExp(`${escapeRegExp(encPh)}(?![0-9])`, 'gi'),
        replacement: encodeURIComponent(item.real),
      });
    } else if (item.type === 'domain') {
      rules.push({
        re: new RegExp(escapeRegExp(item.ph), 'gi'),
        replacement: item.real,
      });
    } else {
      rules.push({
        re: new RegExp(escapeRegExp(item.ph), 'g'),
        replacement: item.real,
      });
    }
  }

  cached = { rules, minLen };
  RESTORE_RULES_CACHE.set(restoreEntries, cached);
  return cached;
}

/**
 * Restore redacted placeholders in a string (used for Clash YAML and text responses).
 * Matches longest placeholders first with boundary guards so `/agh-p-1` never matches `/agh-p-10`.
 * @param {string} text
 * @param {ReturnType<typeof buildRedactionContext>} ctx
 * @returns {string}
 */
function restoreRedactedString(text, ctx) {
  if (!text || !ctx || !Array.isArray(ctx.restoreEntries) || ctx.restoreEntries.length === 0) {
    return text;
  }
  const { rules, minLen } = getCompiledRestorePlan(ctx.restoreEntries);
  let out = String(text);
  if (out.length < minLen) return out;
  for (const rule of rules) {
    out = out.replace(rule.re, () => rule.replacement);
  }
  return out;
}

/**
 * Restore redacted placeholders inside a parsed Sing-Box JSON object recursively,
 * keeping JSON escaping 100% valid even if secrets contain special characters.
 * @param {any} value
 * @param {ReturnType<typeof buildRedactionContext>} ctx
 * @returns {any}
 */
function restoreRedactedJsonValue(value, ctx) {
  if (typeof value === 'string') {
    return restoreRedactedString(value, ctx);
  }
  if (Array.isArray(value)) {
    return value.map((item) => restoreRedactedJsonValue(item, ctx));
  }
  if (value && typeof value === 'object') {
    const next = {};
    for (const [k, v] of Object.entries(value)) {
      next[k] = restoreRedactedJsonValue(v, ctx);
    }
    return next;
  }
  return value;
}

/**
 * Apply target address/port, remark, and optional custom SNI/Host to a parsed node.
 * Strictly preserves all other protocol parameters.
 *
 * @param {any} node - Parsed node from `parseNodeUri`
 * @param {{ host: string, uriHost: string, port: number } | null} target - Target or `null` to keep original
 * @param {string} remark - New node remark/name
 * @param {string | null} [customDomain] - If provided, replaces sni & host (or host & servername for SS)
 */
function buildNodeUri(node, target, remark, customDomain = null) {
  const encodedRemark = encodeURIComponent(remark);

  if (node.scheme === 'vmess') {
    const next = { ...node.vmessConfig };
    if (target) {
      next.add = target.host; // unbracketed IPv6 for VMess JSON
      next.port = typeof node.vmessConfig.port === 'number'
        ? target.port
        : String(target.port);
    }
    if (customDomain) {
      next.sni = customDomain;
      next.host = customDomain;
    }
    next.ps = remark;
    return `vmess://${base64EncodeUtf8(JSON.stringify(next))}`;
  }

  const uriHost = target
    ? target.uriHost
    : isBareIPv6(node.host)
      ? `[${node.host}]`
      : node.host;
  const port = target ? target.port : node.port;

  let nextQuery = node.rawQuery;

  if (node.scheme === 'ss') {
    if (customDomain) {
      nextQuery = updateRawQuery(nextQuery, {
        plugin: (val) => rewriteV2rayPlugin(val, customDomain),
      });
    }
  } else {
    // vless+ws, vless+xhttp, trojan+ws
    if (customDomain) {
      const encodedDomain = encodeURIComponent(customDomain);
      nextQuery = updateRawQuery(nextQuery, {
        sni: encodedDomain,
        host: encodedDomain,
      });
    }
  }

  const queryPart = nextQuery ? `?${nextQuery}` : '';
  return `${node.scheme}://${node.userInfo}@${uriHost}:${port}${queryPart}#${encodedRemark}`;
}

// ==================== src/subconverter.js ====================
/**
 * Subscription conversion, backend availability probing with fallback
 * (`https://api.v1.mk` & `https://url.v1.mk`), User-Agent adaptive detection
 * with subconverter anti-loop protection, EdgeTunnel-inspired daily rotating HMAC
 * token for subconverter callbacks, credential redaction/restoration,
 * Clash & Sing-Box 1.12+ config hot-patching, and AGS/AGX-aligned response headers.
 */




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
async function generateSubconverterToken(key, dayOffset = 0) {
  const dayNumber = Math.floor(Date.now() / 86400000) + dayOffset;
  return hmacSha256Hex(key, `sc-callback-v1:${dayNumber}`);
}

/**
 * Verify a subconverter callback token against today's and yesterday's rotating keys.
 * @param {string} key
 * @param {string} candidate
 */
async function verifySubconverterToken(key, candidate) {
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
function isSubconverterClientRequest(userAgent = '', headers = null) {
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
function detectAdaptiveFormat(userAgent = '', headers = null) {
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
function getSubconverterCandidates(preferredBackend) {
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
async function checkSubconverterBackend(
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
async function resolveAvailableSubconverterBackend(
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
function buildSubscriptionHeaders({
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
async function buildSubconverterUrl({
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
function patchClashConfig(rawYaml) {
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
function patchSingboxConfig(rawJson) {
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
function formatUpstreamErrorSnippet(status, body) {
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
async function fetchConvertedSubscription({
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

// ==================== src/qrcode.js ====================
/**
 * Zero-dependency pure JavaScript QR Code generator outputting crisp inline SVG.
 * Implements ISO/IEC 18004 Byte Mode, Error Correction Level L, Versions 1..15
 * (up to 520 UTF-8 bytes capacity), Reed-Solomon GF(256), alignment patterns,
 * format/version BCH info, and penalty-based optimal mask selection.
 */

// GF(256) log / exp tables with primitive polynomial 0x11D
const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);
(() => {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    GF_EXP[i] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) {
    GF_EXP[i] = GF_EXP[i - 255];
  }
})();

function gfMul(a, b) {
  if (a === 0 || b === 0) return 0;
  return GF_EXP[GF_LOG[a] + GF_LOG[b]];
}

const RS_GEN_CACHE = new Map();

function rsGeneratorPoly(ecLen) {
  if (RS_GEN_CACHE.has(ecLen)) return RS_GEN_CACHE.get(ecLen);
  let poly = [1];
  for (let i = 0; i < ecLen; i++) {
    const next = new Array(poly.length + 1).fill(0);
    const factor = GF_EXP[i];
    for (let j = 0; j < poly.length; j++) {
      next[j] ^= poly[j];
      next[j + 1] ^= gfMul(poly[j], factor);
    }
    poly = next;
  }
  RS_GEN_CACHE.set(ecLen, poly);
  return poly;
}

function rsComputeEC(data, ecLen) {
  const gen = rsGeneratorPoly(ecLen);
  const res = new Uint8Array(data.length + ecLen);
  res.set(data, 0);
  for (let i = 0; i < data.length; i++) {
    const coef = res[i];
    if (coef !== 0) {
      for (let j = 0; j < gen.length; j++) {
        res[i + j] ^= gfMul(gen[j], coef);
      }
    }
  }
  return res.slice(data.length);
}

// Version specs for EC Level L: [totalCodewords, ecPerBlock, g1Blocks, g1Data, g2Blocks, g2Data]
const VERSION_L_SPECS = [
  null,
  [26, 7, 1, 19, 0, 0],     // V1:  17 bytes max
  [44, 10, 1, 34, 0, 0],    // V2:  32 bytes max
  [70, 15, 1, 55, 0, 0],    // V3:  53 bytes max
  [100, 20, 1, 80, 0, 0],   // V4:  78 bytes max
  [134, 26, 1, 108, 0, 0],  // V5:  106 bytes max
  [172, 18, 2, 68, 0, 0],   // V6:  134 bytes max
  [196, 20, 2, 78, 0, 0],   // V7:  154 bytes max
  [242, 24, 2, 97, 0, 0],   // V8:  192 bytes max
  [292, 30, 2, 116, 0, 0],  // V9:  230 bytes max
  [346, 18, 2, 68, 2, 69],  // V10: 271 bytes max
  [404, 20, 4, 81, 0, 0],   // V11: 321 bytes max
  [466, 24, 2, 92, 2, 93],  // V12: 367 bytes max
  [532, 26, 4, 107, 0, 0],  // V13: 425 bytes max
  [581, 30, 3, 115, 1, 116],// V14: 458 bytes max
  [655, 22, 5, 87, 1, 88],  // V15: 520 bytes max
];

const ALIGNMENT_POS = [
  [],
  [],
  [6, 18],
  [6, 22],
  [6, 26],
  [6, 30],
  [6, 34],
  [6, 22, 38],
  [6, 24, 42],
  [6, 26, 46],
  [6, 28, 50],
  [6, 30, 54],
  [6, 32, 58],
  [6, 34, 62],
  [6, 26, 46, 66],
  [6, 26, 48, 70],
];

function chooseVersion(byteLen) {
  for (let v = 1; v < VERSION_L_SPECS.length; v++) {
    const [, , g1b, g1d, g2b, g2d] = VERSION_L_SPECS[v];
    const totalData = g1b * g1d + g2b * g2d;
    const countBits = v <= 9 ? 8 : 16;
    const capacityBytes = Math.floor((totalData * 8 - 4 - countBits) / 8);
    if (byteLen <= capacityBytes) return v;
  }
  throw new Error('QR 内容过长（超过 520 字节），请缩短域名或 KEY 长度');
}

function buildDataCodewords(bytes, version) {
  const [, , g1b, g1d, g2b, g2d] = VERSION_L_SPECS[version];
  const totalData = g1b * g1d + g2b * g2d;
  const bits = [];

  const pushBits = (val, len) => {
    for (let i = len - 1; i >= 0; i--) {
      bits.push((val >>> i) & 1);
    }
  };

  // Byte mode indicator: 0100
  pushBits(0b0100, 4);
  // Character count indicator
  pushBits(bytes.length, version <= 9 ? 8 : 16);
  // Payload bytes
  for (const b of bytes) {
    pushBits(b, 8);
  }
  // Terminator (up to 4 zero bits)
  const remaining = totalData * 8 - bits.length;
  for (let i = 0; i < Math.min(4, remaining); i++) bits.push(0);
  // Byte alignment
  while (bits.length % 8 !== 0) bits.push(0);

  const codewords = [];
  for (let i = 0; i < bits.length; i += 8) {
    let byte = 0;
    for (let j = 0; j < 8; j++) {
      byte = (byte << 1) | bits[i + j];
    }
    codewords.push(byte);
  }

  // Pad codewords alternating 0xEC, 0x11
  let toggle = true;
  while (codewords.length < totalData) {
    codewords.push(toggle ? 0xec : 0x11);
    toggle = !toggle;
  }

  return codewords;
}

function interleaveBlocks(dataCodewords, version) {
  const [, ecLen, g1b, g1d, g2b, g2d] = VERSION_L_SPECS[version];
  const dataBlocks = [];
  const ecBlocks = [];
  let offset = 0;

  for (let i = 0; i < g1b; i++) {
    const block = dataCodewords.slice(offset, offset + g1d);
    offset += g1d;
    dataBlocks.push(block);
    ecBlocks.push(Array.from(rsComputeEC(block, ecLen)));
  }
  for (let i = 0; i < g2b; i++) {
    const block = dataCodewords.slice(offset, offset + g2d);
    offset += g2d;
    dataBlocks.push(block);
    ecBlocks.push(Array.from(rsComputeEC(block, ecLen)));
  }

  const out = [];
  const maxDataLen = Math.max(g1d, g2d);
  for (let i = 0; i < maxDataLen; i++) {
    for (const blk of dataBlocks) {
      if (i < blk.length) out.push(blk[i]);
    }
  }
  for (let i = 0; i < ecLen; i++) {
    for (const blk of ecBlocks) {
      out.push(blk[i]);
    }
  }
  return out;
}

function bchFormatInfo(ecFormatBits, maskPattern) {
  const data = (ecFormatBits << 3) | maskPattern;
  let rem = data << 10;
  const poly = 0x537;
  for (let i = 14; i >= 10; i--) {
    if ((rem >>> i) & 1) {
      rem ^= poly << (i - 10);
    }
  }
  return ((data << 10) | rem) ^ 0x5412;
}

function bchVersionInfo(version) {
  let rem = version << 12;
  const poly = 0x1f25;
  for (let i = 17; i >= 12; i--) {
    if ((rem >>> i) & 1) {
      rem ^= poly << (i - 12);
    }
  }
  return (version << 12) | rem;
}

function createEmptyMatrix(size) {
  return Array.from({ length: size }, () => new Int8Array(size).fill(-1));
}

function setFinder(mat, row, col) {
  const size = mat.length;
  for (let r = -1; r <= 7; r++) {
    for (let c = -1; c <= 7; c++) {
      const rr = row + r;
      const cc = col + c;
      if (rr < 0 || cc < 0 || rr >= size || cc >= size) continue;
      const inOuter = r >= 0 && r <= 6 && c >= 0 && c <= 6;
      const onBorder = r === 0 || r === 6 || c === 0 || c === 6;
      const inCenter = r >= 2 && r <= 4 && c >= 2 && c <= 4;
      mat[rr][cc] = inOuter && (onBorder || inCenter) ? 1 : 0;
    }
  }
}

function setAlignment(mat, row, col) {
  for (let r = -2; r <= 2; r++) {
    for (let c = -2; c <= 2; c++) {
      const dark = Math.max(Math.abs(r), Math.abs(c)) !== 1;
      mat[row + r][col + c] = dark ? 1 : 0;
    }
  }
}

function buildBaseMatrix(version) {
  const size = version * 4 + 17;
  const mat = createEmptyMatrix(size);

  // Finder patterns
  setFinder(mat, 0, 0);
  setFinder(mat, 0, size - 7);
  setFinder(mat, size - 7, 0);

  // Alignment patterns
  const pos = ALIGNMENT_POS[version];
  for (let i = 0; i < pos.length; i++) {
    for (let j = 0; j < pos.length; j++) {
      if (
        (i === 0 && j === 0) ||
        (i === 0 && j === pos.length - 1) ||
        (i === pos.length - 1 && j === 0)
      ) {
        continue;
      }
      setAlignment(mat, pos[i], pos[j]);
    }
  }

  // Timing patterns
  for (let i = 8; i < size - 8; i++) {
    const bit = i % 2 === 0 ? 1 : 0;
    if (mat[6][i] === -1) mat[6][i] = bit;
    if (mat[i][6] === -1) mat[i][6] = bit;
  }

  // Dark module
  mat[size - 8][8] = 1;

  // Reserve format info areas (value -2 = reserved function module)
  for (let i = 0; i <= 8; i++) {
    if (mat[8][i] === -1) mat[8][i] = -2;
    if (mat[i][8] === -1) mat[i][8] = -2;
  }
  for (let i = size - 8; i < size; i++) {
    if (mat[8][i] === -1) mat[8][i] = -2;
    if (mat[i][8] === -1) mat[i][8] = -2;
  }

  // Version info for V >= 7
  if (version >= 7) {
    const vInfo = bchVersionInfo(version);
    for (let i = 0; i < 18; i++) {
      const bit = (vInfo >>> i) & 1;
      const a = size - 11 + (i % 3);
      const b = Math.floor(i / 3);
      mat[b][a] = bit;
      mat[a][b] = bit;
    }
  }

  return mat;
}

function applyFormatInfo(mat, maskPattern) {
  const size = mat.length;
  // EC Level L indicator = 01
  const info = bchFormatInfo(0b01, maskPattern);

  for (let i = 0; i < 15; i++) {
    const bit = (info >>> i) & 1;
    // Vertical around top-left & bottom-left
    if (i < 6) mat[i][8] = bit;
    else if (i < 8) mat[i + 1][8] = bit;
    else mat[size - 15 + i][8] = bit;

    // Horizontal around top-left & top-right
    if (i < 8) mat[8][size - 1 - i] = bit;
    else if (i < 9) mat[8][15 - i] = bit;
    else mat[8][14 - i] = bit;
  }
}

function maskBit(mask, r, c) {
  switch (mask) {
    case 0: return (r + c) % 2 === 0;
    case 1: return r % 2 === 0;
    case 2: return c % 3 === 0;
    case 3: return (r + c) % 3 === 0;
    case 4: return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
    case 5: return ((r * c) % 2) + ((r * c) % 3) === 0;
    case 6: return (((r * c) % 2) + ((r * c) % 3)) % 2 === 0;
    case 7: return (((r + c) % 2) + ((r * c) % 3)) % 2 === 0;
    default: return false;
  }
}

function placeDataAndMask(base, bits, maskPattern) {
  const size = base.length;
  const mat = base.map((row) => Int8Array.from(row));

  let bitIdx = 0;
  let upward = true;
  for (let col = size - 1; col >= 1; col -= 2) {
    if (col === 6) col--; // skip vertical timing column
    for (let step = 0; step < size; step++) {
      const r = upward ? size - 1 - step : step;
      for (let dc = 0; dc < 2; dc++) {
        const c = col - dc;
        if (mat[r][c] !== -1) continue;
        let dark = bitIdx < bits.length ? bits[bitIdx++] : 0;
        if (maskBit(maskPattern, r, c)) dark ^= 1;
        mat[r][c] = dark;
      }
    }
    upward = !upward;
  }

  applyFormatInfo(mat, maskPattern);
  return mat;
}

function computePenalty(mat) {
  const size = mat.length;
  let score = 0;

  // Rule 1: consecutive modules in rows and columns
  for (let r = 0; r < size; r++) {
    let run = 1;
    for (let c = 1; c < size; c++) {
      if (mat[r][c] === mat[r][c - 1]) {
        run++;
      } else {
        if (run >= 5) score += 3 + (run - 5);
        run = 1;
      }
    }
    if (run >= 5) score += 3 + (run - 5);
  }
  for (let c = 0; c < size; c++) {
    let run = 1;
    for (let r = 1; r < size; r++) {
      if (mat[r][c] === mat[r - 1][c]) {
        run++;
      } else {
        if (run >= 5) score += 3 + (run - 5);
        run = 1;
      }
    }
    if (run >= 5) score += 3 + (run - 5);
  }

  // Rule 2: 2x2 blocks
  for (let r = 0; r < size - 1; r++) {
    for (let c = 0; c < size - 1; c++) {
      const v = mat[r][c];
      if (v === mat[r][c + 1] && v === mat[r + 1][c] && v === mat[r + 1][c + 1]) {
        score += 3;
      }
    }
  }

  // Rule 4: dark ratio balance
  let darkCount = 0;
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) darkCount += mat[r][c];
  }
  const pct = (darkCount * 100) / (size * size);
  score += Math.floor(Math.abs(pct - 50) / 5) * 10;

  return score;
}

const QR_TEXT_ENCODER = new TextEncoder();

/**
 * Generate a QR code boolean matrix (array of Int8Array of 0/1).
 */
function generateQRMatrix(text) {
  const bytes = QR_TEXT_ENCODER.encode(String(text || ''));
  const version = chooseVersion(bytes.length);
  const dataCodewords = buildDataCodewords(bytes, version);
  const finalCodewords = interleaveBlocks(dataCodewords, version);
  const base = buildBaseMatrix(version);
  const bits = [];
  for (const cw of finalCodewords) {
    for (let i = 7; i >= 0; i--) bits.push((cw >>> i) & 1);
  }

  let bestMat = null;
  let bestScore = Infinity;

  for (let mask = 0; mask < 8; mask++) {
    const candidate = placeDataAndMask(base, bits, mask);
    const score = computePenalty(candidate);
    if (score < bestScore) {
      bestScore = score;
      bestMat = candidate;
    }
  }

  return bestMat;
}

const QR_SVG_CACHE = new Map();
const QR_SVG_CACHE_MAX = 32;

/**
 * Render a QR code SVG string with quiet zone margin.
 * Caches recent identical renders (bounded LRU-style eviction) for instant reuse.
 */
function generateQRSvg(text, { margin = 2, dark = '#1c1b1d', light = '#ffffff' } = {}) {
  const key = `${margin}|${dark}|${light}|${text}`;
  const cached = QR_SVG_CACHE.get(key);
  if (cached) {
    return cached;
  }

  const mat = generateQRMatrix(text);
  const size = mat.length;
  const total = size + margin * 2;
  const parts = [];

  for (let r = 0; r < size; r++) {
    let c = 0;
    while (c < size) {
      if (mat[r][c] === 1) {
        const start = c;
        while (c < size && mat[r][c] === 1) c++;
        parts.push(`M${start + margin},${r + margin}h${c - start}v1h-${c - start}z`);
      } else {
        c++;
      }
    }
  }

  const svg = `<?xml version="1.0" encoding="UTF-8"?><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" shape-rendering="crispEdges"><rect width="${total}" height="${total}" fill="${light}"/><path d="${parts.join('')}" fill="${dark}"/></svg>`;
  if (QR_SVG_CACHE.size >= QR_SVG_CACHE_MAX) {
    const oldest = QR_SVG_CACHE.keys().next().value;
    if (oldest !== undefined) QR_SVG_CACHE.delete(oldest);
  }
  QR_SVG_CACHE.set(key, svg);
  return svg;
}

// ==================== src/ui.js ====================
/**
 * Argo-Hub (AGH) Subscription Center UI
 * - Material 3 layout aligned with AGX & AGS
 * - Startup-locked Status view (KEY + KV required)
 * - Setup-required Status view (Node Source + Preferred IPs required to unlock Subs)
 * - EdgeTunnel-style Nginx disguise page
 */



/**
 * EdgeTunnel-style Nginx welcome page for unauthorized / unmatched routes.
 */
function renderNginxDisguise() {
  return `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<title>Welcome to nginx!</title>
<style>
  body {
    width: 35em;
    margin: 4em auto;
    font-family: Tahoma, Verdana, Arial, sans-serif;
    line-height: 1.5;
  }
</style>
</head>
<body>
<h1>Welcome to nginx!</h1>
<p>If you see this page, the nginx web server is successfully installed and working. Further configuration is required.</p>
<p>For online documentation and support please refer to <a href="http://nginx.org/">nginx.org</a>.<br/>
Commercial support is available at <a href="http://nginx.com/">nginx.com</a>.</p>
<p><em>Thank you for using nginx.</em></p>
</body>
</html>`;
}

/**
 * Safely escape JSON string for inline `<script>` injection.
 */
function safeJsonForScript(obj) {
  return JSON.stringify(obj)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

/**
 * Escape HTML text nodes / attributes.
 */
function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Render the AGH (Argo-Hub) Subscription Center HTML.
 * - `startupLocked`: true when KEY or KV is missing (locks Config & Subs, defaults to Status).
 * - `subsUnlocked`: true only when KEY, KV, Node Source URL and Preferred IP URL are all configured.
 *   When false, Subs is grayed out/disabled and Status is the default page.
 *   When true, Subs is unlocked and becomes the default page.
 * @param {{
 *   basePath?: string,
 *   config?: any,
 *   startupLocked?: boolean,
 *   missingKey?: boolean,
 *   missingKv?: boolean,
 *   missingRawNodeUrl?: boolean,
 *   missingPreferredIpUrl?: boolean,
 *   subsUnlocked?: boolean,
 *   qrSvgs?: Record<string, string>,
 * }} [options]
 */
function renderSubscriptionPanel({
  basePath = '/',
  config = {},
  startupLocked = undefined,
  missingKey = false,
  missingKv = false,
  missingRawNodeUrl = false,
  missingPreferredIpUrl = false,
  subsUnlocked = undefined,
  qrSvgs = {},
} = {}) {
  const safeBasePath = escapeHtml(basePath.endsWith('/') ? basePath : `${basePath}/`);
  const effectiveMissingKey = Boolean(missingKey);
  const effectiveMissingKv = Boolean(missingKv);
  const effectiveStartupLocked =
    startupLocked === undefined
      ? effectiveMissingKey || effectiveMissingKv
      : Boolean(startupLocked);
  const effectiveMissingRaw = Boolean(missingRawNodeUrl);
  const effectiveMissingIp = Boolean(missingPreferredIpUrl);
  const effectiveSubsUnlocked =
    subsUnlocked === undefined
      ? !effectiveStartupLocked && !effectiveMissingRaw && !effectiveMissingIp
      : Boolean(subsUnlocked) && !effectiveStartupLocked;

  const lightIconHref = effectiveStartupLocked ? APP_ICON_LIGHT_DATA_URI : 'logo-light.png';
  const darkIconHref = effectiveStartupLocked ? APP_ICON_DARK_DATA_URI : 'logo-dark.png';

  const initData = safeJsonForScript({
    startupLocked: effectiveStartupLocked,
    missingKey: effectiveMissingKey,
    missingKv: effectiveMissingKv,
    missingRawNodeUrl: effectiveMissingRaw,
    missingPreferredIpUrl: effectiveMissingIp,
    subsUnlocked: effectiveSubsUnlocked,
    kvBound: Boolean(config.kvBound),
    kvHasConfig: Boolean(config.kvHasConfig),
    kvError: config.kvError || '',
    subName: config.subName || DEFAULTS.SUB_NAME,
    config: {
      rawNodeUrl: config.rawNodeUrl || '',
      preferredIpUrl: config.preferredIpUrl || '',
      customHostSniUrl: config.customHostSniUrl || '',
      subConverterBackend: config.subConverterBackend || '',
      subConverterConfig: config.subConverterConfig || DEFAULTS.SUB_CONVERTER_CONFIG,
      subName: config.subName || DEFAULTS.SUB_NAME,
    },
    defaults: config.defaults || {
      rawNodeUrl: '',
      preferredIpUrl: '',
      customHostSniUrl: '',
      subConverterBackend: '',
      subConverterConfig: DEFAULTS.SUB_CONVERTER_CONFIG,
      subName: DEFAULTS.SUB_NAME,
    },
    qrSvgs: effectiveSubsUnlocked && qrSvgs && typeof qrSvgs === 'object' ? qrSvgs : {},
  });

  const COPY_ICON =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="3" width="12" height="15" rx="2"/><path d="M4 7v12a2 2 0 0 0 2 2h10"/></svg>';
  const CLOSE_ICON =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>';

  const rows = [
    { route: 'raw', file: 'raw', format: 'URI', download: 'raw.txt' },
    { route: 'auto', file: 'auto', format: 'Adaptive', download: 'auto.txt', adaptive: true },
    { route: 'base64', file: 'base64', format: 'Base64', download: 'base64.txt' },
    { route: 'clash', file: 'clash', format: 'YAML', download: 'clash.yaml' },
    { route: 'sing-box', file: 'sing-box', format: 'JSON', download: 'sing-box.json' },
  ]
    .map(
      (r) => `<div class="row" data-route="${r.route}">
  <div class="file-cell"><span class="file"><span class="file-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3.5h7l4 4V20H7Z"></path><path d="M14 3.5V8h4M10 12h5M10 15h5"></path></svg></span>${r.file}</span></div>
  <span class="format">${r.format}</span>
  <span class="size" data-size-for="${r.route}">${r.adaptive ? 'By client' : '—'}</span>
  <button type="button" class="download file-qr" data-route="${r.route}" data-file="${r.file}" title="QR" aria-label="QR ${r.file}"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM20 14v.01M17 17h3v3h-3zM14 20h.01"/></svg><span class="download-label">QR</span></button>
  <button type="button" class="download file-copy" data-route="${r.route}" data-file="${r.file}" title="Copy" aria-label="Copy ${r.file}">${COPY_ICON}<span class="download-label">Copy</span></button>
  <a class="download file-open" href="${r.route}" data-route="${r.route}" data-file="${r.file}" target="_blank" rel="noopener noreferrer" title="Open" aria-label="Open ${r.file}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 21H4V3h9l5 5v5M13 3v5h5"></path><path d="M21 16h-6v6M15 16l7 7"></path></svg><span class="download-label">Open</span></a>
  <a class="download file-download" href="${r.route}?download=1" data-route="${r.route}" data-file="${r.file}" download="${r.download}" title="Download" aria-label="Download ${r.file}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M5 17v4h14v-4"/></svg><span class="download-label">Download</span></a>
</div>`
    )
    .join('');

  const configNavAttrs = effectiveStartupLocked
    ? ' class="nav-item disabled" aria-disabled="true" tabindex="-1" data-view="config"'
    : ' class="nav-item" href="#config" data-view="config"';
  const subsNavAttrs =
    effectiveStartupLocked || !effectiveSubsUnlocked
      ? ' class="nav-item disabled" aria-disabled="true" tabindex="-1" data-view="subscriptions"'
      : ' class="nav-item" href="#subscriptions" data-view="subscriptions"';
  const brandHref = effectiveStartupLocked
    ? 'aria-disabled="true" tabindex="-1"'
    : 'href="./"';

  return `<!doctype html>
<html lang="zh"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light dark">
<meta name="referrer" content="no-referrer">
${effectiveStartupLocked ? '' : `<base href="${safeBasePath}">`}
<title>AGH Subscription</title>
<link rel="icon" type="image/png" media="(prefers-color-scheme: light)" href="${lightIconHref}">
<link rel="icon" type="image/png" media="(prefers-color-scheme: dark)" href="${darkIconHref}">
<link rel="icon" id="dynamic-favicon" type="image/png" href="${lightIconHref}">
<link rel="shortcut icon" id="dynamic-shortcut-icon" type="image/png" href="${lightIconHref}">
<link rel="apple-touch-icon" href="${lightIconHref}">
<script>try{const bt=window.matchMedia('(prefers-color-scheme: dark)'),l=${safeJsonForScript(lightIconHref)},d=${safeJsonForScript(darkIconHref)},uf=()=>{const h=bt.matches?d:l;const f=document.getElementById('dynamic-favicon');const s=document.getElementById('dynamic-shortcut-icon');if(f)f.href=h;if(s)s.href=h};uf();if(bt.addEventListener)bt.addEventListener('change',uf);else if(bt.addListener)bt.addListener(uf)}catch{}try{const theme=localStorage.getItem('agh-theme');if(theme==='dark'||theme==='light')document.documentElement.dataset.theme=theme;else if(window.matchMedia('(prefers-color-scheme:dark)').matches)document.documentElement.dataset.theme='dark'}catch{}</script>
<style>
:root{color-scheme:light;font-family:"Roboto Flex",Roboto,"Segoe UI","PingFang SC","Noto Sans SC","Microsoft YaHei",sans-serif;--surface:#fef7ff;--low:#f7f2fa;--mid:#f3edf7;--high:#ece6f0;--highest:#e6e0e9;--ink:#1d1b20;--muted:#49454f;--outline:#cac4d0;--primary:#6750a4;--on-primary:#fff;--container:#eaddff;--on-container:#21005d;--success:#b6f2cc;--on-success:#002111;--success-accent:#286a48;--error:#f9dedc;--on-error:#410e0b;--error-accent:#b3261e;--warn:#ffdf90;--on-warn:#241a00;--warn-accent:#715c00;--info:#dbe9ff;--on-info:#0b3b75}
:root[data-theme="dark"]{color-scheme:dark;--surface:#121218;--low:#191920;--mid:#202029;--high:#292832;--highest:#34323f;--ink:#e7e1ec;--muted:#c9c3d0;--outline:#494652;--primary:#cbc2ff;--on-primary:#332662;--container:#4c3f78;--on-container:#e7deff;--success:#143c2c;--on-success:#d6f6e4;--success-accent:#a9efca;--error:#5f1717;--on-error:#ffdad6;--error-accent:#ffb4ab;--warn:#4d4112;--on-warn:#ffe38a;--warn-accent:#f4d06f;--info:#1b385f;--on-info:#bdd9ff}
*{box-sizing:border-box}
html{min-width:320px;background:var(--surface);-webkit-text-size-adjust:100%;text-size-adjust:100%}
body{margin:0;min-width:320px;min-height:100dvh;overflow-x:hidden;overflow-y:auto;background:var(--surface);color:var(--ink);font-size:15px;line-height:1.5;text-rendering:optimizeLegibility}
a{color:inherit;text-decoration:none}
button,input{font:inherit}
button{cursor:pointer}
a:focus-visible,button:focus-visible,input:focus-visible{outline:3px solid var(--primary);outline-offset:3px}
[hidden]{display:none!important}
.topbar{position:sticky;top:0;z-index:20;height:72px;display:flex;align-items:center;justify-content:space-between;padding:0 24px 0 18px;background:var(--low);border-bottom:1px solid var(--outline)}
.brand{display:inline-flex;gap:12px;align-items:center;min-height:48px;font-size:22px;font-weight:700;letter-spacing:-.02em}
.brand[aria-disabled="true"]{cursor:default}
.brand img{width:44px;height:44px;flex:0 0 auto;display:block}
.brand .logo-dark,:root[data-theme="dark"] .brand .logo-light{display:none}
:root[data-theme="dark"] .brand .logo-dark{display:block}
.topbar-actions{display:flex;align-items:center;gap:12px}
.chip{display:inline-flex;align-items:center;min-height:38px;padding:0 16px;border-radius:999px;background:var(--container);color:var(--on-container);font-size:13px;font-weight:750;white-space:nowrap}
.chip.ok{background:var(--success);color:var(--on-success)}
.chip.warn{background:var(--warn);color:var(--on-warn)}
.chip.error{background:var(--error);color:var(--on-error)}
.chip.info{background:var(--info);color:var(--on-info)}
.rail{position:fixed;inset:72px auto 0 0;width:88px;padding:16px 8px;background:var(--low);border-right:1px solid var(--outline);display:flex;flex-direction:column;align-items:center;gap:8px;z-index:15}
.nav-item{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;width:64px;min-height:64px;padding:7px 4px;border-radius:22px;color:var(--muted);font-size:12px;font-weight:700;border:0;background:transparent;transition:background-color .16s ease,color .16s ease,opacity .16s ease,transform .16s ease}
.nav-item.active{background:var(--container);color:var(--on-container)}
.nav-item:hover:not(.disabled):not(.active){background:var(--high);color:var(--ink)}
.nav-item:active:not(.disabled){transform:scale(.97)}
.nav-item.disabled{opacity:.42;color:var(--muted);filter:grayscale(1);cursor:not-allowed;pointer-events:none}
.nav-item.bottom{margin-top:auto}
svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.nav-item svg{width:23px;height:23px}
.shell{margin-left:88px;min-height:calc(100dvh - 72px);padding:32px 24px 48px;display:grid;place-items:center}
main{width:min(1160px,100%);min-height:0;display:flex;flex-direction:column;justify-content:center;gap:20px}
.view{min-height:0;animation:appear .24s ease-out}
.page-header{display:flex;justify-content:space-between;align-items:end;gap:20px;margin-bottom:22px;flex-wrap:wrap}
.eyebrow{margin:0 0 8px;color:var(--primary);font-size:12px;font-weight:800;letter-spacing:.12em;text-transform:uppercase}
h1{margin:0;font-size:clamp(34px,4.4vw,52px);font-weight:520;line-height:1.06;letter-spacing:-.035em;text-wrap:balance}
h2{font-size:21px;font-weight:620;letter-spacing:-.015em;margin:0 0 8px}
p{margin:0}
.button,.download{display:inline-flex;align-items:center;justify-content:center;gap:7px;min-width:44px;min-height:44px;border:0;border-radius:999px;font-family:inherit;transition:box-shadow .16s ease,background-color .16s ease,filter .16s ease,transform .16s ease}
.button{padding:0 22px;background:var(--primary);color:var(--on-primary);font-size:13.5px;font-weight:760}
.button.secondary{background:var(--low);color:var(--on-container);border:1px solid var(--outline)}
.download{padding:0 14px;background:var(--container);color:var(--on-container);font-size:12px;font-weight:760}
.button:hover:not(:disabled){filter:brightness(1.06);transform:translateY(-1px)}
.button.secondary:hover:not(:disabled){filter:none;background:var(--high)}
.download:hover{box-shadow:0 4px 12px color-mix(in srgb,var(--primary) 24%,transparent);background:color-mix(in srgb,var(--container) 88%,var(--primary));transform:translateY(-1px)}
.button:active:not(:disabled){transform:translateY(0) scale(.97)}
.download:active{background:color-mix(in srgb,var(--container) 80%,var(--primary));transform:translateY(0) scale(.96)}
.button:disabled,.download:disabled{opacity:.55;cursor:not-allowed;transform:none}
.icon-btn:hover:not(:disabled){filter:brightness(1.06);transform:translateY(-1px)}
.icon-btn.secondary:hover:not(:disabled){filter:none;background:var(--highest)}
.icon-btn:active:not(:disabled){transform:scale(.96)}
.files{overflow:hidden;border:1px solid var(--outline);border-radius:24px;background:var(--low)}
.row{display:grid;grid-template-columns:repeat(3,minmax(0,1fr)) 80px 84px 84px 112px;align-items:center;column-gap:12px;padding:0 20px;min-height:64px}
.row+.row{border-top:1px solid var(--outline)}
.row:not(.head){transition:background-color .16s ease}
.row:not(.head):hover{background:var(--high)}
.head{min-height:44px;background:var(--high);color:var(--primary);font-size:13px;font-weight:800;letter-spacing:.04em}
.row>*{text-align:center;justify-self:center}
.file-cell{justify-self:stretch;min-width:0}
.file{display:grid;grid-template-columns:34px minmax(0,1fr);align-items:center;gap:10px;width:128px;max-width:100%;margin:auto;padding:0;font-size:15.5px;font-weight:680;letter-spacing:-.01em;text-align:left;white-space:nowrap}
.file-icon{display:grid;place-items:center;width:34px;height:34px;border-radius:11px;background:var(--container);color:var(--on-container)}
.file-icon svg{width:18px;height:18px}
.format,.size{font-size:13.5px;color:var(--muted);font-variant-numeric:tabular-nums}
.row .download{width:100%;min-width:44px;height:44px;min-height:44px;padding:0 12px;flex-shrink:0}
.download svg{width:18px;height:18px;flex:0 0 auto;stroke-width:1.9}
.download-label{white-space:nowrap}
.action-head svg{display:none}
.theme-toggle{width:44px;height:44px;padding:0;display:grid;place-items:center;border:0;border-radius:50%;background:var(--highest);color:var(--ink);transition:background-color .16s ease,color .16s ease,transform .16s ease}
.theme-toggle:hover{background:var(--container);color:var(--on-container);transform:translateY(-1px)}
.theme-toggle:active{transform:scale(.96)}
.lang-toggle{font-size:12px;font-weight:760;line-height:1;letter-spacing:.02em}
.theme-toggle .sun{display:none}
:root[data-theme="dark"] .theme-toggle .sun{display:block}
:root[data-theme="dark"] .theme-toggle .moon{display:none}
.notice-bar{padding:12px 16px;border-radius:16px;background:var(--warn);color:var(--on-warn);font-size:14px;font-weight:650;line-height:1.5}
.notice-bar.error{background:var(--error);color:var(--on-error)}
.panel-card{border:1px solid var(--outline);border-radius:24px;background:var(--low);padding:28px;display:flex;flex-direction:column;gap:20px}
.form-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:20px}
.field{display:flex;flex-direction:column;gap:8px}
.field.full{grid-column:1 / -1}
.field label{font-size:14px;font-weight:700;color:var(--ink);display:flex;align-items:center;justify-content:space-between;gap:8px}
.label-main{display:inline-flex;align-items:center;gap:8px}
.req-tag,.opt-tag{font-size:11.5px;font-weight:760;padding:2px 9px;border-radius:999px;line-height:1.4}
.req-tag{background:var(--error);color:var(--on-error)}
.opt-tag{background:var(--info);color:var(--on-info)}
.field input{width:100%;min-height:46px;padding:0 16px;border-radius:14px;border:1px solid var(--outline);background:var(--surface);color:var(--ink);font-size:14.5px;transition:border-color .16s ease,background-color .16s ease}
.field input:hover{border-color:var(--muted)}
.field input:focus{border-color:var(--primary)}
.field input::placeholder{color:var(--muted);opacity:.72}
.field-badge{font-size:11.5px;font-weight:750;padding:2px 10px;border-radius:999px;background:var(--high);color:var(--muted);white-space:nowrap}
.field-badge.active{background:var(--success);color:var(--on-success)}
.form-actions{display:flex;flex-wrap:wrap;gap:12px;align-items:center;padding-top:4px}
.status-card{border:1px solid var(--outline);background:var(--low);padding:24px 28px;border-radius:24px}
.status-card.ok{background:var(--success);color:var(--on-success);border-color:var(--success-accent)}
.status-card.warn{background:var(--warn);color:var(--on-warn);border-color:var(--warn-accent)}
.status-card.error{background:var(--error);color:var(--on-error);border-color:var(--error-accent)}
.status-title{font-size:clamp(19px,1.9vw,23px);font-weight:650;letter-spacing:-.015em;margin-bottom:6px}
.status-sub{margin-top:8px;font-size:14px;opacity:.92;overflow-wrap:anywhere}
.checks{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin:18px 0}
.check{padding:12px 14px;border-radius:16px;background:var(--high);font-size:14.5px;font-weight:680;color:var(--ink)}
.check.ok{background:var(--success);color:var(--on-success)}
.check.warn{background:var(--warn);color:var(--on-warn)}
.check.error{background:var(--error);color:var(--on-error)}
.check.info{background:var(--info);color:var(--on-info)}
.check small{display:block;font-size:12.5px;font-weight:500;margin-top:3px;opacity:.92;overflow-wrap:anywhere}
.meta-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin-top:18px}
.meta-tile{padding:14px 18px;border-radius:18px;background:var(--low);border:1px solid var(--outline)}
.meta-tile span{display:block;font-size:12.5px;color:var(--muted)}
.meta-tile strong{display:block;font-size:19px;font-variant-numeric:tabular-nums;margin-top:4px;overflow-wrap:anywhere;line-height:1.35}
.meta-tile strong.compact{font-size:13px;font-weight:700;letter-spacing:-.01em}
.status-actions{display:flex;align-items:center;gap:12px;flex-wrap:wrap}
.checked-at{color:var(--muted);font-size:13px;font-variant-numeric:tabular-nums}
.guide-card{border:1px solid var(--outline);background:var(--low);padding:18px 22px;border-radius:20px;display:flex;flex-direction:column;gap:8px;font-size:14px;color:var(--muted);margin-bottom:16px}
.guide-card strong{color:var(--ink)}
.toast{position:fixed;left:50%;bottom:28px;transform:translateX(-50%);padding:13px 20px;max-width:calc(100% - 32px);border-radius:16px;background:var(--ink);color:var(--surface);box-shadow:0 4px 16px rgb(0 0 0 / .22);z-index:40;font-size:14px;font-weight:550}
.toast.error{background:var(--error);color:var(--on-error);border:1px solid var(--error-accent)}
.modal-backdrop{position:fixed;inset:0;background:rgb(5 5 10 / .56);backdrop-filter:blur(6px);display:grid;place-items:center;z-index:30;padding:16px}
.modal{background:var(--mid);color:var(--ink);border:1px solid var(--outline);border-radius:24px;padding:24px;width:min(360px,100%);display:flex;flex-direction:column;align-items:center;gap:14px;text-align:center;box-shadow:0 24px 80px rgb(0 0 0 / .42)}
.modal-title{margin:0}
.modal-qr{width:240px;height:240px;background:#fff;border-radius:16px;padding:12px;border:1px solid var(--outline)}
.modal-qr img{width:100%;height:100%;display:block}
.modal-url{width:100%;font-size:12.5px;color:var(--muted);background:var(--high);padding:8px 12px;border-radius:12px;word-break:break-all;max-height:80px;overflow:auto}
.modal-actions{display:flex;align-items:center;gap:14px}
.icon-btn{width:44px;height:44px;padding:0;display:grid;place-items:center;border:0;border-radius:50%;aspect-ratio:1;background:var(--primary);color:var(--on-primary);transition:background-color .16s ease,transform .16s ease,filter .16s ease}
.icon-btn.secondary{background:var(--high);color:var(--ink);border:1px solid var(--outline)}
.icon-btn svg{width:20px;height:20px}
noscript{display:block;color:var(--error-accent)}
@keyframes appear{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
@media(prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}
@media(min-width:700px) and (min-height:650px){.head>.head-file{transform:translateX(-14px)}}
@media(max-width:1100px), (height < 650px){
  .row{grid-template-columns:minmax(116px,1fr) minmax(60px,.7fr) minmax(72px,.8fr) repeat(4,44px);column-gap:10px;padding:0 16px}
  .row .download{position:relative;width:44px;min-width:44px;height:44px;min-height:44px;aspect-ratio:1;padding:0;gap:0;border-radius:50%;flex:0 0 auto}
  .download-label,.head .action-head>span{display:none}
  .action-head svg{display:block;margin:auto}
  .shell{padding:24px 20px}
  .checks{grid-template-columns:repeat(2,minmax(0,1fr))}
  .meta-grid{grid-template-columns:repeat(2,minmax(0,1fr))}
}
@media(width < 700px), (height < 650px){
  body{height:auto;min-height:100dvh;overflow:auto;overscroll-behavior-y:none}
  .topbar{height:56px;padding:0 16px}
  .brand{gap:10px;font-size:20px}
  .brand img{width:34px;height:34px}
  .rail{inset:auto 0 0;height:calc(64px + env(safe-area-inset-bottom));width:auto;flex-direction:row;align-items:stretch;padding:4px 4px calc(4px + env(safe-area-inset-bottom));border-right:0;border-top:1px solid var(--outline);gap:2px}
  .nav-item{flex:1;width:auto;min-width:0;min-height:54px;padding:4px 2px;border-radius:18px;font-size:10.5px;gap:2px;white-space:nowrap}
  .nav-item svg{width:20px;height:20px}
  .nav-item.bottom{margin-top:0}
  .shell{margin-left:0;display:block;min-height:auto;padding:16px 12px calc(76px + env(safe-area-inset-bottom))}
  main{width:min(720px,100%);margin:0 auto;gap:14px}
  .page-header{flex-direction:column;align-items:flex-start;gap:10px;margin-bottom:14px}
  .eyebrow{display:none}
  h1{font-size:28px}
  .chip{max-width:100%;min-height:30px;padding:0 12px;font-size:12px}
  .button{min-height:42px;padding:0 18px;line-height:1.3}
  .files{border-radius:18px}
  .files .head{display:none}
  .files .row:not(.head){grid-template-columns:max-content minmax(0,1fr) repeat(4,40px);grid-template-areas:"name name qr copy open dl" "format size qr copy open dl";gap:2px 6px;padding:11px 12px;min-height:0}
  .row>.file-cell{grid-area:name;min-width:0}
  .row>.format{grid-area:format}
  .row>.size{grid-area:size;padding-left:6px}
  .row>.format,.row>.size{justify-self:start;text-align:left;font-size:12px;line-height:1.3;white-space:nowrap}
  .row>.file-qr{grid-area:qr}
  .row>.file-copy{grid-area:copy}
  .row>.file-open{grid-area:open}
  .row>.file-download{grid-area:dl}
  .row .download{width:40px;min-width:40px;height:40px;min-height:40px;aspect-ratio:1;padding:0;gap:0;border-radius:50%;flex:0 0 auto;align-self:center;justify-self:center}
  .row .download svg{width:17px;height:17px}
  .file{display:block;width:auto;font-size:15px;line-height:1.3;overflow-wrap:anywhere}
  .file-icon{display:none}
  .check{font-size:13.5px}
  .status-card{padding:18px 20px;border-radius:20px}
  .status-title{font-size:19px}
  .panel-card{padding:18px;border-radius:20px;gap:16px}
  .form-grid{grid-template-columns:1fr;gap:14px}
  .meta-grid{grid-template-columns:1fr}
  .toast{bottom:calc(76px + env(safe-area-inset-bottom))}
}
@media(width <= 350px){
  .files .row:not(.head){grid-template-columns:max-content minmax(0,1fr) repeat(4,36px);gap:2px 4px;padding:10px}
  .row .download{width:36px;min-width:36px;height:36px;min-height:36px}
  .row .download svg{width:16px;height:16px}
  .row>.size{padding-left:4px}
}
@media(width < 700px) and (max-height:680px), (height < 650px){
  .topbar{height:48px}
  .brand img{width:30px;height:30px}
  .rail{height:calc(56px + env(safe-area-inset-bottom))}
  .nav-item{min-height:46px;gap:2px}
  .toast{bottom:calc(64px + env(safe-area-inset-bottom))}
  .shell{padding-top:10px;padding-bottom:calc(66px + env(safe-area-inset-bottom))}
  .page-header{gap:6px;margin-bottom:8px}
  h1{font-size:24px}
  .chip{min-height:26px;padding:0 10px}
  .files .row:not(.head){padding-block:7px;row-gap:1px}
  .row .file{font-size:14.5px;line-height:1.2}
}
@media(max-height:620px){
  .shell{padding-bottom:calc(60px + env(safe-area-inset-bottom))}
  .files .row:not(.head){padding-block:5px}
}
@media(min-width:700px) and (650px <= height <= 720px){
  .shell{padding-top:18px;padding-bottom:18px}
  .page-header{margin-bottom:14px}
  h1{font-size:34px}
  .row{min-height:56px}
  .head{min-height:40px}
}
</style></head>
<body>
<header class="topbar">
  <a class="brand" id="brand-link" aria-label="AGH home" ${brandHref}>
    <img class="logo-light" src="${lightIconHref}" alt="AGH">
    <img class="logo-dark" src="${darkIconHref}" alt="AGH">
    <span>AGH</span>
  </a>
  <div class="topbar-actions">
    <button class="theme-toggle lang-toggle" id="lang-toggle" type="button" title="Language">EN</button>
    <button class="theme-toggle" id="theme-toggle" type="button" aria-label="Theme">
      <svg class="moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20.8 13A9 9 0 0 1 11 3.2 9 9 0 1 0 20.8 13Z"/></svg>
      <svg class="sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/></svg>
    </button>
  </div>
</header>

<nav class="rail" aria-label="Navigation">
  <a class="nav-item" href="#status" data-view="status">
    <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="m7 12 3 3 7-7"/></svg>
    <span>Status</span>
  </a>
  <a${configNavAttrs}>
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.5 6.5 2 12l5.5 5.5M16.5 6.5 22 12l-5.5 5.5"/><rect x="7.1" y="11.1" width="1.8" height="1.8" fill="currentColor" stroke="none"/><rect x="11.1" y="11.1" width="1.8" height="1.8" fill="currentColor" stroke="none"/><rect x="15.1" y="11.1" width="1.8" height="1.8" fill="currentColor" stroke="none"/></svg>
    <span>Config</span>
  </a>
  <a${subsNavAttrs}>
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h6l2 2h8v11H4Z"/></svg>
    <span>Subs</span>
  </a>
  <a class="nav-item bottom" href="https://github.com/Fiatnorm/Argo-Xray" target="_blank" rel="noopener noreferrer">
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4h5v5M20 4L10 14M18 13v7H4V6h7"/></svg>
    <span>AGX</span>
  </a>
  <a class="nav-item" href="https://github.com/Fiatnorm/Argo-Singbox" target="_blank" rel="noopener noreferrer">
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4h5v5M20 4L10 14M18 13v7H4V6h7"/></svg>
    <span>AGS</span>
  </a>
  <a class="nav-item" href="https://github.com/Fiatnorm/Argo-Hub" target="_blank" rel="noopener noreferrer">
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21"/></svg>
    <span>GitHub</span>
  </a>
  <a class="nav-item" href="https://raw.githubusercontent.com/Fiatnorm/Argo-Hub/refs/heads/main/LICENSE" target="_blank" rel="noopener noreferrer">
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v18M5 7h14M7 7l-3 7h6l-3-7ZM17 7l-3 7h6l-3-7ZM8 21h8"/></svg>
    <span>License</span>
  </a>
</nav>

<div class="shell"><main>
  <section class="view" id="status" hidden>
    <header class="page-header">
      <div>
        <p class="eyebrow">AGH</p>
        <h1>Status</h1>
      </div>
      <span class="chip" id="status-mode-chip" hidden></span>
    </header>
    <div class="status-card" id="status-card" role="status" aria-live="polite">
      <p class="status-title" id="status-title"></p>
      <p id="status-detail"></p>
      <p class="status-sub" id="status-error-detail" hidden></p>
    </div>
    <div class="meta-grid" id="meta-grid"></div>
    <div class="checks" id="checks"></div>
    <div class="guide-card" id="startup-guide" hidden>
      <strong data-i18n="guideTitle"></strong>
      <p data-i18n="guideStep1"></p>
      <p data-i18n="guideStep2"></p>
      <p data-i18n="guideStep3"></p>
    </div>
    <div class="guide-card" id="config-guide" hidden>
      <strong data-i18n="cfgGuideTitle"></strong>
      <p data-i18n="cfgGuideStep1"></p>
      <p data-i18n="cfgGuideStep2"></p>
      <p data-i18n="cfgGuideStep3"></p>
    </div>
    <div class="status-actions">
      <a class="button" id="open-cf-btn" href="https://dash.cloudflare.com/" target="_blank" rel="noopener noreferrer" hidden>Open Cloudflare ↗</a>
      <button class="button" id="goto-config-btn" type="button" hidden>Go to Config</button>
      <button class="button secondary" id="recheck" type="button">Check again</button>
      <span class="checked-at" id="checked-at"></span>
    </div>
  </section>

  <section class="view" id="config" hidden>
    <header class="page-header">
      <div>
        <p class="eyebrow">AGH</p>
        <h1>Config</h1>
      </div>
    </header>
    <form class="panel-card" id="config-form">
      <div class="notice-bar error" id="kv-missing-banner" hidden data-i18n="kvMissing"></div>
      <div class="notice-bar" id="req-missing-banner" hidden data-i18n="reqMissingBanner"></div>
      <div class="form-grid">
        <div class="field full">
          <label for="cfg-raw-url"><span class="label-main"><span data-i18n="labelRawUrl"></span><span class="req-tag" data-i18n="requiredTag"></span></span><span class="field-badge" id="badge-raw-url"></span></label>
          <input id="cfg-raw-url" type="url" placeholder="https://example.com/nodes">
        </div>
        <div class="field full">
          <label for="cfg-ip-url"><span class="label-main"><span data-i18n="labelIpUrl"></span><span class="req-tag" data-i18n="requiredTag"></span></span><span class="field-badge" id="badge-ip-url"></span></label>
          <input id="cfg-ip-url" type="url" placeholder="https://example.com/preferred-ips.txt">
        </div>
        <div class="field full">
          <label for="cfg-sni-url"><span class="label-main"><span data-i18n="labelHostUrl"></span><span class="opt-tag" data-i18n="optionalTag"></span></span><span class="field-badge" id="badge-sni-url"></span></label>
          <input id="cfg-sni-url" type="url" placeholder="https://example.com/domains.txt">
        </div>
        <div class="field">
          <label for="cfg-sub-api"><span class="label-main"><span data-i18n="labelConverterBackend"></span><span class="opt-tag" data-i18n="optionalTag"></span></span><span class="field-badge" id="badge-sub-api"></span></label>
          <input id="cfg-sub-api" type="url" placeholder="https://api.v1.mk or https://url.v1.mk">
        </div>
        <div class="field">
          <label for="cfg-sub-name"><span class="label-main"><span data-i18n="labelSubName"></span><span class="opt-tag" data-i18n="optionalTag"></span></span><span class="field-badge" id="badge-sub-name"></span></label>
          <input id="cfg-sub-name" type="text" placeholder="Argo-Hub">
        </div>
        <div class="field full">
          <label for="cfg-sub-config"><span class="label-main"><span data-i18n="labelConverterConfig"></span><span class="opt-tag" data-i18n="optionalTag"></span></span><span class="field-badge" id="badge-sub-config"></span></label>
          <input id="cfg-sub-config" type="url" placeholder="https://raw.githubusercontent.com/ACL4SSR/...">
        </div>
      </div>
      <div class="form-actions">
        <button type="submit" class="button" id="save-config-btn">Save</button>
        <button type="button" class="button secondary" id="reset-config-btn">Reset</button>
      </div>
    </form>
  </section>

  <section class="view" id="subscriptions" hidden>
    <header class="page-header">
      <div>
        <p class="eyebrow">AGH</p>
        <h1>Subscription</h1>
      </div>
      <span class="chip">VLESS · VMess · Trojan · XHTTP · SS</span>
    </header>

    <div class="files">
      <div class="row head" aria-hidden="true">
        <span class="head-file">File</span>
        <span>Format</span>
        <span>Size</span>
        <span class="action-head"><span>QR</span><svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg></span>
        <span class="action-head"><span>Copy</span>${COPY_ICON}</span>
        <span class="action-head"><span>Open</span><svg viewBox="0 0 24 24"><path d="M13 21H4V3h9l5 5v5M13 3v5h5"/><path d="M21 16h-6v6M15 16l7 7"/></svg></span>
        <span class="action-head"><span>Download</span><svg viewBox="0 0 24 24"><path d="M12 3v12m-5-5 5 5 5-5M5 17v4h14v-4"/></svg></span>
      </div>
      ${rows}
    </div>
  </section>

  <noscript>JavaScript is required for status checks.</noscript>
</main></div>

<div class="modal-backdrop" id="qr-modal" hidden>
  <div class="modal" role="dialog" aria-modal="true" aria-labelledby="qr-modal-title">
    <h2 class="modal-title" id="qr-modal-title">QR</h2>
    <div class="modal-qr"><img id="qr-modal-img" alt="QR Code"></div>
    <div class="modal-url" id="qr-modal-url"></div>
    <div class="modal-actions">
      <button type="button" class="icon-btn" id="qr-modal-copy" title="Copy" aria-label="Copy">${COPY_ICON}</button>
      <button type="button" class="icon-btn secondary" id="qr-modal-close" title="Close" aria-label="Close">${CLOSE_ICON}</button>
    </div>
  </div>
</div>

<div id="copy-feedback" class="toast" role="status" aria-live="polite" hidden></div>

<script>
const INIT = ${initData};
const WORDS = {
  zh: {
    labelRawUrl: '原始节点订阅',
    labelIpUrl: '优选 IP 列表',
    labelHostUrl: '自定义 Host 列表',
    labelConverterBackend: '订阅转换后端',
    labelConverterConfig: '订阅转换配置',
    labelSubName: '订阅名称',
    requiredTag: '必填',
    optionalTag: '选填',
    reqMissingBanner: '请先填写并保存「原始节点订阅」与「优选 IP 列表」，完成后将自动解锁 Subs。',
    kvMissing: '未检测到 KV 存储绑定，请先在 Cloudflare 后台绑定后再保存设置。',
    savedBadge: '已保存',
    defaultBadge: '默认',
    autoBadge: '自动',
    copied: '已复制',
    copyFailed: '复制失败',
    saved: '已保存',
    savedUnlocked: '已保存，订阅中心已解锁',
    savedStillLocked: '已保存，请补齐必填项以解锁订阅',
    saveFailed: '保存失败',
    resetDone: '已恢复默认设置',
    resetFailed: '重置失败',
    checking: '正在检查订阅状态...',
    checkingChip: '检查中',
    ready: '订阅中心运行正常',
    readyChip: '运行正常',
    failed: '部分检查未通过',
    failedChip: '检查异常',
    limited: '仅检查订阅链接可用性，不代表节点实际连通性。',
    startupErrorTitle: '尚未完成初始化',
    startupErrorDetail: '请先在 Cloudflare 后台添加 KEY 并绑定 KV 命名空间，完成后刷新本页。',
    startupChip: '未启动',
    guideTitle: '快速启动',
    guideStep1: '1. 点击下方 Open Cloudflare ↗ 进入对应 Worker / Pages 设置。',
    guideStep2: '2. 添加环境变量 KEY 作为访问密钥。',
    guideStep3: '3. 绑定名为 KV 的命名空间，重新部署后刷新本页。',
    cfgMissingTitle: '请先完成必填设置',
    cfgMissingDetail: '前往 Config 填写「原始节点订阅」与「优选 IP 列表」并保存，即可解锁订阅中心。',
    cfgMissingChip: '待配置',
    cfgGuideTitle: '配置步骤',
    cfgGuideStep1: '1. 点击下方 Go to Config 打开设置页面。',
    cfgGuideStep2: '2. 填写「原始节点订阅」与「优选 IP 列表」并点击 Save。',
    cfgGuideStep3: '3. 保存后订阅中心将自动解锁。',
    checked: '检查时间',
    metaRaw: '原始节点',
    metaIp: '优选地址',
    metaHost: '自定义 Host',
    metaOut: '生成节点',
    metaBackend: '转换后端',
    metaProto: '协议分布',
    totalLabel: '∑ {n}',
    tileTokenKv: 'KEY · KV',
    tileNodeSource: '原始节点',
    tilePreferredIp: '优选地址',
    fallbackTag: '（兜底）',
    fallbackLabel: 'Fallback',
    unavailableLabel: '不可用',
    autoSelectedTag: '自动优选',
    readyLabel: '已就绪',
    boundLabel: '已绑定',
    unboundLabel: '未绑定',
    configuredLabel: '已配置',
    missingLabel: '未配置',
    lockedLabel: '锁定',
    rawSkippedWarn: '跳过无效 {n} 条',
    errHtmlPage: '返回了 HTML 错误页',
    errBadGateway: '上游网关错误',
    errUnavailable: '服务暂不可用',
    errGatewayTimeout: '上游响应超时',
    errCfOrigin: 'Cloudflare 源站异常',
    errWorkerLimit: 'Worker 资源或 CPU 超限',
    errWorkerException: 'Worker 运行异常',
    errRuleMissingVal: '规则模板含空值或无效路由规则（不兼容 Sing-Box）',
    errGroupIncompat: '规则模板含不兼容的策略组类型',
    errRegexBroken: '规则模板含损坏的正则规则',
  },
  en: {
    labelRawUrl: 'Node Source URL',
    labelIpUrl: 'Preferred IP URL',
    labelHostUrl: 'Custom Host URL',
    labelConverterBackend: 'Converter Backend',
    labelConverterConfig: 'Converter Config',
    labelSubName: 'Subscription Name',
    requiredTag: 'Required',
    optionalTag: 'Optional',
    reqMissingBanner: 'Please save valid Node Source URL and Preferred IP URL to unlock Subs.',
    kvMissing: 'KV storage is not bound yet. Bind a KV namespace in Cloudflare before saving.',
    savedBadge: 'Saved',
    defaultBadge: 'Default',
    autoBadge: 'Auto',
    copied: 'Copied',
    copyFailed: 'Copy failed',
    saved: 'Saved',
    savedUnlocked: 'Saved · Subs unlocked',
    savedStillLocked: 'Saved · Fill required fields to unlock Subs',
    saveFailed: 'Save failed',
    resetDone: 'Reset to defaults',
    resetFailed: 'Reset failed',
    checking: 'Checking subscription status...',
    checkingChip: 'Checking',
    ready: 'Subscription center is healthy',
    readyChip: 'Healthy',
    failed: 'Some checks failed',
    failedChip: 'Issues',
    limited: 'Checks subscription availability only, not proxy connectivity.',
    startupErrorTitle: 'Setup incomplete',
    startupErrorDetail: 'Add KEY and bind a KV namespace named KV in Cloudflare, then refresh.',
    startupChip: 'Locked',
    guideTitle: 'Quick Setup',
    guideStep1: '1. Click Open Cloudflare ↗ below and open your Worker / Pages settings.',
    guideStep2: '2. Add an environment variable named KEY as your access key.',
    guideStep3: '3. Bind a KV namespace named KV, redeploy, and refresh this page.',
    cfgMissingTitle: 'Required settings missing',
    cfgMissingDetail: 'Go to Config, enter Node Source URL and Preferred IP URL, and save to unlock Subs.',
    cfgMissingChip: 'Setup required',
    cfgGuideTitle: 'Setup Steps',
    cfgGuideStep1: '1. Click Go to Config below to open settings.',
    cfgGuideStep2: '2. Fill in Node Source URL and Preferred IP URL, then click Save.',
    cfgGuideStep3: '3. Subscriptions will unlock automatically after saving.',
    checked: 'Checked at',
    metaRaw: 'Raw nodes',
    metaIp: 'Preferred IPs',
    metaHost: 'Custom Host',
    metaOut: 'Output nodes',
    metaBackend: 'Converter',
    metaProto: 'Protocols',
    totalLabel: '∑ {n}',
    tileTokenKv: 'KEY · KV',
    tileNodeSource: 'Node Source',
    tilePreferredIp: 'Preferred IPs',
    fallbackTag: ' (fallback)',
    fallbackLabel: 'Fallback',
    unavailableLabel: 'Unavailable',
    autoSelectedTag: 'Auto',
    readyLabel: 'Ready',
    boundLabel: 'Bound',
    unboundLabel: 'Unbound',
    configuredLabel: 'Configured',
    missingLabel: 'Missing',
    lockedLabel: 'Locked',
    rawSkippedWarn: 'skipped {n}',
    errHtmlPage: 'HTML error page returned',
    errBadGateway: 'Upstream bad gateway',
    errUnavailable: 'Service unavailable',
    errGatewayTimeout: 'Gateway timeout',
    errCfOrigin: 'Cloudflare origin error',
    errWorkerLimit: 'Worker resource or CPU limit exceeded',
    errWorkerException: 'Worker runtime exception',
    errRuleMissingVal: 'Config contains invalid/empty routing rule for Sing-Box',
    errGroupIncompat: 'Config contains incompatible proxy-group type',
    errRegexBroken: 'Config contains broken regex rule',
  }
};

let lang = 'zh';
try {
  const saved = localStorage.getItem('agh-lang');
  if (saved === 'en' || saved === 'zh') lang = saved;
} catch {}

let currentState = {
  startupLocked: Boolean(INIT.startupLocked),
  missingKey: Boolean(INIT.missingKey),
  missingKv: Boolean(INIT.missingKv),
  missingRawNodeUrl: Boolean(INIT.missingRawNodeUrl),
  missingPreferredIpUrl: Boolean(INIT.missingPreferredIpUrl),
  subsUnlocked: Boolean(INIT.subsUnlocked),
  kvBound: Boolean(INIT.kvBound),
  kvHasConfig: Boolean(INIT.kvHasConfig),
  kvError: INIT.kvError || '',
  config: { ...(INIT.config || {}) },
  defaults: { ...(INIT.defaults || {}) },
};
let activeModalUrl = '';
let activeModalRoute = '';
let feedbackTimer;
const qrSvgCache = new Map();
function svgToDataUri(svg) {
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}
if (INIT.qrSvgs && typeof INIT.qrSvgs === 'object') {
  for (const [k, v] of Object.entries(INIT.qrSvgs)) {
    if (typeof v === 'string' && v.includes('<svg')) {
      qrSvgCache.set(k, svgToDataUri(v));
    }
  }
}
let sizesLoaded = false;
let sizesLoading = false;
let checkRunning = false;
let sizeEpoch = 0;
let lastStatusSnapshot = null;
const byteEncoder = typeof TextEncoder !== 'undefined' ? new TextEncoder() : null;

async function fetchWithTimeout(url, options = {}, timeoutMs = 15000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

function tr(key) {
  return (WORDS[lang] && WORDS[lang][key]) || key;
}

function absUrl(rel) {
  return new URL(rel, document.baseURI).href;
}

function formatBytes(n) {
  if (typeof n !== 'number' || !Number.isFinite(n) || n < 0) return '—';
  return n >= 1000 ? Number((n / 1000).toFixed(2)) + 'KB' : n + 'B';
}

function measureBytes(text) {
  if (byteEncoder) return byteEncoder.encode(text).length;
  return text.length;
}

function setSizeCell(route, bytes) {
  if (route === 'auto') return;
  const el = document.querySelector('[data-size-for="' + route + '"]');
  if (!el) return;
  el.textContent = typeof bytes === 'number' && Number.isFinite(bytes) ? formatBytes(bytes) : '—';
}

function resetSizes() {
  sizeEpoch += 1;
  sizesLoaded = false;
  sizesLoading = false;
  checkRunning = false;
  lastStatusSnapshot = null;
  for (const k of ['raw', 'base64', 'clash', 'sing-box']) {
    const el = document.querySelector('[data-size-for="' + k + '"]');
    if (el) el.textContent = '—';
  }
}

async function loadSubscriptionSizes(force = false) {
  if (currentState.startupLocked || !currentState.subsUnlocked) return;
  if (sizesLoading) return;
  if (sizesLoaded && !force) return;
  sizesLoading = true;
  const epoch = sizeEpoch;
  const routes = ['raw', 'base64', 'clash', 'sing-box'];
  await Promise.allSettled(
    routes.map(async (route) => {
      try {
        const res = await fetchWithTimeout(route, { cache: 'no-store' }, 15000);
        if (epoch !== sizeEpoch) return;
        if (!res.ok) {
          setSizeCell(route, null);
          return;
        }
        const body = await res.text();
        if (epoch !== sizeEpoch) return;
        setSizeCell(route, body.length > 0 ? measureBytes(body) : 0);
      } catch {
        if (epoch === sizeEpoch) setSizeCell(route, null);
      }
    })
  );
  if (epoch === sizeEpoch) {
    sizesLoaded = true;
    sizesLoading = false;
  }
}

function isValidHttpUrlClient(value) {
  const trimmed = String(value || '').trim();
  if (!trimmed || /[\\s\\r\\n,;]/.test(trimmed)) return false;
  try {
    const u = new URL(trimmed);
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch {
    return false;
  }
}

function getDefaultView() {
  return !currentState.startupLocked && currentState.subsUnlocked ? 'subscriptions' : 'status';
}

function syncReadiness(serverFlags = null) {
  if (serverFlags) {
    if (typeof serverFlags.missingRawNodeUrl === 'boolean') {
      currentState.missingRawNodeUrl = serverFlags.missingRawNodeUrl;
    }
    if (typeof serverFlags.missingPreferredIpUrl === 'boolean') {
      currentState.missingPreferredIpUrl = serverFlags.missingPreferredIpUrl;
    }
    if (typeof serverFlags.subsUnlocked === 'boolean') {
      currentState.subsUnlocked = !currentState.startupLocked && serverFlags.subsUnlocked;
    }
  } else {
    const cfg = currentState.config || {};
    currentState.missingRawNodeUrl = !isValidHttpUrlClient(cfg.rawNodeUrl);
    currentState.missingPreferredIpUrl = !isValidHttpUrlClient(cfg.preferredIpUrl);
    currentState.subsUnlocked =
      !currentState.startupLocked &&
      !currentState.missingRawNodeUrl &&
      !currentState.missingPreferredIpUrl;
  }

  const configNav = document.querySelector('[data-view="config"]');
  if (configNav) {
    const disabled = currentState.startupLocked;
    configNav.classList.toggle('disabled', disabled);
    if (disabled) {
      configNav.setAttribute('aria-disabled', 'true');
      configNav.setAttribute('tabindex', '-1');
      configNav.removeAttribute('href');
    } else {
      configNav.removeAttribute('aria-disabled');
      configNav.removeAttribute('tabindex');
      configNav.setAttribute('href', '#config');
    }
  }

  const subsNav = document.querySelector('[data-view="subscriptions"]');
  if (subsNav) {
    const disabled = currentState.startupLocked || !currentState.subsUnlocked;
    subsNav.classList.toggle('disabled', disabled);
    if (disabled) {
      subsNav.setAttribute('aria-disabled', 'true');
      subsNav.setAttribute('tabindex', '-1');
      subsNav.removeAttribute('href');
    } else {
      subsNav.removeAttribute('aria-disabled');
      subsNav.removeAttribute('tabindex');
      subsNav.setAttribute('href', '#subscriptions');
    }
  }

  const brandLink = document.getElementById('brand-link');
  if (brandLink) {
    if (currentState.startupLocked) {
      brandLink.removeAttribute('href');
      brandLink.setAttribute('aria-disabled', 'true');
      brandLink.setAttribute('tabindex', '-1');
    } else {
      brandLink.setAttribute('href', './');
      brandLink.removeAttribute('aria-disabled');
      brandLink.removeAttribute('tabindex');
    }
  }

  const reqBanner = document.getElementById('req-missing-banner');
  if (reqBanner) {
    reqBanner.hidden = currentState.startupLocked || currentState.subsUnlocked;
  }
}

function showToast(msg, isError = false) {
  const el = document.getElementById('copy-feedback');
  clearTimeout(feedbackTimer);
  el.textContent = msg;
  el.classList.toggle('error', isError);
  el.hidden = false;
  feedbackTimer = setTimeout(() => (el.hidden = true), 2800);
}

async function copyText(text, label) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
    } else {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.cssText = 'position:fixed;opacity:0;pointer-events:none';
      document.body.append(ta);
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      if (!ok) throw Error('execCommand failed');
    }
    showToast(tr('copied') + (label ? ' · ' + label : ''));
  } catch {
    showToast(tr('copyFailed'), true);
  }
}

function updateKvStateUI() {
  const bound = Boolean(currentState.kvBound);
  const banner = document.getElementById('kv-missing-banner');
  if (banner) banner.hidden = bound;
  const saveBtn = document.getElementById('save-config-btn');
  const resetBtn = document.getElementById('reset-config-btn');
  if (saveBtn) saveBtn.disabled = !bound;
  if (resetBtn) resetBtn.disabled = !bound;
}

function fillConfigForm(shouldSync = true) {
  const cfg = currentState.config || {};
  const defs = currentState.defaults || {};
  const map = [
    ['rawNodeUrl', 'cfg-raw-url', 'badge-raw-url'],
    ['preferredIpUrl', 'cfg-ip-url', 'badge-ip-url'],
    ['customHostSniUrl', 'cfg-sni-url', 'badge-sni-url'],
    ['subConverterBackend', 'cfg-sub-api', 'badge-sub-api'],
    ['subConverterConfig', 'cfg-sub-config', 'badge-sub-config'],
    ['subName', 'cfg-sub-name', 'badge-sub-name'],
  ];
  for (const [key, inputId, badgeId] of map) {
    const input = document.getElementById(inputId);
    const badge = document.getElementById(badgeId);
    if (!input || !badge) continue;
    if (document.activeElement !== input) {
      input.value = cfg[key] || '';
    }
    if (key === 'subConverterBackend') {
      input.placeholder = 'https://api.v1.mk or https://url.v1.mk';
    } else if (defs[key]) {
      input.placeholder = defs[key];
    }
    const hasVal = Boolean(cfg[key]);
    const isSaved = currentState.kvHasConfig && hasVal;
    if (key === 'subConverterBackend' && !hasVal) {
      badge.textContent = tr('autoBadge');
      badge.classList.remove('active');
    } else {
      badge.textContent = isSaved ? tr('savedBadge') : tr('defaultBadge');
      badge.classList.toggle('active', isSaved);
    }
  }
  updateKvStateUI();
  if (shouldSync) syncReadiness();
}

function applyLanguage(renderStatus = true) {
  document.documentElement.lang = lang;
  document.getElementById('lang-toggle').textContent = lang === 'zh' ? 'EN' : '中';
  document.title = 'AGH Subscription';
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    el.textContent = tr(el.dataset.i18n);
  });
  fillConfigForm();
  if (!renderStatus) return;
  if (currentState.startupLocked) {
    renderStartupLockedStatus();
  } else if (!currentState.subsUnlocked) {
    renderConfigRequiredStatus();
  } else if (!document.getElementById('status').hidden) {
    if (lastStatusSnapshot) {
      renderStatusSnapshot(lastStatusSnapshot);
    } else {
      checkStatus();
    }
  }
}

function renderCheckTiles(checks) {
  document.getElementById('checks').replaceChildren(
    ...checks.map((r) => {
      const el = document.createElement('div');
      const cls = r.state || (r.ok ? 'ok' : r.warn ? 'warn' : 'error');
      const icon = cls === 'ok' ? '✓ ' : cls === 'warn' ? '• ' : '✗ ';
      el.className = 'check ' + cls;
      el.textContent = icon + r.label;
      if (r.reason) {
        const sm = document.createElement('small');
        sm.textContent = r.reason;
        el.append(sm);
      }
      return el;
    })
  );
}

function renderStartupLockedStatus() {
  const card = document.getElementById('status-card');
  card.className = 'status-card error';
  document.getElementById('status-title').textContent = tr('startupErrorTitle');
  document.getElementById('status-detail').textContent = tr('startupErrorDetail');
  document.getElementById('status-error-detail').hidden = true;

  const chip = document.getElementById('status-mode-chip');
  chip.textContent = tr('startupChip');
  chip.className = 'chip error';
  chip.hidden = false;

  document.getElementById('meta-grid').replaceChildren();
  document.getElementById('startup-guide').hidden = false;
  document.getElementById('config-guide').hidden = true;
  document.getElementById('open-cf-btn').hidden = false;
  document.getElementById('goto-config-btn').hidden = true;

  const keyOk = !currentState.missingKey;
  const kvOk = !currentState.missingKv && Boolean(currentState.kvBound);
  renderCheckTiles([
    { label: 'KEY', state: keyOk ? 'ok' : 'error', reason: keyOk ? tr('configuredLabel') : tr('missingLabel') },
    { label: 'KV', state: kvOk ? 'ok' : 'error', reason: kvOk ? tr('boundLabel') : tr('unboundLabel') },
    { label: 'Config', state: 'warn', reason: tr('lockedLabel') },
    { label: 'Subs', state: 'warn', reason: tr('lockedLabel') },
  ]);

  const recheckBtn = document.getElementById('recheck');
  recheckBtn.disabled = false;
  recheckBtn.onclick = () => location.reload();
  document.getElementById('checked-at').textContent =
    tr('checked') + ' · ' + new Date().toLocaleTimeString(lang === 'zh' ? 'zh-CN' : 'en-GB');
}

function renderConfigRequiredStatus() {
  const card = document.getElementById('status-card');
  card.className = 'status-card warn';
  document.getElementById('status-title').textContent = tr('cfgMissingTitle');
  document.getElementById('status-detail').textContent = tr('cfgMissingDetail');
  document.getElementById('status-error-detail').hidden = true;

  const chip = document.getElementById('status-mode-chip');
  chip.textContent = tr('cfgMissingChip');
  chip.className = 'chip warn';
  chip.hidden = false;

  document.getElementById('meta-grid').replaceChildren();
  document.getElementById('startup-guide').hidden = true;
  document.getElementById('config-guide').hidden = false;
  document.getElementById('open-cf-btn').hidden = true;
  document.getElementById('goto-config-btn').hidden = false;

  const rawOk = !currentState.missingRawNodeUrl;
  const ipOk = !currentState.missingPreferredIpUrl;
  renderCheckTiles([
    { label: tr('tileTokenKv'), state: 'ok', reason: tr('readyLabel') },
    { label: tr('tileNodeSource'), state: rawOk ? 'ok' : 'error', reason: rawOk ? tr('configuredLabel') : tr('missingLabel') },
    { label: tr('tilePreferredIp'), state: ipOk ? 'ok' : 'error', reason: ipOk ? tr('configuredLabel') : tr('missingLabel') },
    { label: 'Subs', state: 'warn', reason: tr('lockedLabel') },
  ]);

  const recheckBtn = document.getElementById('recheck');
  recheckBtn.disabled = false;
  recheckBtn.onclick = async () => {
    await loadConfigFromServer();
    if (currentState.subsUnlocked) {
      checkStatus();
    } else {
      renderConfigRequiredStatus();
    }
  };
  document.getElementById('checked-at').textContent =
    tr('checked') + ' · ' + new Date().toLocaleTimeString(lang === 'zh' ? 'zh-CN' : 'en-GB');
}

async function loadConfigFromServer() {
  if (currentState.startupLocked) return;
  try {
    const res = await fetchWithTimeout('api/config', { cache: 'no-store' }, 15000);
    const data = await res.json();
    if (res.ok && data.ok) {
      currentState = {
        ...currentState,
        kvBound: Boolean(data.kvBound),
        kvHasConfig: Boolean(data.kvHasConfig),
        kvError: data.kvError || '',
        config: { ...(data.config || {}) },
        defaults: { ...(data.defaults || {}) },
      };
      fillConfigForm(false);
      syncReadiness(data);
    }
  } catch {}
}

async function loadQrDataUri(route) {
  const cached = qrSvgCache.get(route);
  if (cached) return cached;
  const res = await fetchWithTimeout('auto-qr.svg?target=' + encodeURIComponent(route), {}, 15000);
  if (!res.ok) throw Error('HTTP ' + res.status);
  const svg = await res.text();
  if (!svg.includes('<svg')) throw Error('Invalid SVG');
  const uri = svgToDataUri(svg);
  qrSvgCache.set(route, uri);
  return uri;
}

function prefetchAllQrCodes() {
  if (currentState.startupLocked || !currentState.subsUnlocked) return;
  for (const route of ['raw', 'auto', 'base64', 'clash', 'sing-box']) {
    if (!qrSvgCache.has(route)) {
      loadQrDataUri(route).catch(() => {});
    }
  }
}

function openQrModal(route, fileLabel) {
  if (currentState.startupLocked || !currentState.subsUnlocked) return;
  const targetUrl = absUrl(route);
  activeModalUrl = targetUrl;
  activeModalRoute = route;
  const img = document.getElementById('qr-modal-img');
  document.getElementById('qr-modal-title').textContent = fileLabel.toUpperCase() + ' QR';
  document.getElementById('qr-modal-url').textContent = targetUrl;
  const cached = qrSvgCache.get(route);
  if (cached) {
    img.src = cached;
  } else {
    img.removeAttribute('src');
    loadQrDataUri(route)
      .then((uri) => {
        if (activeModalRoute === route) img.src = uri;
      })
      .catch(() => {});
  }
  document.getElementById('qr-modal').hidden = false;
}

document.getElementById('qr-modal-close').addEventListener('click', () => {
  document.getElementById('qr-modal').hidden = true;
});
document.getElementById('qr-modal').addEventListener('click', (e) => {
  if (e.target.id === 'qr-modal') e.target.hidden = true;
});
document.getElementById('qr-modal-copy').addEventListener('click', () => {
  copyText(activeModalUrl, 'URL');
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    const modal = document.getElementById('qr-modal');
    if (modal && !modal.hidden) modal.hidden = true;
  }
});

document.getElementById('goto-config-btn').addEventListener('click', () => {
  if (!currentState.startupLocked) location.hash = 'config';
});

document.querySelectorAll('.file-copy').forEach((btn) => {
  btn.addEventListener('click', () => copyText(absUrl(btn.dataset.route), btn.dataset.file));
});
document.querySelectorAll('.file-qr').forEach((btn) => {
  btn.addEventListener('click', () => openQrModal(btn.dataset.route, btn.dataset.file));
});

document.getElementById('config-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  if (currentState.startupLocked || !currentState.kvBound) return;
  const saveBtn = document.getElementById('save-config-btn');
  saveBtn.disabled = true;
  const payload = {
    rawNodeUrl: document.getElementById('cfg-raw-url').value.trim(),
    preferredIpUrl: document.getElementById('cfg-ip-url').value.trim(),
    customHostSniUrl: document.getElementById('cfg-sni-url').value.trim(),
    subConverterBackend: document.getElementById('cfg-sub-api').value.trim(),
    subConverterConfig: document.getElementById('cfg-sub-config').value.trim(),
    subName: document.getElementById('cfg-sub-name').value.trim(),
  };
  try {
    const res = await fetchWithTimeout('api/config', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }, 15000);
    const data = await res.json();
    if (!res.ok || !data.ok) {
      const errMsg = (data && data.error) || tr('saveFailed');
      showToast(errMsg, true);
      return;
    }
    const wasUnlocked = currentState.subsUnlocked;
    currentState = {
      ...currentState,
      kvBound: Boolean(data.kvBound),
      kvHasConfig: true,
      kvError: '',
      config: { ...(data.config || {}) },
      defaults: { ...(data.defaults || currentState.defaults) },
    };
    resetSizes();
    fillConfigForm(false);
    syncReadiness(data);
    if (currentState.subsUnlocked && !wasUnlocked) {
      prefetchAllQrCodes();
      showToast(tr('savedUnlocked'));
    } else if (!currentState.subsUnlocked) {
      showToast(tr('savedStillLocked'), true);
    } else {
      showToast(tr('saved'));
    }
  } catch (err) {
    const msg = tr('saveFailed') + ': ' + (err.message || err);
    showToast(msg, true);
  } finally {
    saveBtn.disabled = !currentState.kvBound;
  }
});

document.getElementById('reset-config-btn').addEventListener('click', async () => {
  if (currentState.startupLocked || !currentState.kvBound) return;
  const resetBtn = document.getElementById('reset-config-btn');
  resetBtn.disabled = true;
  try {
    const res = await fetchWithTimeout('api/config/reset', { method: 'POST' }, 15000);
    const data = await res.json();
    if (!res.ok || !data.ok) {
      const errMsg = (data && data.error) || tr('resetFailed');
      showToast(errMsg, true);
      return;
    }
    currentState = {
      ...currentState,
      kvBound: Boolean(data.kvBound),
      kvHasConfig: false,
      kvError: '',
      config: { ...(data.config || {}) },
      defaults: { ...(data.defaults || currentState.defaults) },
    };
    resetSizes();
    fillConfigForm(false);
    syncReadiness(data);
    showToast(tr('resetDone'));
  } catch (err) {
    const msg = tr('resetFailed') + ': ' + (err.message || err);
    showToast(msg, true);
  } finally {
    resetBtn.disabled = !currentState.kvBound;
  }
});

document.getElementById('theme-toggle').addEventListener('click', () => {
  const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = next;
  try { localStorage.setItem('agh-theme', next); } catch {}
});

document.getElementById('lang-toggle').addEventListener('click', () => {
  lang = lang === 'zh' ? 'en' : 'zh';
  try { localStorage.setItem('agh-lang', lang); } catch {}
  applyLanguage();
});

function renderStatusSnapshot({ meta, metaError, probeResults, checkedAt }) {
  const metaGrid = document.getElementById('meta-grid');
  metaGrid.replaceChildren();

  if (meta && !metaError) {
    const protoOrder = [
      ['vless+ws', 'VLESS'],
      ['vmess+ws', 'VMess'],
      ['trojan+ws', 'Trojan'],
      ['vless+xhttp', 'XHTTP'],
      ['ss+ws', 'SS'],
    ];
    const formatProtoCounts = (countsObj) =>
      protoOrder
        .filter(([k]) => ((countsObj && countsObj[k]) || 0) > 0)
        .map(([k, label]) => label + ' ' + countsObj[k])
        .join(' · ') || '-';
    const protoStr = formatProtoCounts(meta.protocolCounts);
    const outProtoStr = formatProtoCounts(meta.outputProtocolCounts);
    let backendVal = '-';
    if (meta.backendCheck) {
      const bc = meta.backendCheck;
      const host = (bc.backend || '').replace(/^https?:\\/\\//, '') || '-';
      const activeCheck = Array.isArray(bc.checks)
        ? bc.checks.find((c) => c.backend === bc.backend)
        : null;
      backendVal = bc.ok
        ? host + (activeCheck ? ' · ' + activeCheck.latencyMs + 'ms' : '') + (bc.usedFallback ? tr('fallbackTag') : '')
        : host + ' · ' + tr('unavailableLabel');
    } else {
      backendVal = meta.subConverterBackend
        ? meta.subConverterBackend.replace(/^https?:\\/\\//, '')
        : tr('autoSelectedTag');
    }
    const outVal =
      outProtoStr !== '-'
        ? outProtoStr + ' · ' + tr('totalLabel').replace('{n}', String(meta.outputNodeCount))
        : meta.outputNodeCount;
    const tiles = [
      [tr('metaRaw'), meta.rawNodeCount + (meta.skippedRawLines > 0 ? ' (' + tr('rawSkippedWarn').replace('{n}', String(meta.skippedRawLines)) + ')' : ''), false],
      [tr('metaProto'), protoStr, true],
      [tr('metaHost'), meta.customDomainCount, false],
      [tr('metaIp'), meta.preferredIpCount, false],
      [tr('metaOut'), outVal, outProtoStr !== '-'],
      [tr('metaBackend'), backendVal, true],
    ];
    for (const [label, val, compact] of tiles) {
      const div = document.createElement('div');
      div.className = 'meta-tile';
      const s = document.createElement('span');
      s.textContent = label;
      const st = document.createElement('strong');
      if (compact) st.className = 'compact';
      st.textContent = String(val);
      div.append(s, st);
      metaGrid.append(div);
    }
  }

  let converterTile;
  if (meta && meta.backendCheck) {
    const bc = meta.backendCheck;
    converterTile = {
      label: 'Converter',
      state: bc.ok ? (bc.usedFallback ? 'warn' : 'ok') : 'error',
      ok: bc.ok,
      reason: bc.ok ? (bc.usedFallback ? tr('fallbackLabel') : '') : tr('unavailableLabel'),
    };
  } else {
    converterTile = {
      label: 'Converter',
      state: metaError ? 'error' : 'info',
      ok: !metaError,
      reason: metaError || '',
    };
  }

  // Always 8 tiles (2 full rows of 4): raw, base64, clash, sing-box | auto, Converter, Config, QR
  const orderedChecks = [
    probeResults[0],
    probeResults[1],
    probeResults[2],
    probeResults[3],
    probeResults[4],
    converterTile,
    probeResults[5],
    probeResults[6],
  ];

  const allOk = !metaError && probeResults.every((r) => r.ok);
  const card = document.getElementById('status-card');
  card.className = 'status-card ' + (allOk ? 'ok' : 'error');
  const chip = document.getElementById('status-mode-chip');
  chip.textContent = allOk ? tr('readyChip') : tr('failedChip');
  chip.className = 'chip ' + (allOk ? 'ok' : 'error');
  chip.hidden = false;
  document.getElementById('status-title').textContent = allOk ? tr('ready') : tr('failed');
  document.getElementById('status-detail').textContent = tr('limited');
  const errEl = document.getElementById('status-error-detail');
  if (metaError) {
    errEl.textContent = metaError;
    errEl.hidden = false;
  } else {
    errEl.hidden = true;
    errEl.textContent = '';
  }

  renderCheckTiles(orderedChecks);
  document.getElementById('checked-at').textContent =
    tr('checked') + ' · ' + checkedAt.toLocaleTimeString(lang === 'zh' ? 'zh-CN' : 'en-GB');
}

function formatProbeError(status, body) {
  let raw = String(body || '').trim();
  try {
    const parsed = JSON.parse(raw);
    if (parsed && parsed.error) raw = String(parsed.error).trim();
  } catch {}
  const rules = [
    [/worker exceeded resource|exceeded cpu time|\\b1102\\b/i, 'errWorkerLimit'],
    [/worker threw exception|\\b1101\\b/i, 'errWorkerException'],
    [/routing rule is missing its value/i, 'errRuleMissingVal'],
    [/proxy-group type has no equivalent|no equivalent selector or urltest/i, 'errGroupIncompat'],
    [/error.*parsing.*regexp|opening parenthesis without closing/i, 'errRegexBroken'],
  ];
  const isHtml =
    /^<!doctype\\s+html/i.test(raw) ||
    /^<html[\\s>]/i.test(raw) ||
    (/<html[\\s>]/i.test(raw.slice(0, 400)) && /<(?:head|title|body)[\\s>]/i.test(raw));
  if (isHtml) {
    const titleMatch = raw.match(/<title[^>]*>([\\s\\S]*?)<\\/title>/i);
    const title = titleMatch
      ? titleMatch[1]
          .replace(/<[^>]+>/g, '')
          .replace(/&lt;/gi, '<')
          .replace(/&gt;/gi, '>')
          .replace(/&quot;/gi, '"')
          .replace(/&#39;/g, "'")
          .replace(/&amp;/gi, '&')
          .replace(/\\s+/g, ' ')
          .trim()
          .slice(0, 80)
      : '';
    const hit = title ? rules.find(([re]) => re.test(title)) : null;
    if (hit) return 'HTTP ' + status + ' · ' + tr(hit[1]) + ' (' + title + ')';
    if (title) return 'HTTP ' + status + ' · ' + title;
    if (status === 502) return 'HTTP 502 · ' + tr('errBadGateway') + ' (' + tr('errHtmlPage') + ')';
    if (status === 503) return 'HTTP 503 · ' + tr('errUnavailable');
    if (status === 504) return 'HTTP 504 · ' + tr('errGatewayTimeout');
    if (status >= 520 && status <= 527) return 'HTTP ' + status + ' · ' + tr('errCfOrigin');
    return 'HTTP ' + status + ' · ' + tr('errHtmlPage');
  }
  const compact = raw.replace(/\\s+/g, ' ').slice(0, 120);
  const hit = rules.find(([re]) => re.test(compact));
  if (hit) return 'HTTP ' + status + ' · ' + tr(hit[1]) + ' (' + compact + ')';
  return 'HTTP ' + status + (compact ? ' · ' + compact : '');
}

async function checkStatus() {
  if (currentState.startupLocked) {
    renderStartupLockedStatus();
    return;
  }
  if (!currentState.subsUnlocked) {
    renderConfigRequiredStatus();
    return;
  }
  if (checkRunning) return;
  checkRunning = true;
  const epoch = sizeEpoch;
  const recheckBtn = document.getElementById('recheck');
  recheckBtn.disabled = true;
  recheckBtn.onclick = checkStatus;

  const chip = document.getElementById('status-mode-chip');
  chip.textContent = tr('checkingChip');
  chip.className = 'chip info';
  chip.hidden = false;
  document.getElementById('startup-guide').hidden = true;
  document.getElementById('config-guide').hidden = true;
  document.getElementById('open-cf-btn').hidden = true;
  document.getElementById('goto-config-btn').hidden = true;

  const card = document.getElementById('status-card');
  card.className = 'status-card';
  document.getElementById('status-title').textContent = tr('checking');
  document.getElementById('status-detail').textContent = tr('limited');
  const errEl = document.getElementById('status-error-detail');
  errEl.hidden = true;
  errEl.textContent = '';

  document.getElementById('meta-grid').replaceChildren();
  document.getElementById('checks').replaceChildren();

  let meta = null;
  let metaError = '';
  try {
    try {
      const metaRes = await fetchWithTimeout('api/meta', { cache: 'no-store' }, 15000);
      meta = await metaRes.json();
      if (!metaRes.ok || !meta.ok) {
        metaError = (meta && meta.error) || ('HTTP ' + metaRes.status);
      } else {
        currentState.kvBound = Boolean(meta.kvBound);
        currentState.kvHasConfig = Boolean(meta.kvHasConfig);
        updateKvStateUI();
        syncReadiness(meta);
      }
    } catch (err) {
      metaError =
        err?.name === 'TimeoutError' || err?.name === 'AbortError'
          ? 'Timeout'
          : err?.message || 'Network error';
    }

    const probes = [
      ['raw', 'raw'],
      ['base64', 'base64'],
      ['clash', 'clash'],
      ['sing-box', 'sing-box'],
      ['auto', 'auto'],
      ['Config', 'api/config'],
      ['QR', 'auto-qr.svg'],
    ];

    const probeResults = await Promise.all(
      probes.map(async ([label, path]) => {
        try {
          const res = await fetchWithTimeout(path, { cache: 'no-store' }, 15000);
          if (path === 'api/config') {
            if (!res.ok) throw Error('HTTP ' + res.status);
            const data = await res.json();
            if (!data || !data.ok) throw Error((data && data.error) || 'Invalid config');
            if (!data.kvBound) throw Error('KV unbound');
            if (!data.subsUnlocked) throw Error('Incomplete');
            return { label, state: 'ok', ok: true };
          }
          const body = await res.text();
          if (!res.ok) {
            throw Error(formatProbeError(res.status, body));
          }
          if (!body.trim()) throw Error('Empty response');
          if (path === 'raw') {
            if (!body.trim().split(/\\r?\\n/).every((l) => /^(vless|vmess|trojan|ss):\\/\\//.test(l))) {
              throw Error('Invalid raw node URI');
            }
            if (epoch === sizeEpoch) setSizeCell('raw', measureBytes(body));
          }
          if (path === 'base64') {
            if (!/^(vless|vmess|trojan|ss):\\/\\//.test(atob(body.trim()))) {
              throw Error('Invalid Base64');
            }
            if (epoch === sizeEpoch) setSizeCell('base64', measureBytes(body));
          }
          if (path === 'sing-box') {
            const data = JSON.parse(body);
            if (!Array.isArray(data.outbounds)) throw Error('Invalid outbounds');
            if (epoch === sizeEpoch) setSizeCell('sing-box', measureBytes(body));
          }
          if (path === 'clash') {
            if (!/^proxies:/m.test(body)) throw Error('Invalid Clash YAML');
            if (epoch === sizeEpoch) setSizeCell('clash', measureBytes(body));
          }
          if (path === 'auto-qr.svg' && !body.includes('<svg')) {
            throw Error('Invalid SVG');
          }
          return { label, state: 'ok', ok: true };
        } catch (err) {
          return {
            label,
            state: 'error',
            ok: false,
            reason:
              err?.name === 'TimeoutError' || err?.name === 'AbortError'
                ? 'Timeout'
                : err?.message || 'Network error',
          };
        }
      })
    );
    if (epoch !== sizeEpoch) {
      return;
    }
    if (probeResults.slice(0, 4).every((r) => r.ok)) {
      sizesLoaded = true;
    }

    lastStatusSnapshot = { meta, metaError, probeResults, checkedAt: new Date() };
    renderStatusSnapshot(lastStatusSnapshot);
  } finally {
    if (epoch === sizeEpoch) {
      checkRunning = false;
      recheckBtn.disabled = false;
    }
  }
}

document.getElementById('recheck').onclick = checkStatus;

function setActiveView(name) {
  document.querySelectorAll('.view').forEach((v) => (v.hidden = v.id !== name));
  document.querySelectorAll('[data-view]').forEach((nav) => {
    const active = nav.dataset.view === name;
    nav.classList.toggle('active', active);
    if (active) nav.setAttribute('aria-current', 'page');
    else nav.removeAttribute('aria-current');
  });
  if (name === 'status') checkStatus();
  if (name === 'config') loadConfigFromServer();
  if (name === 'subscriptions') loadSubscriptionSizes();
}

function navigate() {
  if (currentState.startupLocked) {
    setActiveView('status');
    return;
  }
  const fallback = getDefaultView();
  const hash = location.hash.slice(1);
  let target = fallback;
  if (hash === 'status' || hash === 'config') {
    target = hash;
  } else if (hash === 'subscriptions') {
    if (currentState.subsUnlocked) {
      target = 'subscriptions';
    } else {
      target = 'status';
      try {
        history.replaceState(null, '', location.pathname + location.search);
      } catch {}
    }
  }
  setActiveView(target);
}

// On full page refresh, return to the default page (Status if locked, Subs if unlocked).
try {
  const navEntries = performance.getEntriesByType && performance.getEntriesByType('navigation');
  if (navEntries && navEntries[0] && navEntries[0].type === 'reload' && location.hash) {
    history.replaceState(null, '', location.pathname + location.search);
  }
} catch {}

document.querySelectorAll('[data-view]').forEach((nav) => {
  nav.addEventListener('click', (e) => {
    e.preventDefault();
    const target = nav.dataset.view;
    if (currentState.startupLocked && target !== 'status') return;
    if (!currentState.subsUnlocked && target === 'subscriptions') return;
    location.hash = target;
  });
});
document.getElementById('brand-link').addEventListener('click', (e) => {
  e.preventDefault();
  if (currentState.startupLocked) return;
  const targetUrl = location.pathname + location.search;
  if (location.hash) {
    try {
      history.replaceState(null, '', targetUrl);
    } catch {}
  }
  location.reload();
});
window.addEventListener('hashchange', navigate);
applyLanguage(false);
navigate();
</script>
</body></html>`;
}

// ==================== src/index.js ====================
/**
 * Argo-Hub (AGH) Preferred Node Subscription Generator
 * Cloudflare Workers / Pages entry point.
 */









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
async function generatePreferredNodes(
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
function createWorkerHandler({ fetchImpl = fetch } = {}) {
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
