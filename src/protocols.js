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

import { isBareIPv6 } from './ip-parser.js';

const PROTOCOLS_TEXT_ENCODER = new TextEncoder();
const PROTOCOLS_TEXT_DECODER = new TextDecoder('utf-8');

/**
 * UTF-8 safe Base64 decode (handles standard, URL-safe `-`/`_`, whitespace, and missing `=`).
 */
export function base64DecodeUtf8(input) {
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
export function base64EncodeUtf8(input) {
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
export function parseNodeUri(rawLine) {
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
export function parseRawNodeList(text) {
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
export function buildRedactionContext(nodes = [], customDomains = []) {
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
export function redactNode(node, ctx) {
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
export function restoreRedactedString(text, ctx) {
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
export function restoreRedactedJsonValue(value, ctx) {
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
export function buildNodeUri(node, target, remark, customDomain = null) {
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
