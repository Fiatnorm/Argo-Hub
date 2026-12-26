/**
 * Remote text fetching & parsing for preferred IPs/domains and custom SNI/Host domains.
 */

import { DEFAULTS } from './config.js';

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
export function isValidIPv6(host) {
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
export function isBareIPv6(host) {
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
export function expandWildcardHost(host, rng = Math.random) {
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
export function parsePreferredEntry(rawLine, rng = Math.random) {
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
export function parsePreferredIPList(text, { rng = Math.random } = {}) {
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
export function parseDomainList(text) {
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
export function decodeResponseText(buffer, contentType = '') {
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
export function clearRemoteTextCache(fetchImpl = null) {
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
export async function readResponseBufferWithLimit(response, maxBytes) {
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
export async function fetchRemoteText(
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
