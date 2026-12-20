/**
 * Default constants, KV-backed configuration loader/saver (EdgeTunnel style),
 * and strict validation utilities for Argo-Hub (AGH).
 */

export const DEFAULT_SUB_CONVERTER_BACKENDS = Object.freeze([
  'https://api.v1.mk',
  'https://url.v1.mk',
]);

export const DEFAULTS = Object.freeze({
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

export const CONFIG_FIELDS = Object.freeze([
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
export function normalizeBackendUrl(raw) {
  const value = cleanString(raw);
  if (!value) return '';
  return value.replace(/\/+$/, '');
}

/**
 * Check whether a Cloudflare KV namespace binding (`env.KV`) is available.
 */
export function hasKvBinding(env = {}) {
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
export function validateHttpUrl(value, label) {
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
export function isValidHttpUrl(value) {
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
export function getReadinessState(config = {}) {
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
export function validateRawNodeUrl(value) {
  return validateHttpUrl(value, 'RAW_NODE_URL').toString();
}

/**
 * Build default configuration object from Worker `env` + built-in defaults.
 * @param {Record<string, any>} [env]
 * @returns {ConfigDefaults}
 */
export function getEnvDefaults(env = {}) {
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
export function resolveConfig(env = {}, storedConfig = null) {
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
export async function loadConfig(env = {}) {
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
export function validateConfigPayload(payload) {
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
    sanitized.subConverterConfig = DEFAULTS.SUB_CONVERTER_CONFIG;
  }
  if (!sanitized.subName) {
    sanitized.subName = DEFAULTS.SUB_NAME;
  }

  return sanitized;
}

/**
 * Persist validated configuration JSON to Cloudflare KV (`config.json`).
 */
export async function saveConfigToKV(env, payload) {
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
export async function resetConfigInKV(env) {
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
export function validateResolvedConfig(config) {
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
export function timingSafeEqualStr(a, b) {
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
