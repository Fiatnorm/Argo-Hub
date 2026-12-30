import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
  DEFAULT_SUB_CONVERTER_BACKENDS,
  DEFAULTS,
  resolveConfig,
  validateConfigPayload,
  validateRawNodeUrl,
} from '../src/config.js';
import {
  clearRemoteTextCache,
  decodeResponseText,
  fetchRemoteText,
  parsePreferredIPList,
  parseDomainList,
} from '../src/ip-parser.js';
import {
  allocatePreferredIPs,
  buildBalancedDomainPool,
} from '../src/allocator.js';
import {
  base64DecodeUtf8,
  base64EncodeUtf8,
  buildNodeUri,
  buildRedactionContext,
  parseNodeUri,
  parseRawNodeList,
  redactNode,
  restoreRedactedJsonValue,
  restoreRedactedString,
} from '../src/protocols.js';
import {
  buildSubscriptionHeaders,
  buildSubconverterUrl,
  checkSubconverterBackend,
  detectAdaptiveFormat,
  formatUpstreamErrorSnippet,
  isSubconverterClientRequest,
  patchClashConfig,
  patchSingboxConfig,
  resolveAvailableSubconverterBackend,
} from '../src/subconverter.js';
import { generateQRMatrix, generateQRSvg } from '../src/qrcode.js';
import { createWorkerHandler } from '../src/index.js';

// Deterministic PRNG (mulberry32) for reproducible tests
function createRng(seed = 42) {
  let s = seed >>> 0;
  return () => {
    s += 0x6d2b79f5;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// In-memory mock Cloudflare KV namespace
function createMockKV(initial = {}) {
  const store = new Map(Object.entries(initial));
  return {
    async get(key) {
      return store.has(key) ? store.get(key) : null;
    },
    async put(key, value) {
      store.set(key, String(value));
    },
    async delete(key) {
      store.delete(key);
    },
    _dump() {
      return Object.fromEntries(store.entries());
    },
  };
}

// Protocol samples matching AGS / AGX raw node formats
const SAMPLE_VLESS_WS =
  'vless://11111111-2222-4333-8444-555555555555@www.wto.org:443?encryption=none&security=tls&sni=agx-test.example.org&fp=chrome&insecure=0&allowInsecure=0&type=ws&host=agx-test.example.org&path=%2Fagx-vl%3Fed%3D2560&packetEncoding=xudp#AGX-Vl';

const SAMPLE_VLESS_XHTTP =
  'vless://11111111-2222-4333-8444-555555555555@www.wto.org:443?encryption=none&security=tls&sni=agx-test.example.org&fp=chrome&alpn=h2%2Chttp%2F1.1&type=xhttp&host=agx-test.example.org&path=%2Fagx-xh&mode=packet-up&extra=%7B%22xPaddingBytes%22%3A%22100-1000%22%7D#AGX-Xh';

const SAMPLE_TROJAN_WS =
  'trojan://11111111-2222-4333-8444-555555555555@www.wto.org:443?security=tls&sni=agx-test.example.org&fp=chrome&insecure=0&allowInsecure=0&type=ws&host=agx-test.example.org&path=%2Fagx-tr%3Fed%3D2560#AGX-Tr';

const SAMPLE_VMESS_OBJ = {
  v: '2',
  ps: 'AGS-Vm-日本',
  add: 'www.wto.org',
  port: '443',
  id: '11111111-2222-4333-8444-555555555555',
  aid: '0',
  scy: 'aes-128-gcm',
  net: 'ws',
  type: 'none',
  host: 'agx-test.example.org',
  path: '/agx-vm?ed=2560',
  tls: 'tls',
  sni: 'agx-test.example.org',
  fp: 'chrome',
  alpn: '',
  packetEncoding: 'xudp',
};
const SAMPLE_VMESS_WS = `vmess://${base64EncodeUtf8(JSON.stringify(SAMPLE_VMESS_OBJ))}`;

const SAMPLE_SS_WS =
  'ss://Y2hhY2hhMjAtaWV0Zi1wb2x5MTMwNToxMTExMTExMS0yMjIyLTQzMzMtODQ0NC01NTU1NTU1NTU1NTU=@www.wto.org:443?plugin=v2ray-plugin%3Bmux%3D0%3Bmode%3Dwebsocket%3Bhost%3Dagx-test.example.org%3Bpath%3D%2Fagx-sh%3Btls%3Dtrue%3Bservername%3Dagx-test.example.org%3Bskip-cert-verify%3Dfalse#AGX-Sh';

describe('RAW_NODE_URL validation (no /raw suffix check)', () => {
  it('accepts any single valid http(s) URL regardless of pathname', () => {
    assert.equal(
      validateRawNodeUrl('https://node.example.com/uuid-123/raw'),
      'https://node.example.com/uuid-123/raw'
    );
    assert.equal(
      validateRawNodeUrl('https://node.example.com/my-nodes.txt'),
      'https://node.example.com/my-nodes.txt'
    );
    assert.equal(
      validateRawNodeUrl('https://node.example.com/custom/endpoint?k=v'),
      'https://node.example.com/custom/endpoint?k=v'
    );
  });

  it('rejects empty, non-http(s), and multi-URL inputs', () => {
    for (const bad of [
      '',
      'ftp://node.example.com/nodes',
      'https://node.example.com/a\nhttps://other.com/b',
      'https://node.example.com/a,https://other.com/b',
      'not-a-url',
    ]) {
      assert.throws(() => validateRawNodeUrl(bad), `Should reject: ${bad}`);
    }
  });

  it('detects non-raw content formats (html, clash-yaml, json, base64)', () => {
    assert.equal(parseRawNodeList('<!doctype html><html></html>').detectedFormat, 'html');
    assert.equal(parseRawNodeList('proxies:\n  - name: test\n').detectedFormat, 'clash-yaml');
    assert.equal(parseRawNodeList('{"outbounds":[]}').detectedFormat, 'json');
    assert.equal(
      parseRawNodeList(base64EncodeUtf8(SAMPLE_VLESS_WS)).detectedFormat,
      'base64'
    );
    assert.equal(parseRawNodeList(SAMPLE_VLESS_WS).detectedFormat, 'raw');
  });
});

describe('Preferred IP & Domain parsing (no non-TLS port filtering)', () => {
  it('keeps custom/high ports and former non-TLS ports while rejecting invalid ports', () => {
    const input = `
      # header comment
      // slash comment

      104.16.1.1#Default-443
      104.16.1.2:2053#JP
      104.16.1.3:80#Keep-80
      104.16.1.4:8080#Keep-8080
      104.16.1.5:12345#High-Port
      104.16.1.6:54321#Very-High-Port
      104.16.1.7:65535#Max-Port
      104.16.1.8:0#Invalid-Zero
      104.16.1.9:65536#Invalid-Too-High
      cf.example.com#Domain-Default-443
      cf.example.com:30001#Domain-High-Port
      2606:4700::1#Bare-IPv6
      [2606:4700::2]:28443#Bracketed-IPv6-High
      104.16.1.1:443#Duplicate-Default-443
    `;
    const { entries, stats } = parsePreferredIPList(input);
    assert.equal(entries.length, 11);
    assert.equal(stats.duplicateSkipped, 1);
    assert.equal(stats.invalidSkipped, 2);
    assert.equal(Object.prototype.hasOwnProperty.call(stats, 'nonTlsFiltered'), false);

    assert.ok(entries.some((e) => e.host === '104.16.1.3' && e.port === 80));
    assert.ok(entries.some((e) => e.host === '104.16.1.5' && e.port === 12345));
    assert.ok(entries.some((e) => e.host === '104.16.1.7' && e.port === 65535));
    const ipv6High = entries.find((e) => e.host === '2606:4700::2');
    assert.ok(ipv6High);
    assert.equal(ipv6High.uriHost, '[2606:4700::2]');
    assert.equal(ipv6High.port, 28443);
  });

  it('parses custom SNI/Host domain list cleanly', () => {
    const { domains } = parseDomainList(`
      # domains
      a.example.com#primary
      https://B.example.com/path
      https://d.example.com?foo=bar
      c.example.com
      a.example.com
      invalid domain with spaces
    `);
    assert.deepEqual(domains, ['a.example.com', 'b.example.com', 'd.example.com', 'c.example.com']);
  });

  it('expands wildcard * domains randomly to valid hostnames', () => {
    const { entries, stats } = parsePreferredIPList(
      `
      *.cf.example.com:2053#Wild1
      cdn-*.example.com#Wild2
      `,
      { rng: createRng(11) }
    );
    assert.equal(entries.length, 2);
    assert.equal(stats.invalidSkipped, 0);
    assert.match(entries[0].host, /^[a-z0-9]{3,15}\.cf\.example\.com$/);
    assert.equal(entries[0].port, 2053);
    assert.match(entries[1].host, /^cdn-[a-z0-9]{3,15}\.example\.com$/);
    assert.equal(entries[1].port, 443);
  });

  it('parses Chinese and English CloudflareST CSV lists without filtering non-TLS ports', () => {
    const zhCsv = [
      'IP地址,端口,TLS,数据中心,国家',
      '"104.16.2.1",443,true,SJC,US',
      '104.16.2.2,80,false,HKG,HK',
      '2606:4700::99,24433,true,NRT,JP',
      '104.16.2.1,443,true,SJC,US',
    ].join('\n');
    const zhRes = parsePreferredIPList(zhCsv);
    assert.equal(zhRes.entries.length, 3);
    assert.equal(zhRes.stats.duplicateSkipped, 1);
    assert.ok(zhRes.entries.some((e) => e.host === '104.16.2.2' && e.port === 80));
    const v6 = zhRes.entries.find((e) => e.host === '2606:4700::99');
    assert.ok(v6);
    assert.equal(v6.uriHost, '[2606:4700::99]');
    assert.equal(v6.port, 24433);

    const enCsv = [
      'IP Address,Delay,Download Speed',
      '172.67.1.10,45,30.5',
      '172.67.1.11,60,22.1',
    ].join('\n');
    const enRes = parsePreferredIPList(enCsv);
    assert.equal(enRes.entries.length, 2);
    assert.equal(enRes.entries[0].host, '172.67.1.10');
    assert.equal(enRes.entries[0].port, 443);
  });

  it('auto-detects UTF-8 and GBK response bytes', () => {
    const utf8Text = '104.16.1.1:443#香港优选';
    const utf8Buf = new TextEncoder().encode(utf8Text).buffer;
    assert.equal(decodeResponseText(utf8Buf, 'text/plain; charset=utf-8'), utf8Text);

    // GBK bytes for "#电信" -> 0x23, 0xB5, 0xE7, 0xD0, 0xC5
    const gbkBytes = new Uint8Array([
      ...new TextEncoder().encode('104.16.1.2:443'),
      0x23, 0xb5, 0xe7, 0xd0, 0xc5,
    ]);
    const gbkDecoded = decodeResponseText(gbkBytes.buffer, 'text/plain; charset=gbk');
    assert.equal(gbkDecoded, '104.16.1.2:443#电信');
  });

  it('rejects malformed IPv6 literals and oversized remote responses', async () => {
    const { entries, stats } = parsePreferredIPList(':::\n1:2:3:4:5:6:7:8:9\n1::2::3\n[2606:4700::1]:443\n');
    assert.equal(entries.length, 1);
    assert.equal(stats.invalidSkipped, 3);
    assert.equal(entries[0].host, '2606:4700::1');

    const bigFetch = async () =>
      new Response('ok', {
        status: 200,
        headers: { 'content-length': String(6 * 1024 * 1024) },
      });
    await assert.rejects(
      () => fetchRemoteText('https://origin.example.com/huge', 'RAW_NODE_URL', bigFetch),
      /上限 5MB/
    );

    // Streaming response exceeding 5MB without Content-Length header must abort & cancel cleanly
    let cancelled = false;
    let emitted = 0;
    const streamBigFetch = async () => {
      const stream = new ReadableStream({
        pull(controller) {
          emitted += 1;
          controller.enqueue(new Uint8Array(3 * 1024 * 1024));
          if (emitted >= 5) controller.close();
        },
        cancel() {
          cancelled = true;
        },
      });
      return new Response(stream, { status: 200 });
    };
    await assert.rejects(
      () => fetchRemoteText('https://origin.example.com/stream-huge', 'RAW_NODE_URL', streamBigFetch),
      /上限 5MB/
    );
    assert.equal(cancelled, true);
  });

  it('coalesces in-flight fetches, caches briefly, skips caching errors, and clears on invalidation', async () => {
    let calls = 0;
    let shouldFail = false;
    const mockCacheFetch = async (url) => {
      calls += 1;
      await new Promise((r) => setTimeout(r, 15));
      if (shouldFail) return new Response('boom', { status: 502 });
      return new Response(`body-${calls}-${url}`, { status: 200 });
    };

    // Concurrent calls coalesce into 1 upstream request
    const [a, b] = await Promise.all([
      fetchRemoteText('https://origin.example.com/list', 'LIST', mockCacheFetch, 5000, { cacheTtlMs: 20000 }),
      fetchRemoteText('https://origin.example.com/list', 'LIST', mockCacheFetch, 5000, { cacheTtlMs: 20000 }),
    ]);
    assert.equal(calls, 1);
    assert.equal(a, b);

    // Subsequent call hits TTL cache
    const c = await fetchRemoteText('https://origin.example.com/list', 'LIST', mockCacheFetch, 5000, { cacheTtlMs: 20000 });
    assert.equal(calls, 1);
    assert.equal(c, a);

    // Cache invalidation forces refetch
    clearRemoteTextCache(mockCacheFetch);
    const d = await fetchRemoteText('https://origin.example.com/list', 'LIST', mockCacheFetch, 5000, { cacheTtlMs: 20000 });
    assert.equal(calls, 2);
    assert.notEqual(d, a);

    // Errors are never cached
    shouldFail = true;
    await assert.rejects(
      () => fetchRemoteText('https://origin.example.com/err', 'ERR', mockCacheFetch, 5000, { cacheTtlMs: 20000 }),
      /502/
    );
    shouldFail = false;
    const recovered = await fetchRemoteText('https://origin.example.com/err', 'ERR', mockCacheFetch, 5000, { cacheTtlMs: 20000 });
    assert.equal(calls, 4);
    assert.ok(recovered.includes('body-4-'));

    // Short TTL expires cleanly
    const e1 = await fetchRemoteText('https://origin.example.com/ttl', 'TTL', mockCacheFetch, 5000, { cacheTtlMs: 20 });
    await new Promise((r) => setTimeout(r, 35));
    const e2 = await fetchRemoteText('https://origin.example.com/ttl', 'TTL', mockCacheFetch, 5000, { cacheTtlMs: 20 });
    assert.notEqual(e1, e2);
    assert.equal(calls, 6);
  });
});

describe('Allocation, naming, sorting & balanced SNI pool', () => {
  const makeNodes = (names) => names.map((remark) => ({ remark }));
  const makeIps = (count) =>
    Array.from({ length: count }, (_, i) => ({
      host: `104.16.0.${i + 1}`,
      uriHost: `104.16.0.${i + 1}`,
      port: 443,
    }));

  it('M >= N: floor(M/N) base, random distinct remainder, sorted by original node & -01..-NN', () => {
    const nodes = makeNodes(['AGS-Vl', 'AGS-Vm', 'AGS-Tr']);
    const ips = makeIps(8);
    const plan = allocatePreferredIPs(nodes, ips, createRng(123));

    assert.equal(plan.length, 8);
    assert.ok(plan.every((p) => p.usedPreferred));

    const counts = new Map();
    for (const item of plan) {
      const name = item.node.remark;
      counts.set(name, (counts.get(name) || 0) + 1);
      const expectedSeq = String(counts.get(name)).padStart(2, '0');
      assert.equal(item.remark, `${name}-${expectedSeq}`);
    }

    assert.deepEqual([...counts.values()].sort((a, b) => a - b), [2, 3, 3]);
    const rank = { 'AGS-Vl': 0, 'AGS-Vm': 1, 'AGS-Tr': 2 };
    let lastIdx = -1;
    for (const p of plan) {
      assert.ok(rank[p.node.remark] >= lastIdx);
      lastIdx = rank[p.node.remark];
    }

    // All preferred IPs used exactly once, strictly in preferred list order (edgetunnel style)
    const inputHosts = ips.map((ip) => ip.host);
    const assignedHosts = plan.map((p) => p.target.host);
    assert.deepEqual(assignedHosts, inputHosts);
    // Input array must not be mutated
    assert.deepEqual(ips.map((ip) => ip.host), inputHosts);
  });

  it('M < N: random M distinct nodes get preferred IPs in list order + -01, remaining N-M keep original address & name', () => {
    const nodes = makeNodes(['N1', 'N2', 'N3', 'N4', 'N5']);
    const ips = makeIps(4);
    const plan = allocatePreferredIPs(nodes, ips, createRng(99));

    assert.equal(plan.length, 5);
    const used = plan.filter((p) => p.usedPreferred);
    assert.equal(used.length, 4);
    assert.equal(plan.filter((p) => !p.usedPreferred).length, 1);
    assert.deepEqual(
      used.map((p) => p.target.host),
      ips.map((ip) => ip.host)
    );
  });

  it('balanced domain pool guarantees |count(a) - count(b)| <= 1', () => {
    const domains = ['d1.example.com', 'd2.example.com', 'd3.example.com'];
    const pool = buildBalancedDomainPool(domains, 11, createRng(7));
    assert.equal(pool.length, 11);
    const freq = new Map();
    for (const d of pool) freq.set(d, (freq.get(d) || 0) + 1);
    const values = [...freq.values()];
    assert.ok(Math.max(...values) - Math.min(...values) <= 1);
  });
});

describe('All 5 protocol parsers & mutators', () => {
  const targetV4 = { host: '104.16.10.20', uriHost: '104.16.10.20', port: 24433 };
  const targetV6 = { host: '2606:4700::6810', uriHost: '[2606:4700::6810]', port: 8443 };
  const customDomain = 'cdn.mycustom.org';

  it('vless+ws: replaces address/port (including high port), sni, host, remark', () => {
    const node = parseNodeUri(SAMPLE_VLESS_WS);
    assert.equal(node.protocol, 'vless+ws');
    const out = buildNodeUri(node, targetV4, 'AGX-Vl-01', customDomain);
    assert.ok(out.startsWith('vless://11111111-2222-4333-8444-555555555555@104.16.10.20:24433?'));
    assert.ok(out.includes('sni=cdn.mycustom.org'));
    assert.ok(out.includes('host=cdn.mycustom.org'));
    assert.ok(out.includes('path=%2Fagx-vl%3Fed%3D2560'));
    assert.ok(out.endsWith('#AGX-Vl-01'));
  });

  it('vless+xhttp: preserves type=xhttp, mode, alpn, extra', () => {
    const node = parseNodeUri(SAMPLE_VLESS_XHTTP);
    assert.equal(node.protocol, 'vless+xhttp');
    const out = buildNodeUri(node, targetV6, 'AGX-Xh-01', customDomain);
    assert.ok(out.includes('@[2606:4700::6810]:8443?'));
    assert.ok(out.includes('type=xhttp'));
    assert.ok(out.includes('mode=packet-up'));
    assert.ok(out.includes('extra=%7B%22xPaddingBytes%22%3A%22100-1000%22%7D'));
    assert.ok(out.endsWith('#AGX-Xh-01'));
  });

  it('trojan+ws: replaces address/port, sni, host, remark', () => {
    const node = parseNodeUri(SAMPLE_TROJAN_WS);
    assert.equal(node.protocol, 'trojan+ws');
    const out = buildNodeUri(node, targetV4, 'AGX-Tr-02', customDomain);
    assert.ok(out.startsWith('trojan://11111111-2222-4333-8444-555555555555@104.16.10.20:24433?'));
    assert.ok(out.endsWith('#AGX-Tr-02'));
  });

  it('vmess+ws: unbracketed IPv6 add, UTF-8 remark, sni & host updated', () => {
    const node = parseNodeUri(SAMPLE_VMESS_WS);
    assert.equal(node.protocol, 'vmess+ws');
    const out = buildNodeUri(node, targetV6, 'AGS-Vm-日本-01', customDomain);
    const decoded = JSON.parse(base64DecodeUtf8(out.slice('vmess://'.length)));
    assert.equal(decoded.add, '2606:4700::6810');
    assert.equal(decoded.port, '8443');
    assert.equal(decoded.sni, customDomain);
    assert.equal(decoded.host, customDomain);
    assert.equal(decoded.ps, 'AGS-Vm-日本-01');

    // Multi-line Base64 decodes cleanly; JSON-array VMess payload is rejected
    const wrapped = base64EncodeUtf8('hello-世界-123456').match(/.{1,6}/g).join('\n');
    assert.equal(base64DecodeUtf8(wrapped), 'hello-世界-123456');
    assert.throws(() => parseNodeUri(`vmess://${base64EncodeUtf8('[]')}`), /有效 JSON 对象/);
  });

  it('ss+ws: rewrites both host and servername inside v2ray-plugin', () => {
    const node = parseNodeUri(SAMPLE_SS_WS);
    assert.equal(node.protocol, 'ss+ws');
    const out = buildNodeUri(node, targetV4, 'AGX-Sh-01', customDomain);
    const pluginMatch = out.match(/plugin=([^&#]+)/);
    assert.ok(pluginMatch);
    assert.equal(
      decodeURIComponent(pluginMatch[1]),
      'v2ray-plugin;mux=0;mode=websocket;host=cdn.mycustom.org;path=/agx-sh;tls=true;servername=cdn.mycustom.org;skip-cert-verify=false'
    );
  });
});

describe('Subconverter probe, fallback & QR generator', () => {
  it('falls back to https://url.v1.mk when preferred and api.v1.mk are down', async () => {
    const mockFetch = async (url) => {
      if (url.startsWith('https://dead.example.com/version')) {
        return new Response('down', { status: 502 });
      }
      if (url.startsWith('https://api.v1.mk/version')) {
        return new Response('<html>error</html>', { status: 200 });
      }
      if (url.startsWith('https://url.v1.mk/version')) {
        return new Response('subconverter v0.9.0 backend', { status: 200 });
      }
      return new Response('not found', { status: 404 });
    };

    const result = await resolveAvailableSubconverterBackend('https://dead.example.com', {
      fetchImpl: mockFetch,
    });
    assert.equal(result.ok, true);
    assert.equal(result.backend, 'https://url.v1.mk');
    assert.equal(result.usedFallback, true);
    assert.equal(result.checks.length, 3);
  });

  it('selects lowest-latency default backend automatically when preferredBackend is empty', async () => {
    const mockFetch = async (url) => {
      if (url.startsWith('https://api.v1.mk/version')) {
        await new Promise((r) => setTimeout(r, 40));
        return new Response('subconverter v0.9.0 api', { status: 200 });
      }
      if (url.startsWith('https://url.v1.mk/version')) {
        await new Promise((r) => setTimeout(r, 5));
        return new Response('subconverter v0.9.0 url', { status: 200 });
      }
      return new Response('not found', { status: 404 });
    };

    const result = await resolveAvailableSubconverterBackend('', { fetchImpl: mockFetch });
    assert.equal(result.ok, true);
    assert.equal(result.backend, 'https://url.v1.mk');
    assert.equal(result.usedFallback, false);
    assert.equal(result.checks.length, 2);
  });

  it('detects Clash, Sing-Box, Base64 clients and blocks subconverter loops on /auto', () => {
    assert.equal(detectAdaptiveFormat('clash-verge/v1.7.7'), 'clash');
    assert.equal(detectAdaptiveFormat('Mihomo/1.18.0'), 'clash');
    assert.equal(detectAdaptiveFormat('sing-box 1.9.0'), 'sing-box');
    assert.equal(detectAdaptiveFormat('SFA/1.9.0'), 'sing-box');
    assert.equal(detectAdaptiveFormat('v2rayN/6.50'), 'base64');

    // Anti-loop detection
    assert.equal(isSubconverterClientRequest('Subconverter for clash v0.9.0'), true);
    assert.equal(detectAdaptiveFormat('Subconverter for clash v0.9.0'), 'base64');
    assert.equal(detectAdaptiveFormat('CF-Workers-SUB/1.0 clash'), 'base64');
    assert.equal(
      detectAdaptiveFormat('ClashMeta/1.18', new Headers({ 'subconverter-request': '1' })),
      'base64'
    );
    assert.equal(
      detectAdaptiveFormat('sing-box/1.12', { 'Subconverter-Version': '0.9.0' }),
      'base64'
    );
  });

  it('includes udp=true, expand=true, and redact=1 by default in buildSubconverterUrl', async () => {
    const urlStr = await buildSubconverterUrl({
      origin: 'https://worker.test',
      target: 'clash',
      config: {
        key: 'tok',
        subConverterBackend: 'https://api.v1.mk',
        subConverterConfig: DEFAULTS.SUB_CONVERTER_CONFIG,
      },
    });
    const parsed = new URL(urlStr);
    assert.equal(parsed.searchParams.get('udp'), 'true');
    assert.equal(parsed.searchParams.get('expand'), 'true');
    const cbUrl = new URL(parsed.searchParams.get('url'));
    assert.equal(cbUrl.searchParams.get('redact'), '1');

    // Empty subConverterBackend falls back to default backend instead of relative URL
    const autoUrl = await buildSubconverterUrl({
      origin: 'https://worker.test',
      target: 'clash',
      config: {
        key: 'tok',
        subConverterBackend: '',
        subConverterConfig: DEFAULTS.SUB_CONVERTER_CONFIG,
      },
    });
    assert.ok(autoUrl.startsWith(`${DEFAULT_SUB_CONVERTER_BACKENDS[0]}/sub?`));

    const emptyCheck = await checkSubconverterBackend('');
    assert.equal(emptyCheck.ok, false);
    assert.equal(emptyCheck.backend, '');

    // Oversized /version probe response (> 64KB) is rejected safely
    const hugeCheck = await checkSubconverterBackend('https://huge.example.com', {
      fetchImpl: async () => new Response('x'.repeat(70 * 1024), { status: 200 }),
    });
    assert.equal(hugeCheck.ok, false);
    assert.ok(hugeCheck.error.includes('响应体积过大'));

    // Upstream HTML & known plain-text error formatting strips HTML boilerplate cleanly
    const cfHtml =
      '<!DOCTYPE html><!--[if lt IE 7]><html class="no-js ie6"><head><title>example.com | 502: Bad gateway</title></head></html>';
    const formattedCf = formatUpstreamErrorSnippet(502, cfHtml);
    assert.ok(!formattedCf.includes('<!DOCTYPE'));
    assert.ok(formattedCf.includes('Bad gateway'));
    assert.ok(
      formatUpstreamErrorSnippet(503, '<html><body>down</body></html>').includes('HTML 错误页')
    );
    assert.ok(
      formatUpstreamErrorSnippet(400, 'target=singbox: routing rule is missing its value.').includes(
        '不兼容 Sing-Box 转换'
      )
    );
    assert.ok(
      formatUpstreamErrorSnippet(400, 'target=singbox: routing rule is missing its value.').includes(
        'routing rule is missing its value'
      )
    );
    assert.equal(
      formatUpstreamErrorSnippet(500, 'unexpected\n  upstream\tfailure'),
      'unexpected upstream failure'
    );
    assert.ok(
      formatUpstreamErrorSnippet(502, '<html><title>a &amp;lt;b&amp;gt;</title></html>').includes(
        'a &lt;b&gt;'
      )
    );
    assert.ok(
      formatUpstreamErrorSnippet(500, 'Error 1102: limit exceeded').includes('Worker CPU 或资源超限')
    );
    assert.ok(
      formatUpstreamErrorSnippet(500, 'Error 1101: exception').includes('Worker 运行异常')
    );
    const commentHtmlCheck = await checkSubconverterBackend('https://comment-html.test', {
      fetchImpl: async () =>
        new Response('<!-- cf --><html><head><title>Bad</title></head><body>x</body></html>', {
          status: 200,
        }),
    });
    assert.equal(commentHtmlCheck.ok, false);
    assert.equal(commentHtmlCheck.error, '返回非 subconverter 响应');
  });

  it('hot-patches Clash/Mihomo YAML with anti-DNS-leak FakeIP template and IPv6 detection', () => {
    const sample = [
      'mode: Rule',
      'proxies:',
      '  - name: n1',
      '    server: 104.16.1.1',
      'proxy-groups:',
      '  - name: 🚀 节点选择',
      '    type: select',
      '    proxies:',
      '      - n1',
      'rules:',
      '  - GEOIP,CN,DIRECT',
      '  - IP-ASN,13335,DIRECT',
      '  - IP-CIDR,1.2.3.0/24,DIRECT,no-resolve',
      '  - MATCH,🚀 节点选择',
    ].join('\n');
    const patched = patchClashConfig(sample);
    assert.ok(patched.startsWith('mixed-port: 7890\nallow-lan: false\nmode: rule\n'));
    assert.ok(!/^mode:\s*Rule\b/m.test(patched));
    assert.ok(/^log-level:\s*info$/m.test(patched));
    assert.ok(/^ipv6:\s*false$/m.test(patched));
    assert.ok(/^unified-delay:\s*true$/m.test(patched));
    assert.ok(/^tcp-concurrent:\s*true$/m.test(patched));
    assert.ok(/^find-process-mode:\s*strict$/m.test(patched));
    assert.ok(!/^global-client-fingerprint\s*:/m.test(patched));
    assert.ok(/^external-controller:\s*127\.0\.0\.1:9090$/m.test(patched));
    assert.ok(/^secret:\s*""$/m.test(patched));
    assert.ok(/^profile:\n\s+store-selected:\s*true\n\s+store-fake-ip:\s*false/m.test(patched));
    assert.ok(/^geodata-mode:\s*true$/m.test(patched));
    assert.ok(patched.includes('testingcf.jsdelivr.net/gh/MetaCubeX/meta-rules-dat@release/geosite.dat'));
    assert.ok(/^sniffer:\n\s+enable:\s*true/m.test(patched));
    assert.ok(/^tun:\n\s+enable:\s*false/m.test(patched));
    assert.ok(patched.includes('route-exclude-address:'));
    assert.ok(patched.includes('    - 100.64.0.0/10'));
    assert.ok(/^dns:\n\s+enable:\s*true/m.test(patched));
    assert.ok(patched.includes('  ipv6: false'));
    assert.ok(patched.includes('  use-hosts: false'));
    assert.ok(patched.includes('enhanced-mode: fake-ip'));
    assert.ok(patched.includes('fake-ip-range: 198.18.0.0/15'));
    assert.ok(!patched.includes('fake-ip-range6:'));
    assert.ok(patched.includes('"localhost.ptlogin2.qq.com"'));
    assert.ok(patched.includes('"localhost.sec.qq.com"'));
    assert.ok(patched.includes('"localhost.work.weixin.qq.com"'));
    assert.ok(patched.includes('"time-ios.apple.com"'));
    assert.ok(patched.includes('"ntp.*.com"'));
    assert.ok(patched.includes('"+.stun.*.*"'));
    assert.ok(patched.includes('"+.stun.*.*.*"'));
    assert.ok(patched.includes('"+.stun.*.*.*.*"'));
    assert.ok(patched.includes('respect-rules: true'));
    assert.ok(patched.includes('default-nameserver:\n    - 223.5.5.5\n    - 1.12.12.12'));
    // Section order matches ACL4SSR_BypassCN_Base.yaml
    const idxProfile = patched.indexOf('\nprofile:\n');
    const idxGeodata = patched.indexOf('\ngeodata-mode:');
    const idxSniffer = patched.indexOf('\nsniffer:\n');
    const idxTun = patched.indexOf('\ntun:\n');
    const idxDns = patched.indexOf('\ndns:\n');
    const idxProxies = patched.indexOf('\nproxies:\n');
    assert.ok(
      idxProfile > 0 &&
        idxGeodata > idxProfile &&
        idxSniffer > idxGeodata &&
        idxTun > idxSniffer &&
        idxDns > idxTun &&
        idxProxies > idxDns
    );
    assert.ok(patched.includes('direct-nameserver-follow-policy: true'));
    assert.ok(patched.includes('proxy-server-nameserver:'));
    assert.ok(patched.includes('direct-nameserver:'));
    assert.ok(patched.includes('"https://8.8.8.8/dns-query#🚀 节点选择"'));
    assert.ok(patched.includes('"https://1.1.1.1/dns-query#🚀 节点选择"'));
    assert.ok(patched.includes('"https://1.12.12.12/dns-query#DIRECT"'));
    assert.ok(patched.includes('"https://223.5.5.5/dns-query#DIRECT"'));
    assert.ok(patched.includes('"geosite:category-anticensorship":'));
    assert.ok(patched.includes('"+.googleapis.cn,+.xn--ngstr-lra8j.com":'));
    assert.ok(patched.includes('"geosite:private":'));
    assert.ok(patched.includes('"+.lan,+.local,+.localdomain,+.localhost,+.home.arpa,localhost":'));
    assert.ok(patched.includes('"geosite:cn,geolocation-cn":'));
    assert.ok(!patched.includes('geosite:cn,geosite:geolocation-cn'));
    assert.ok(patched.includes('- GEOIP,CN,DIRECT,no-resolve'));
    assert.ok(patched.includes('- IP-ASN,13335,DIRECT,no-resolve'));
    assert.equal((patched.match(/no-resolve/g) || []).length, 3);

    // Replaces legacy fallback: even when respect-rules: true is present, plus redir-host
    const fallbackWithRespect = [
      'dns:',
      '  enable: true',
      '  enhanced-mode: fake-ip',
      '  respect-rules: true',
      '  proxy-server-nameserver:',
      '    - https://223.5.5.5/dns-query#DIRECT',
      '  direct-nameserver:',
      '    - https://223.5.5.5/dns-query#DIRECT',
      '  nameserver:',
      '    - https://8.8.8.8/dns-query',
      '  fallback:',
      '    - https://1.1.1.1/dns-query',
      'proxies:',
      '  - { name: "v6-node", type: vless, server: "[2606:4700::1]", port: 443 }',
      'proxy-groups:',
      '  - { name: "PROXY", type: select, proxies: [v6-node] }',
    ].join('\n');
    const fixedFallback = patchClashConfig(fallbackWithRespect);
    assert.ok(!fixedFallback.includes('fallback:'));
    assert.ok(/^ipv6:\s*true$/m.test(fixedFallback));
    assert.ok(fixedFallback.includes('  ipv6: false'));
    assert.ok(!fixedFallback.includes('fake-ip-range6:'));
    assert.ok(fixedFallback.includes('"https://8.8.8.8/dns-query#PROXY"'));
    assert.equal(patchClashConfig(fixedFallback), fixedFallback);

    // Nested braces & malformed IPv6 colon strings in flow-style proxies:
    const nestedBraceV6 = [
      'proxies:',
      '  - { name: "{HK} Node", ws-opts: { path: "/x", headers: { Host: "a.com" } }, server: "[2606:4700::1]", port: 443 }',
    ].join('\n');
    assert.ok(/^ipv6:\s*true$/m.test(patchClashConfig(nestedBraceV6)));
    const badColonProxy = 'proxies:\n  - { name: "bad", server: ":::", port: 443 }\n';
    assert.ok(/^ipv6:\s*false$/m.test(patchClashConfig(badColonProxy)));

    // Existing dns: with ipv6: true or fake-ip-range6: is replaced cleanly
    const ipv6DnsYaml = [
      'dns:',
      '  enable: true',
      '  ipv6: true',
      '  enhanced-mode: fake-ip',
      '  fake-ip-range6: fdfe:dcba:9876::1/64',
      '  respect-rules: true',
      '  proxy-server-nameserver:',
      '    - https://223.5.5.5/dns-query#DIRECT',
      '  direct-nameserver:',
      '    - https://223.5.5.5/dns-query#DIRECT',
      '  nameserver:',
      '    - https://8.8.8.8/dns-query',
      'proxies:',
      '  - name: n1',
    ].join('\n');
    const fixedIpv6Dns = patchClashConfig(ipv6DnsYaml);
    assert.ok(fixedIpv6Dns.includes('  ipv6: false'));
    assert.ok(!fixedIpv6Dns.includes('fake-ip-range6:'));

    const redirHostYaml = [
      'dns:',
      '  enable: true',
      '  enhanced-mode: redir-host',
      '  respect-rules: true',
      '  proxy-server-nameserver:',
      '    - https://223.5.5.5/dns-query#DIRECT',
      '  direct-nameserver:',
      '    - https://223.5.5.5/dns-query#DIRECT',
      '  nameserver:',
      '    - https://8.8.8.8/dns-query',
      'proxies:',
      '  - name: n1',
      '    server: 104.16.1.1',
    ].join('\n');
    const fixedRedir = patchClashConfig(redirHostYaml);
    assert.ok(fixedRedir.includes('enhanced-mode: fake-ip'));
    assert.ok(!fixedRedir.includes('enhanced-mode: redir-host'));

    // Replaces legacy leaky domestic-first dns: block even when nameserver-policy & proxy-server-nameserver exist
    // and replaces conflicting port / socks-port / bind-address / allow-lan fields
    const leakyYaml = [
      'port: 7890',
      'socks-port: 7891',
      'allow-lan: true',
      'bind-address: "*"',
      'global-client-fingerprint: chrome',
      'ipv6: false',
      'mode: Rule',
      'log-level: info',
      'external-controller: 127.0.0.1:9090',
      'dns:',
      '  enable: true',
      '  nameserver:',
      '    - 119.29.29.29',
      '    - 223.5.5.5',
      '  nameserver-policy:',
      '    geosite:cn:',
      '      - 119.29.29.29',
      '      - 223.5.5.5',
      '    geosite:geolocation-!cn:',
      '      - tls://1.0.0.1:853',
      '      - tls://dns.google:853',
      '  proxy-server-nameserver:',
      '    - 119.29.29.29',
      '    - 223.5.5.5',
      '  fallback:',
      '    - 8.8.8.8',
      '    - 1.1.1.1',
      '  fallback-filter:',
      '    geoip: true',
      '    geoip-code: CN',
      'proxies:',
      '  - name: n1',
      'proxy-groups:',
      '  - { name: "PROXY", type: select, proxies: [n1] }',
    ].join('\n');
    const fixedLeaky = patchClashConfig(leakyYaml);
    assert.equal((fixedLeaky.match(/^dns:/gm) || []).length, 1);
    assert.ok(!/^port:/m.test(fixedLeaky));
    assert.ok(!/^socks-port:/m.test(fixedLeaky));
    assert.ok(!/^bind-address:/m.test(fixedLeaky));
    assert.ok(!/^global-client-fingerprint:/m.test(fixedLeaky));
    assert.ok(/^mixed-port:\s*7890$/m.test(fixedLeaky));
    assert.ok(/^allow-lan:\s*false$/m.test(fixedLeaky));
    assert.ok(!fixedLeaky.includes('119.29.29.29'));
    assert.ok(!fixedLeaky.includes('fallback-filter:'));
    assert.ok(fixedLeaky.includes('"https://8.8.8.8/dns-query#PROXY"'));
    assert.ok(fixedLeaky.includes('direct-nameserver-follow-policy: true'));
    assert.ok(fixedLeaky.includes('proxy-server-nameserver:'));
    assert.equal(patchClashConfig(fixedLeaky), fixedLeaky);

    // Without proxy-groups:, omits #GROUP suffix cleanly to avoid dangling references
    const noGroup = patchClashConfig('proxies:\n  - name: n1\n');
    assert.ok(noGroup.includes('- "https://8.8.8.8/dns-query"'));
    assert.ok(!noGroup.includes('#🚀 节点选择'));

    // Avoids duplicating geodata-mode when already present without geox-url, and completes missing keys when geox-url exists
    const withGeodataOnly = patchClashConfig('geodata-mode: true\nproxies:\n  - name: n1\n');
    assert.equal((withGeodataOnly.match(/^geodata-mode\s*:/gm) || []).length, 1);
    assert.equal((withGeodataOnly.match(/^geox-url\s*:/gm) || []).length, 1);
    const withGeoxOnly = patchClashConfig('geox-url:\n  geoip: https://example.com/geoip.dat\nproxies:\n  - name: n1\n');
    assert.equal((withGeoxOnly.match(/^geodata-mode\s*:/gm) || []).length, 1);
    assert.equal((withGeoxOnly.match(/^geo-auto-update\s*:/gm) || []).length, 1);
    assert.equal((withGeoxOnly.match(/^geo-update-interval\s*:/gm) || []).length, 1);
    assert.equal((withGeoxOnly.match(/^geox-url\s*:/gm) || []).length, 1);
    // Handles single-line flow sections & quoted IP rules without duplicates
    const flowAndQuoted = [
      'profile: { store-selected: true }',
      'sniffer: { enable: true }',
      'tun: { enable: false }',
      'dns: { enable: true, nameserver: [223.5.5.5] }',
      'proxies:',
      '  - { name: "n1", server: "104.16.1.1", port: 443 }',
      'proxy-groups:',
      '  - { name: "🚀 手动切换", type: select, proxies: [n1] }',
      'rules:',
      "  - 'GEOIP,CN,DIRECT'",
      '  - "IP-CIDR,10.0.0.0/8,DIRECT"',
    ].join('\n');
    const fixedFlow = patchClashConfig(flowAndQuoted);
    assert.equal((fixedFlow.match(/^profile\s*:/gm) || []).length, 1);
    assert.equal((fixedFlow.match(/^sniffer\s*:/gm) || []).length, 1);
    assert.equal((fixedFlow.match(/^tun\s*:/gm) || []).length, 1);
    assert.equal((fixedFlow.match(/^dns\s*:/gm) || []).length, 1);
    assert.ok(fixedFlow.includes('"https://8.8.8.8/dns-query#🚀 手动切换"'));
    assert.ok(fixedFlow.includes("'GEOIP,CN,DIRECT,no-resolve'"));
    assert.ok(fixedFlow.includes('"IP-CIDR,10.0.0.0/8,DIRECT,no-resolve"'));
    assert.equal(patchClashConfig(fixedFlow), fixedFlow);
    assert.equal(patchClashConfig(patched), patched);

    // Existing custom dns: block (enable: false) must not be duplicated or overwritten; inline "mode: Rule" untouched
    const withDns = '\uFEFFmode: Rule\r\ndns:\r\n  enable: false\r\nproxies:\r\n  - name: "foo mode: Rule"\r\n';
    const patchedExisting = patchClashConfig(withDns);
    assert.equal((patchedExisting.match(/^dns:/gm) || []).length, 1);
    assert.ok(patchedExisting.includes('\r\nmode: rule\r\n'));
    assert.ok(patchedExisting.includes('name: "foo mode: Rule"'));
    assert.ok(patchedExisting.includes('enable: false'));
    assert.equal(patchClashConfig(patchedExisting), patchedExisting);

    // Multi-line flow dns: block, dns: null, and inline comments are handled cleanly without duplicate keys
    const multiLineFlowDns = [
      'dns: { # inline comment with } brace',
      '  enable: true,',
      '  # enable: false',
      '  nameserver: [223.5.5.5]',
      '}',
      'proxies:',
      '  - name: v6-commented',
      '    server: "[2606:4700::1]" # IPv6 node',
      'proxy-groups:',
      '  - name: "🚀 节点选择" # main selector',
      '    type: select # selector type',
      '    proxies:',
      '      - v6-commented',
    ].join('\n');
    const fixedMultiLineFlow = patchClashConfig(multiLineFlowDns);
    assert.equal((fixedMultiLineFlow.match(/^dns:/gm) || []).length, 1);
    assert.ok(/^ipv6:\s*true$/m.test(fixedMultiLineFlow));
    assert.ok(fixedMultiLineFlow.includes('"https://8.8.8.8/dns-query#🚀 节点选择"'));
    assert.equal(patchClashConfig(fixedMultiLineFlow), fixedMultiLineFlow);

    const nullDnsYaml = 'dns: null\nproxies:\n  - name: n1\n';
    const fixedNullDns = patchClashConfig(nullDnsYaml);
    assert.equal((fixedNullDns.match(/^dns:/gm) || []).length, 1);
    assert.ok(fixedNullDns.includes('enhanced-mode: fake-ip'));

    const emptyQuotedDns = 'dns: ""\nproxies:\n  - name: n1\n';
    const fixedEmptyQuotedDns = patchClashConfig(emptyQuotedDns);
    assert.equal((fixedEmptyQuotedDns.match(/^dns:/gm) || []).length, 1);
    assert.ok(fixedEmptyQuotedDns.includes('enhanced-mode: fake-ip'));

    // Valid anti-leak flow dns: block must NOT falsely match direct-nameserver IPs as default nameserver
    const validFlowAntiLeak = [
      'dns: { enable: true, enhanced-mode: fake-ip, respect-rules: true, nameserver: https://8.8.8.8/dns-query#PROXY, proxy-server-nameserver: [https://1.12.12.12/dns-query#DIRECT], direct-nameserver: [https://223.5.5.5/dns-query#DIRECT] }',
      'proxies:',
      '  - name: n1',
      '    server: 104.16.1.1',
    ].join('\n');
    const keptFlow = patchClashConfig(validFlowAntiLeak);
    assert.equal((keptFlow.match(/^dns:/gm) || []).length, 1);
    assert.ok(keptFlow.includes('nameserver: https://8.8.8.8/dns-query#PROXY'));

    // Quotes & backslashes in subName are sanitized in ASCII filename header
    const hdrs = buildSubscriptionHeaders({
      subName: 'My"Sub\\Name',
      filename: 'clash.yaml',
      download: true,
    });
    assert.ok(hdrs.get('Content-Disposition').includes('filename="My_Sub_Name.yaml"'));
  });

  it('redacts and restores node credentials, domains, and paths across all 5 protocols', () => {
    const nodes = [
      SAMPLE_VLESS_WS,
      SAMPLE_VLESS_XHTTP,
      SAMPLE_TROJAN_WS,
      SAMPLE_VMESS_WS,
      SAMPLE_SS_WS,
    ].map((uri) => parseNodeUri(uri));
    const ss2022 = parseNodeUri(
      `ss://${base64EncodeUtf8('2022-blake3-aes-128-gcm:k3Y123456789012345678==')}@www.wto.org:443?plugin=v2ray-plugin%3Bmode%3Dwebsocket%3Bhost%3Dss22.secret.org%3Bpath%3D%2Fsecret-ss22%3Bservername%3Dss22.secret.org#SS22`
    );
    const allNodes = [...nodes, ss2022];
    const ctx = buildRedactionContext(allNodes, ['custom.secret.org']);
    const target = { host: '104.16.1.1', uriHost: '104.16.1.1', port: 443 };

    const redactedUris = allNodes.map((n, idx) =>
      buildNodeUri(redactNode(n, ctx), target, `Node-${idx}`)
    );
    const joined = redactedUris.join('\n');
    // Real secrets must NOT appear anywhere in redacted callback URIs
    assert.ok(!joined.includes('11111111-2222-4333-8444-555555555555'));
    assert.ok(!joined.includes('agx-test.example.org'));
    assert.ok(!joined.includes('agx-vl'));
    assert.ok(!joined.includes('agx-xh'));
    assert.ok(!joined.includes('agx-tr'));
    assert.ok(!joined.includes('agx-vm'));
    assert.ok(!joined.includes('agx-sh'));
    assert.ok(!joined.includes('k3Y123456789012345678=='));
    assert.ok(!joined.includes('ss22.secret.org'));
    // Early-data param ?ed=2560 stays preserved for subconverter
    assert.ok(joined.includes('%3Fed%3D2560'));

    // Restore in Clash YAML string (decoded fields + raw SS URI userInfo)
    const phSs22Key = ctx.secretToPlaceholder.get('k3Y123456789012345678==');
    const fakeYaml = [
      ...redactedUris.map((u, i) => `  - name: n${i}\n    raw: "${u}"`),
      `  - name: ss22-decoded\n    cipher: 2022-blake3-aes-128-gcm\n    password: "${phSs22Key}"`,
    ].join('\n');
    const restoredYaml = restoreRedactedString(fakeYaml, ctx);
    assert.ok(restoredYaml.includes('agx-test.example.org'));
    assert.ok(restoredYaml.includes('11111111-2222-4333-8444-555555555555'));
    assert.ok(restoredYaml.includes('agx-vl'));
    assert.ok(restoredYaml.includes('password: "k3Y123456789012345678=="'));
    assert.ok(
      restoredYaml.includes(
        base64EncodeUtf8('2022-blake3-aes-128-gcm:k3Y123456789012345678==')
      )
    );

    // Restore in parsed Sing-Box JSON
    const phUuid = ctx.secretToPlaceholder.get('11111111-2222-4333-8444-555555555555');
    const phDomain = ctx.domainToPlaceholder.get('agx-test.example.org');
    const phPath = ctx.pathToPlaceholder.get('/agx-vl');
    const restoredObj = restoreRedactedJsonValue(
      {
        outbounds: [
          {
            type: 'vless',
            uuid: phUuid,
            tls: { server_name: phDomain },
            transport: { path: phPath, headers: { Host: phDomain } },
          },
        ],
      },
      ctx
    );
    assert.equal(restoredObj.outbounds[0].uuid, '11111111-2222-4333-8444-555555555555');
    assert.equal(restoredObj.outbounds[0].tls.server_name, 'agx-test.example.org');
    assert.equal(restoredObj.outbounds[0].transport.path, '/agx-vl');

    // Repeated restoration reuses cached compiled rules and preserves `$&`/`$$` literally
    const specialCtx = {
      restoreEntries: [{ ph: '00000000-0000-4000-8000-000000000001', real: 'p$&$$w', type: 'secret' }],
    };
    assert.equal(restoreRedactedString('pw=00000000-0000-4000-8000-000000000001', specialCtx), 'pw=p$&$$w');
    assert.equal(restoreRedactedString('pw=00000000-0000-4000-8000-000000000001', specialCtx), 'pw=p$&$$w');
  });

  it('hot-patches legacy Sing-Box JSON to 1.12+ format cleanly', () => {
    const legacy = {
      inbounds: [
        {
          type: 'tun',
          tag: 'tun-in',
          inet4_address: '172.19.0.1/30',
          inet6_address: 'fdfe:dcba:9876::1/126',
          inet4_route_address: ['0.0.0.0/1'],
          inet6_route_address: ['::/1'],
          inet4_route_exclude_address: ['10.0.0.0/8'],
          sniff: true,
          sniff_timeout: '300ms',
          domain_strategy: 'prefer_ipv4',
        },
      ],
      dns: {
        fakeip: {
          enabled: true,
          inet4_range: '198.18.0.0/15',
          inet6_range: 'fc00::/18',
        },
        independent_cache: true,
        servers: [
          {
            tag: 'dns_proxy',
            address: 'https://dns.google/dns-query',
            address_resolver: 'dns_direct',
            address_strategy: 'ipv4_only',
            detour: 'DIRECT',
          },
          { tag: 'dns_direct', address: '223.5.5.5' },
          { tag: 'dns_cf_v4', address: 'https://1.1.1.1/dns-query' },
          { tag: 'dns_cf_bare', server: '1.0.0.1' },
          { tag: 'dns_custom', address: 'https://dns.example.com:8443/custom' },
          { tag: 'dns_local', address: 'local' },
          { tag: 'dns_dhcp', address: 'dhcp://eth0' },
          { tag: 'dns_block', address: 'rcode://refused' },
        ],
        rules: [
          { outbound: 'any', server: 'dns_direct', strategy: 'ipv4_only' },
          { geosite: ['category-ads-all'], server: 'dns_block', disable_cache: true },
          { geosite: ['cn'], server: 'dns_direct' },
          { query_type: ['A'], server: 'fakeip' },
        ],
      },
      route: {
        geoip: { download_detour: 'PROXY' },
        geosite: { download_detour: 'PROXY' },
        rules: [
          { geoip: ['private', 'cn'], outbound: 'DIRECT' },
          { source_geoip: ['us'], outbound: 'DIRECT' },
          {
            type: 'logical',
            mode: 'and',
            rules: [{ geosite: ['geolocation-!cn'] }],
            outbound: 'PROXY',
          },
          { geosite: ['category-ads-all'], outbound: 'REJECT' },
        ],
      },
      ntp: { enabled: true, server: 'time.apple.com', detour: 'DIRECT' },
      outbounds: [
        { type: 'vless', tag: 'node-1', uuid: 'keep-me', server: '1.1.1.1' },
        { type: 'selector', tag: 'PROXY', outbounds: ['node-1'] },
        { type: 'direct', tag: 'DIRECT' },
      ],
    };

    const patched = JSON.parse(patchSingboxConfig(JSON.stringify(legacy)));

    // TUN inbound migration
    const tun = patched.inbounds[0];
    assert.deepEqual(tun.address, ['172.19.0.1/30', 'fdfe:dcba:9876::1/126']);
    assert.deepEqual(tun.route_address, ['0.0.0.0/1', '::/1']);
    assert.deepEqual(tun.route_exclude_address, ['10.0.0.0/8']);
    assert.equal(tun.inet4_address, undefined);
    assert.equal(tun.sniff, undefined);
    assert.equal(tun.domain_strategy, undefined);
    assert.deepEqual(patched.route.rules[0], {
      inbound: 'tun-in',
      action: 'resolve',
      strategy: 'prefer_ipv4',
    });
    assert.deepEqual(patched.route.rules[1], {
      inbound: 'tun-in',
      action: 'sniff',
      timeout: '300ms',
    });
    assert.deepEqual(patched.route.rules[2], {
      protocol: 'dns',
      action: 'hijack-dns',
    });

    // Legacy route.geoip / route.geosite migrated to remote .srs rule_set + cache_file
    assert.equal(patched.route.geoip, undefined);
    assert.equal(patched.route.geosite, undefined);
    assert.equal(patched.experimental.cache_file.enabled, true);
    const rsTags = patched.route.rule_set.map((r) => r.tag);
    assert.ok(rsTags.includes('geoip-cn'));
    assert.ok(rsTags.includes('geoip-us'));
    assert.ok(rsTags.includes('geosite-cn'));
    assert.ok(rsTags.includes('geosite-geolocation-!cn'));
    assert.ok(rsTags.includes('geosite-category-ads-all'));
    const cnRs = patched.route.rule_set.find((r) => r.tag === 'geoip-cn');
    assert.equal(cnRs.download_detour, 'PROXY');
    assert.equal(cnRs.format, 'binary');
    assert.equal(
      cnRs.url,
      'https://testingcf.jsdelivr.net/gh/MetaCubeX/meta-rules-dat@sing/geo/geoip/cn.srs'
    );

    // Route rules patched
    const privateCnRule = patched.route.rules[3];
    assert.equal(privateCnRule.action, 'route');
    assert.equal(privateCnRule.ip_is_private, true);
    assert.deepEqual(privateCnRule.rule_set, ['geoip-cn']);
    assert.equal(privateCnRule.geoip, undefined);

    const srcGeoipRule = patched.route.rules[4];
    assert.equal(srcGeoipRule.rule_set_ip_cidr_match_source, true);
    assert.deepEqual(srcGeoipRule.rule_set, ['geoip-us']);

    const logicalRule = patched.route.rules[5];
    assert.equal(logicalRule.rules[0].geosite, undefined);
    assert.deepEqual(logicalRule.rules[0].rule_set, ['geosite-geolocation-!cn']);

    // DNS migration
    assert.equal(patched.dns.fakeip, undefined);
    assert.equal(patched.dns.independent_cache, undefined);
    assert.deepEqual(patched.route.default_domain_resolver, {
      server: 'dns_direct',
      strategy: 'ipv4_only',
    });
    const proxyDns = patched.dns.servers.find((s) => s.tag === 'dns_proxy');
    assert.equal(proxyDns.type, 'https');
    assert.equal(proxyDns.server, 'dns.google');
    assert.equal(proxyDns.domain_resolver, 'dns_direct');
    assert.equal(proxyDns.domain_strategy, 'ipv4_only');
    // Remote DNS detour routes through PROXY instead of leaking directly
    assert.equal(proxyDns.detour, 'PROXY');
    assert.equal(proxyDns.address, undefined);

    const directDns = patched.dns.servers.find((s) => s.tag === 'dns_direct');
    assert.equal(directDns.type, 'udp');
    assert.equal(directDns.server, '223.5.5.5');

    // Cloudflare DNS IPs preserved verbatim (legacy edgetunnel 1.1.1.1 -> 8.8.8.8 rewrite removed)
    const cfV4Dns = patched.dns.servers.find((s) => s.tag === 'dns_cf_v4');
    assert.equal(cfV4Dns.type, 'https');
    assert.equal(cfV4Dns.server, '1.1.1.1');
    assert.equal(cfV4Dns.detour, 'PROXY');
    const cfBareDns = patched.dns.servers.find((s) => s.tag === 'dns_cf_bare');
    assert.equal(cfBareDns.server, '1.0.0.1');
    assert.equal(patched.outbounds[0].server, '1.1.1.1');

    const customDns = patched.dns.servers.find((s) => s.tag === 'dns_custom');
    assert.equal(customDns.server_port, 8443);
    assert.equal(customDns.path, '/custom');

    const dhcpDns = patched.dns.servers.find((s) => s.tag === 'dns_dhcp');
    assert.equal(dhcpDns.type, 'dhcp');
    assert.equal(dhcpDns.interface, 'eth0');

    const fakeipDns = patched.dns.servers.find((s) => s.type === 'fakeip');
    assert.ok(fakeipDns);
    assert.equal(fakeipDns.inet4_range, '198.18.0.0/15');
    assert.equal(fakeipDns.inet6_range, undefined);

    assert.equal(
      patched.dns.servers.some((s) => s.tag === 'dns_block'),
      false
    );
    assert.deepEqual(patched.dns.rules[0], {
      rule_set: ['geosite-category-ads-all'],
      action: 'predefined',
      rcode: 'REFUSED',
    });
    assert.deepEqual(patched.dns.rules[1], {
      query_type: ['AAAA'],
      action: 'predefined',
      rcode: 'NOERROR',
    });
    assert.deepEqual(patched.dns.rules[2], {
      rule_set: ['geosite-cn'],
      server: 'dns_direct',
      action: 'route',
    });

    // NTP detour DIRECT removed & REJECT block outbound appended
    assert.equal(patched.ntp.detour, undefined);
    assert.equal(patched.dns.final, 'dns_proxy');
    assert.equal(patched.dns.strategy, 'ipv4_only');
    assert.ok(patched.outbounds.some((o) => o.type === 'block' && o.tag === 'REJECT'));
    // Original node untouched
    assert.equal(patched.outbounds[0].uuid, 'keep-me');
    assert.equal(patched.outbounds[0].tls, undefined);
    // Idempotent
    assert.equal(patchSingboxConfig(JSON.stringify(patched)), JSON.stringify(patched, null, 2));
  });

  it('synthesizes anti-leak FakeIP DNS stack for Sing-Box 1.12+ when dns is missing or incomplete', () => {
    const minimal = {
      inbounds: [{ type: 'tun', tag: 'tun-in' }],
      outbounds: [
        { type: 'vless', tag: 'node-1', uuid: 'keep-me' },
        { type: 'selector', tag: '🚀 节点选择', outbounds: ['node-1'] },
        { type: 'direct', tag: 'DIRECT' },
      ],
      route: { rules: [{ geoip: ['cn'], outbound: 'DIRECT' }] },
    };
    const patchedStr = patchSingboxConfig(JSON.stringify(minimal));
    const patched = JSON.parse(patchedStr);
    assert.equal(patched.dns.final, 'dns-remote');
    assert.equal(patched.dns.strategy, 'ipv4_only');
    assert.deepEqual(patched.route.default_domain_resolver, {
      server: 'dns-direct',
      strategy: 'prefer_ipv4',
    });
    assert.equal(patched.experimental.cache_file.enabled, true);
    assert.equal(patched.experimental.cache_file.store_fakeip, false);

    // Remote DoH servers (8.8.8.8 + 1.1.1.1) via proxy selector, no bootstrap domain_resolver needed
    const remoteSrv = patched.dns.servers.find((s) => s.tag === 'dns-remote');
    assert.equal(remoteSrv.type, 'https');
    assert.equal(remoteSrv.server, '8.8.8.8');
    assert.equal(remoteSrv.detour, '🚀 节点选择');
    assert.equal(remoteSrv.domain_resolver, undefined);
    const remoteCfSrv = patched.dns.servers.find((s) => s.tag === 'dns-remote-cf');
    assert.equal(remoteCfSrv.type, 'https');
    assert.equal(remoteCfSrv.server, '1.1.1.1');
    assert.equal(remoteCfSrv.detour, '🚀 节点选择');
    assert.equal(remoteCfSrv.domain_resolver, undefined);

    // Direct DoH servers (1.12.12.12 + 223.5.5.5) direct, no bootstrap domain_resolver needed
    const directSrv = patched.dns.servers.find((s) => s.tag === 'dns-direct');
    assert.equal(directSrv.type, 'https');
    assert.equal(directSrv.server, '1.12.12.12');
    assert.equal(directSrv.detour, undefined);
    assert.equal(directSrv.domain_resolver, undefined);
    const directAliSrv = patched.dns.servers.find((s) => s.tag === 'dns-direct-ali');
    assert.equal(directAliSrv.type, 'https');
    assert.equal(directAliSrv.server, '223.5.5.5');
    assert.equal(directAliSrv.detour, undefined);

    // IPv4-only FakeIP enabled (no inet6_range)
    const fakeipSrv = patched.dns.servers.find((s) => s.tag === 'dns-fakeip');
    assert.equal(fakeipSrv.type, 'fakeip');
    assert.equal(fakeipSrv.inet4_range, '198.18.0.0/15');
    assert.equal(fakeipSrv.inet6_range, undefined);

    // Uses 1.12+ actions only (no 1.14-only evaluate/respond/race) and never mixes rule_set with domain matchers
    assert.ok(patched.dns.rules.every((r) => !['evaluate', 'respond', 'race'].includes(r.action)));
    assert.ok(
      patched.dns.rules.every((r) => !(r.rule_set && (r.domain || r.domain_suffix || r.domain_regex)))
    );
    // Top-level key order follows ACL4SSR_BypassCN_Base.yaml reading order
    assert.deepEqual(Object.keys(patched), ['experimental', 'inbounds', 'dns', 'outbounds', 'route']);
    // Private, connectivity-check/NTP, and STUN bypass FakeIP safely (STUN via dns-remote to avoid leak)
    const privateRsRule = patched.dns.rules.find(
      (r) => Array.isArray(r.rule_set) && r.rule_set.includes('geosite-private')
    );
    assert.equal(privateRsRule?.server, 'dns-local');
    const connRsRule = patched.dns.rules.find(
      (r) => Array.isArray(r.rule_set) && r.rule_set.includes('geosite-connectivity-check')
    );
    assert.equal(connRsRule?.server, 'dns-direct');
    const stunRule = patched.dns.rules.find(
      (r) => Array.isArray(r.domain_regex) && r.domain_regex.some((re) => re.includes('stun'))
    );
    assert.equal(stunRule?.server, 'dns-remote');
    assert.ok(patched.route.rule_set.some((r) => r.tag === 'geosite-private'));
    assert.ok(patched.route.rule_set.some((r) => r.tag === 'geosite-connectivity-check'));
    const aaaaIdx = patched.dns.rules.findIndex(
      (r) => r.action === 'predefined' && Array.isArray(r.query_type) && r.query_type.includes('AAAA') && !r.domain
    );
    const acFakeipIdx = patched.dns.rules.findIndex(
      (r) =>
        Array.isArray(r.rule_set) &&
        r.rule_set.includes('geosite-category-anticensorship') &&
        r.server === 'dns-fakeip'
    );
    const cnRuleIdx = patched.dns.rules.findIndex(
      (r) => Array.isArray(r.rule_set) && r.rule_set.includes('geosite-cn')
    );
    const fallbackFakeipIdx = patched.dns.rules.findIndex(
      (r) =>
        Array.isArray(r.query_type) &&
        r.query_type.includes('A') &&
        r.server === 'dns-fakeip' &&
        !r.rule_set &&
        !r.domain_suffix &&
        !r.clash_mode
    );
    assert.ok(aaaaIdx !== -1 && acFakeipIdx !== -1 && cnRuleIdx !== -1 && fallbackFakeipIdx !== -1);
    assert.ok(aaaaIdx < acFakeipIdx && acFakeipIdx < cnRuleIdx && cnRuleIdx < fallbackFakeipIdx);
    assert.equal(patched.dns.rules[cnRuleIdx].server, 'dns-direct');

    // Synthesized rule sets use MetaCubeX testingcf mirror
    const acRs = patched.route.rule_set.find((r) => r.tag === 'geosite-category-anticensorship');
    assert.ok(acRs.url.includes('testingcf.jsdelivr.net/gh/MetaCubeX/meta-rules-dat@sing/geo/geosite/category-anticensorship.srs'));
    assert.equal(acRs.download_detour, '🚀 节点选择');
    // Google CN rule covers full googleapis.cn suffix
    assert.ok(
      patched.dns.rules.some(
        (r) =>
          Array.isArray(r.domain_suffix) &&
          r.domain_suffix.includes('googleapis.cn') &&
          r.server === 'dns-remote'
      )
    );

    // TUN sniff & hijack-dns ensured (no eager resolve rule -> AsIs domain handling)
    assert.equal(patched.route.rules[0].action, 'sniff');
    assert.equal(patched.route.rules[1].action, 'hijack-dns');
    assert.ok(!patched.route.rules.some((r) => r.action === 'resolve'));
    // Idempotent
    assert.equal(patchSingboxConfig(patchedStr), patchedStr);

    // Incomplete legacy DNS (no fakeip) is replaced cleanly without leaking unused rule_sets
    const incomplete = {
      outbounds: [{ type: 'selector', tag: 'PROXY', outbounds: ['DIRECT'] }],
      dns: {
        servers: [{ tag: 'dns-direct', type: 'https', server: '223.5.5.5' }],
        rules: [{ geosite: ['unused-old'], server: 'dns-direct' }],
      },
    };
    const patchedIncomplete = JSON.parse(patchSingboxConfig(JSON.stringify(incomplete)));
    assert.equal(patchedIncomplete.dns.final, 'dns-remote');
    assert.ok(patchedIncomplete.dns.servers.some((s) => s.type === 'fakeip'));
    assert.ok(!patchedIncomplete.route.rule_set.some((r) => r.tag === 'geosite-unused-old'));

    // Neutral-tagged remote DoH server (8.8.8.8) with detour DIRECT is routed via PROXY
    const neutralRemote = {
      outbounds: [{ type: 'selector', tag: 'PROXY', outbounds: ['DIRECT'] }],
      dns: {
        servers: [
          { tag: 'my-doh', type: 'https', server: '8.8.8.8', detour: 'DIRECT' },
          { tag: 'dns-direct', type: 'https', server: '223.5.5.5' },
          { tag: 'dns-fakeip', type: 'fakeip', inet4_range: '198.18.0.0/15' },
        ],
      },
    };
    const patchedNeutral = JSON.parse(patchSingboxConfig(JSON.stringify(neutralRemote)));
    assert.equal(patchedNeutral.dns.servers.find((s) => s.tag === 'my-doh').detour, 'PROXY');
    assert.equal(patchedNeutral.dns.final, 'my-doh');

    // Does not misclassify unrelated server tags containing "ali" (e.g. alias-remote) as domestic DNS
    const aliasRemote = {
      outbounds: [{ type: 'selector', tag: 'PROXY', outbounds: ['DIRECT'] }],
      dns: {
        servers: [
          { tag: 'alias-remote', type: 'https', server: '8.8.8.8', detour: 'PROXY' },
          { tag: 'dns-direct', type: 'https', server: '223.5.5.5' },
          { tag: 'dns-fakeip', type: 'fakeip', inet4_range: '198.18.0.0/15', inet6_range: 'fc00::/18' },
        ],
      },
    };
    const patchedAlias = JSON.parse(patchSingboxConfig(JSON.stringify(aliasRemote)));
    assert.equal(patchedAlias.dns.final, 'alias-remote');
    assert.deepEqual(patchedAlias.route.default_domain_resolver, {
      server: 'dns-direct',
      strategy: 'prefer_ipv4',
    });
    assert.equal(
      patchedAlias.dns.servers.find((s) => s.type === 'fakeip').inet6_range,
      undefined
    );

    // Lowercase empty direct outbound is stripped/re-routed, custom direct outbound is preserved,
    // 1.1.1.10 is not misclassified as 1.1.1.1, and conditional AAAA rule does not suppress global AAAA guard
    const edgeSb = {
      ntp: { enabled: true, server: 'time.apple.com', detour: 'direct' },
      outbounds: [
        { type: 'selector', tag: 'PROXY', outbounds: ['direct'] },
        { type: 'direct', tag: 'direct' },
        { type: 'direct', tag: 'DIRECT', bind_interface: 'eth0' },
      ],
      dns: {
        servers: [
          { tag: 'dns-remote', type: 'https', server: '1.1.1.1', detour: 'direct' },
          { tag: 'dns-custom-ip', type: 'udp', server: '1.1.1.10', detour: 'DIRECT' },
          { tag: 'dns-direct', type: 'https', server: '223.5.5.5', detour: 'DIRECT' },
          { tag: 'dns-fakeip', type: 'fakeip', inet4_range: '198.18.0.0/15' },
        ],
        rules: [
          { domain_regex: ['^example\\.com$'], query_type: ['AAAA'], action: 'predefined', rcode: 'NOERROR' },
        ],
      },
    };
    const patchedEdge = JSON.parse(patchSingboxConfig(JSON.stringify(edgeSb)));
    assert.equal(patchedEdge.ntp.detour, undefined);
    assert.equal(patchedEdge.dns.servers.find((s) => s.tag === 'dns-remote').detour, 'PROXY');
    assert.equal(patchedEdge.dns.servers.find((s) => s.tag === 'dns-custom-ip').detour, 'DIRECT');
    assert.equal(patchedEdge.dns.servers.find((s) => s.tag === 'dns-direct').detour, 'DIRECT');
    assert.ok(
      patchedEdge.dns.rules.some(
        (r) =>
          r.action === 'predefined' &&
          Array.isArray(r.query_type) &&
          r.query_type.includes('AAAA') &&
          !r.domain_regex &&
          !r.domain &&
          !r.rule_set
      )
    );

    // UTF-8 BOM JSON and inet6-only fakeip server are repaired safely (no empty fakeip server left)
    const danglingFinalSb = {
      outbounds: [{ type: 'selector', tag: 'PROXY', outbounds: ['DIRECT'] }],
      dns: {
        final: 'dns_block',
        servers: [
          { tag: 'dns_block', address: 'rcode://refused' },
          { tag: 'dns-remote', type: 'https', server: '8.8.8.8', detour: 'PROXY' },
          { tag: 'dns-direct', type: 'https', server: '223.5.5.5' },
          { tag: 'dns-fakeip', type: 'fakeip', inet4_range: '198.18.0.0/15' },
        ],
        rules: [],
      },
    };
    const patchedDanglingFinal = JSON.parse(patchSingboxConfig(JSON.stringify(danglingFinalSb)));
    assert.equal(patchedDanglingFinal.dns.final, 'dns-remote');

    const v6OnlyFakeip = {
      outbounds: [{ type: 'selector', tag: 'PROXY', outbounds: ['DIRECT'] }],
      dns: {
        servers: [
          { tag: 'dns-remote', type: 'https', server: '8.8.8.8', detour: 'PROXY' },
          { tag: 'dns-direct', type: 'https', server: '223.5.5.5' },
          { tag: 'dns-fakeip', type: 'fakeip', inet6_range: 'fc00::/18' },
        ],
      },
    };
    const patchedBom = JSON.parse(patchSingboxConfig('\uFEFF' + JSON.stringify(v6OnlyFakeip)));
    const repairedFakeip = patchedBom.dns.servers.find((s) => s.type === 'fakeip');
    assert.equal(repairedFakeip.inet6_range, undefined);
    assert.equal(repairedFakeip.inet4_range, '198.18.0.0/15');
  });

  it('generates valid QR matrix & SVG', () => {
    const shortSvg = generateQRSvg('https://sub.example.com/tok/auto');
    assert.ok(shortSvg.includes('<svg'));
    const mat = generateQRMatrix('https://sub.example.com/tok/sing-box');
    assert.ok(mat.length >= 21);
    assert.equal(mat[0][0], 1);
    assert.equal(mat[1][1], 0);
    assert.equal(mat[3][3], 1);
  });
});

describe('Worker integration tests (AGH / Argo-Hub)', () => {
  const mockRaw = [
    SAMPLE_VLESS_WS,
    SAMPLE_VLESS_XHTTP,
    SAMPLE_TROJAN_WS,
    SAMPLE_VMESS_WS,
    SAMPLE_SS_WS,
  ].join('\n');

  const mockIps = [
    '# Preferred list',
    '104.16.1.1:443#US',
    '104.16.1.2:24433#HIGH-PORT',
    '2606:4700::1#V6',
    'cf1.example.com:2053#CF1',
    'cf2.example.com:8443#CF2',
    'cf3.example.com:8080#NON-CF-PORT',
  ].join('\n');

  const mockDomains = ['d1.example.org', 'd2.example.org'].join('\n');

  let lastSubconverterRequest = '';
  const mockFetch = async (input) => {
    const urlStr = typeof input === 'string' ? input : input.url;
    if (urlStr === 'https://origin.example.com/nodes-source') {
      return new Response(mockRaw, { status: 200 });
    }
    if (urlStr === 'https://origin.example.com/bad-html') {
      return new Response('<!doctype html><html><body>Not nodes</body></html>', { status: 200 });
    }
    if (urlStr === 'https://origin.example.com/bad-yaml') {
      return new Response('proxies:\n  - name: demo\n', { status: 200 });
    }
    if (urlStr === 'https://origin.example.com/ips.txt') {
      return new Response(mockIps, { status: 200 });
    }
    if (urlStr === 'https://origin.example.com/domains.txt') {
      return new Response(mockDomains, { status: 200 });
    }
    if (urlStr === 'https://api.v1.mk/version') {
      return new Response('down', { status: 503 });
    }
    if (urlStr === 'https://url.v1.mk/version') {
      return new Response('subconverter v0.9.0 backend', { status: 200 });
    }
    if (urlStr.startsWith('https://url.v1.mk/sub?')) {
      lastSubconverterRequest = urlStr;
      const u = new URL(urlStr);
      if (u.searchParams.get('target') === 'clash') {
        return new Response('mode: Rule\nproxies:\n  - name: test\n', { status: 200 });
      }
      if (u.searchParams.get('target') === 'singbox') {
        return new Response(JSON.stringify({ outbounds: [{ tag: 'test' }] }), { status: 200 });
      }
    }
    return new Response('Not Found', { status: 404 });
  };

  const handle = createWorkerHandler({ fetchImpl: mockFetch });

  it('shows locked Status HTML UI (Config & Subs disabled) when KEY and/or KV are missing', async () => {
    // Missing both
    const resBoth = await handle(new Request('https://worker.test/'), {});
    assert.equal(resBoth.status, 503);
    assert.ok((resBoth.headers.get('Content-Type') || '').includes('text/html'));
    const htmlBoth = await resBoth.text();
    assert.ok(htmlBoth.includes('<title>AGH Subscription</title>'));
    assert.ok(htmlBoth.includes('"startupLocked":true'));
    assert.ok(htmlBoth.includes('"missingKey":true'));
    assert.ok(htmlBoth.includes('"missingKv":true'));
    assert.ok(htmlBoth.includes('class="nav-item disabled" aria-disabled="true" tabindex="-1" data-view="config"'));
    assert.ok(htmlBoth.includes('class="nav-item disabled" aria-disabled="true" tabindex="-1" data-view="subscriptions"'));
    assert.ok(htmlBoth.includes('data:image/png;base64,'));

    // Missing KEY only (KV bound)
    const resNoKey = await handle(new Request('https://worker.test/'), { KV: createMockKV() });
    assert.equal(resNoKey.status, 503);
    const htmlNoKey = await resNoKey.text();
    assert.ok(htmlNoKey.includes('"startupLocked":true'));
    assert.ok(htmlNoKey.includes('"missingKey":true'));
    assert.ok(htmlNoKey.includes('"missingKv":false'));

    // Missing KV only (KEY set — must NOT leak KEY!)
    const secret = 'super-secret-token-xyz';
    const resNoKv = await handle(
      new Request(`https://worker.test/${secret}/`),
      { KEY: secret }
    );
    assert.equal(resNoKv.status, 503);
    const htmlNoKv = await resNoKv.text();
    assert.ok(htmlNoKv.includes('"startupLocked":true'));
    assert.ok(htmlNoKv.includes('"missingKey":false'));
    assert.ok(htmlNoKv.includes('"missingKv":true'));
    assert.ok(!htmlNoKv.includes(secret));
    assert.ok(htmlNoKv.includes('class="nav-item disabled" aria-disabled="true" tabindex="-1" data-view="config"'));
    assert.ok(htmlNoKv.includes('class="nav-item disabled" aria-disabled="true" tabindex="-1" data-view="subscriptions"'));

    // JSON clients get 503 JSON error
    const jsonRes = await handle(
      new Request('https://worker.test/api/meta', {
        headers: { Accept: 'application/json' },
      }),
      { KEY: secret }
    );
    assert.equal(jsonRes.status, 503);
    const jsonBody = await jsonRes.json();
    assert.equal(jsonBody.ok, false);
    assert.equal(jsonBody.startupLocked, true);
    assert.equal(jsonBody.missingKv, true);
  });

  it('locks Subs and defaults to Status until RAW_NODE_URL and PREFERRED_IP_URL are configured', async () => {
    const kv = createMockKV();
    const env = { KEY: 's3cr3t-t0k3n', KV: kv };

    // Panel HTML: Config enabled, Subs disabled/grayed out, default Status
    const htmlRes = await handle(new Request('https://worker.test/s3cr3t-t0k3n/'), env);
    assert.equal(htmlRes.status, 200);
    const html = await htmlRes.text();
    assert.ok(html.includes('"startupLocked":false'));
    assert.ok(html.includes('"subsUnlocked":false'));
    assert.ok(html.includes('"qrSvgs":{}'));
    assert.ok(html.includes('"missingRawNodeUrl":true'));
    assert.ok(html.includes('"missingPreferredIpUrl":true'));
    assert.ok(html.includes('href="#config" data-view="config"'));
    assert.ok(html.includes('class="nav-item disabled" aria-disabled="true" tabindex="-1" data-view="subscriptions"'));
    // Must not eagerly request auto-qr.svg while locked
    assert.ok(!html.includes('src="auto-qr.svg"'));

    // Subscription routes & QR blocked until both required URLs are set
    for (const p of ['raw', 'base64', 'clash', 'sing-box', 'auto', 'auto-qr.svg']) {
      const subRes = await handle(new Request(`https://worker.test/s3cr3t-t0k3n/${p}`), env);
      assert.equal(subRes.status, 400, `Expected 400 for locked /${p}`);
    }

    // Setting only RAW_NODE_URL still keeps Subs locked
    await kv.put(
      'config.json',
      JSON.stringify({ rawNodeUrl: 'https://origin.example.com/nodes-source' })
    );
    const partialRes = await handle(new Request('https://worker.test/s3cr3t-t0k3n/api/config'), env);
    const partialData = await partialRes.json();
    assert.equal(partialData.missingRawNodeUrl, false);
    assert.equal(partialData.missingPreferredIpUrl, true);
    assert.equal(partialData.subsUnlocked, false);

    // Setting both unlocks Subs
    await kv.put(
      'config.json',
      JSON.stringify({
        rawNodeUrl: 'https://origin.example.com/nodes-source',
        preferredIpUrl: 'https://origin.example.com/ips.txt',
      })
    );
    const unlockedHtml = await (
      await handle(new Request('https://worker.test/s3cr3t-t0k3n/'), env)
    ).text();
    assert.ok(unlockedHtml.includes('"subsUnlocked":true'));
    assert.ok(unlockedHtml.includes('href="#subscriptions" data-view="subscriptions"'));
    // Hero QR thumbnail was removed; per-row QR buttons & /auto-qr.svg endpoint stay active
    assert.ok(!unlockedHtml.includes('id="hero-qr-btn"'));
    assert.ok(!unlockedHtml.includes('id="hero-qr-img"'));
    const qrRes = await handle(new Request('https://worker.test/s3cr3t-t0k3n/auto-qr.svg'), env);
    assert.equal(qrRes.status, 200);
    assert.equal(qrRes.headers.get('Cache-Control'), 'private, max-age=3600');
    assert.ok((await qrRes.text()).includes('<svg'));
    // Unlocked HTML pre-renders all 5 QR SVGs for zero-latency modal display
    for (const r of ['raw', 'auto', 'base64', 'clash', 'sing-box']) {
      assert.ok(unlockedHtml.includes(`"${r}":"\\u003c?xml`), `Expected pre-rendered QR for ${r}`);
    }
  });

  it('serves EdgeTunnel Nginx disguise for root, /favicon.ico, and wrong key when KEY and KV are set', async () => {
    const env = { KEY: 's3cr3t-t0k3n', KV: createMockKV() };
    for (const p of ['/', '/favicon.ico', '/wrong/raw']) {
      const res = await handle(new Request(`https://worker.test${p}`), env);
      assert.equal(res.status, 404);
      const text = await res.text();
      assert.ok(text.includes('Welcome to nginx!'));
      assert.ok(!text.includes('Argo-Hub'));
    }
  });

  it('saves, reads, and resets config in KV and rejects saving without KV binding', async () => {
    const noKvEnv = { KEY: 'tok' };
    const noKvRes = await handle(
      new Request('https://worker.test/tok/api/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subName: 'Test' }),
      }),
      noKvEnv
    );
    assert.equal(noKvRes.status, 503);

    const kv = createMockKV();
    const env = { KEY: 'tok', KV: kv };

    // Save config (no /raw suffix required!)
    const saveRes = await handle(
      new Request('https://worker.test/tok/api/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rawNodeUrl: 'https://origin.example.com/nodes-source',
          preferredIpUrl: 'https://origin.example.com/ips.txt',
          customHostSniUrl: 'https://origin.example.com/domains.txt',
          subConverterBackend: 'https://api.v1.mk',
          subName: 'AGH-KV-Sub',
        }),
      }),
      env
    );
    assert.equal(saveRes.status, 200);
    const saved = await saveRes.json();
    assert.equal(saved.ok, true);
    assert.equal(saved.saved, true);
    assert.equal(saved.kvBound, true);
    assert.equal(saved.subsUnlocked, true);
    assert.equal(saved.config.subName, 'AGH-KV-Sub');
    // Saving to KV must NOT trigger subconverter backend probing
    assert.equal(saved.backendCheck, undefined);

    // Saving with empty subConverterBackend persists empty string for auto-fastest selection
    const saveAutoRes = await handle(
      new Request('https://worker.test/tok/api/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rawNodeUrl: 'https://origin.example.com/nodes-source',
          preferredIpUrl: 'https://origin.example.com/ips.txt',
          subConverterBackend: '',
          subName: 'AGH-Auto-Sub',
        }),
      }),
      env
    );
    assert.equal(saveAutoRes.status, 200);
    const savedAuto = await saveAutoRes.json();
    assert.equal(savedAuto.config.subConverterBackend, '');
    assert.equal(savedAuto.backendCheck, undefined);

    // Read back from KV
    const getRes = await handle(new Request('https://worker.test/tok/api/config'), env);
    assert.equal(getRes.status, 200);
    const got = await getRes.json();
    assert.equal(got.config.rawNodeUrl, 'https://origin.example.com/nodes-source');
    assert.equal(got.subsUnlocked, true);

    // Reset KV
    const resetRes = await handle(
      new Request('https://worker.test/tok/api/config/reset', { method: 'POST' }),
      env
    );
    assert.equal(resetRes.status, 200);
    const resetData = await resetRes.json();
    assert.equal(resetData.kvHasConfig, false);
    assert.equal(resetData.subsUnlocked, false);
    assert.equal(resetData.config.subName, 'Argo-Hub');
  });

  it('serves inline responses by default and attachment on ?download=1, ignoring query overrides', async () => {
    const kv = createMockKV({
      'config.json': JSON.stringify({
        rawNodeUrl: 'https://origin.example.com/nodes-source',
        preferredIpUrl: 'https://origin.example.com/ips.txt',
        customHostSniUrl: 'https://origin.example.com/domains.txt',
        subConverterBackend: 'https://api.v1.mk',
        subName: 'AGH-Test',
      }),
    });
    const env = { KEY: 's3cr3t-t0k3n', KV: kv };

    // Default /raw open -> inline (no attachment download!)
    const rawInline = await handle(
      new Request('https://worker.test/s3cr3t-t0k3n/raw?sub_name=ShouldIgnore'),
      env
    );
    assert.equal(rawInline.status, 200);
    assert.ok(rawInline.headers.get('Content-Disposition').startsWith('inline;'));
    assert.equal(
      base64DecodeUtf8(rawInline.headers.get('profile-title').replace(/^base64:/, '')),
      'AGH-Test'
    );
    const lines = (await rawInline.text()).trim().split('\n');
    // All 6 IPs kept including 24433 and 8080 (inspect decoded VMess JSON port if shuffled onto vmess)
    assert.equal(lines.length, 6);
    const hasPort = (port) =>
      lines.some((l) => {
        if (l.startsWith('vmess://')) {
          const obj = JSON.parse(base64DecodeUtf8(l.slice('vmess://'.length)));
          return String(obj.port) === String(port);
        }
        return l.includes(`:${port}`);
      });
    assert.ok(hasPort(24433));
    assert.ok(hasPort(8080));

    // Explicit ?download=1 -> attachment
    const rawDl = await handle(new Request('https://worker.test/s3cr3t-t0k3n/raw?download=1'), env);
    assert.equal(rawDl.status, 200);
    assert.ok(rawDl.headers.get('Content-Disposition').startsWith('attachment;'));

    // Browser navigation to /clash -> text/plain inline (prevents browser auto-download)
    const clashBrowser = await handle(
      new Request('https://worker.test/s3cr3t-t0k3n/clash', {
        headers: { Accept: 'text/html,application/xhtml+xml' },
      }),
      env
    );
    assert.equal(clashBrowser.status, 200);
    assert.ok(clashBrowser.headers.get('Content-Type').includes('text/plain'));
    assert.ok(clashBrowser.headers.get('Content-Disposition').startsWith('inline;'));
    assert.equal(clashBrowser.headers.get('X-Subconverter-Backend'), 'https://url.v1.mk');
    assert.equal(clashBrowser.headers.get('X-Subconverter-Fallback'), '1');
    assert.equal(new URL(lastSubconverterRequest).searchParams.get('udp'), 'true');
    assert.equal(new URL(lastSubconverterRequest).searchParams.get('expand'), 'true');
    assert.ok(!lastSubconverterRequest.includes(env.KEY));

    const clashBrowserText = await clashBrowser.text();
    assert.ok(clashBrowserText.includes('mode: rule'));
    assert.ok(/^dns:\n\s+enable: true/m.test(clashBrowserText));

    // Callback URL returns redacted nodes (no real UUID / domain / path leaked!)
    const cbUrl = new URL(lastSubconverterRequest).searchParams.get('url');
    assert.ok(cbUrl.includes('redact=1'));
    const cbRes = await handle(new Request(cbUrl), env);
    assert.equal(cbRes.status, 200);
    const cbText = await cbRes.text();
    assert.equal(cbText.trim().split('\n').length, 6);
    assert.ok(!cbText.includes('11111111-2222-4333-8444-555555555555'));
    assert.ok(!cbText.includes('agx-test.example.org'));
    assert.ok(!cbText.includes('d1.example.org'));

    // Non-browser client request to /clash -> text/yaml
    const clashClient = await handle(
      new Request('https://worker.test/s3cr3t-t0k3n/clash', {
        headers: { Accept: '*/*' },
      }),
      env
    );
    assert.ok(clashClient.headers.get('Content-Type').includes('text/yaml'));

    // Explicit download for /sing-box -> attachment application/json
    const sbDl = await handle(
      new Request('https://worker.test/s3cr3t-t0k3n/sing-box?download=1'),
      env
    );
    assert.equal(sbDl.status, 200);
    assert.ok(sbDl.headers.get('Content-Type').includes('application/json'));
    assert.ok(sbDl.headers.get('Content-Disposition').startsWith('attachment;'));
  });

  it('reports clear errors in /api/meta when RAW_NODE_URL content is not raw node URIs', async () => {
    const kv = createMockKV({
      'config.json': JSON.stringify({
        rawNodeUrl: 'https://origin.example.com/bad-html',
        preferredIpUrl: 'https://origin.example.com/ips.txt',
      }),
    });
    const env = { KEY: 's3cr3t-t0k3n', KV: kv };

    const metaRes = await handle(new Request('https://worker.test/s3cr3t-t0k3n/api/meta'), env);
    assert.equal(metaRes.status, 400);
    const meta = await metaRes.json();
    assert.equal(meta.ok, false);
    assert.ok(meta.error.includes('HTML'));
    assert.equal(meta.backendCheck.backend, 'https://url.v1.mk');

    await kv.put(
      'config.json',
      JSON.stringify({
        rawNodeUrl: 'https://origin.example.com/bad-yaml',
        preferredIpUrl: 'https://origin.example.com/ips.txt',
      })
    );
    const yamlRes = await handle(new Request('https://worker.test/s3cr3t-t0k3n/api/meta'), env);
    assert.equal(yamlRes.status, 400);
    assert.ok((await yamlRes.json()).error.includes('Clash YAML'));
  });

  it('filters vless+xhttp and falls back from MultiMode.ini when generating sing-box subscription', async () => {
    const kv = createMockKV({
      'config.json': JSON.stringify({
        rawNodeUrl: 'https://origin.example.com/nodes-source',
        preferredIpUrl: 'https://origin.example.com/ips.txt',
        customHostSniUrl: 'https://origin.example.com/domains.txt',
        subConverterBackend: 'https://api.v1.mk',
        subConverterConfig:
          'https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/refs/heads/master/Clash/config/ACL4SSR_Online_Mini_MultiMode.ini',
        subName: 'AGH-SB',
      }),
    });
    const env = { KEY: 'sb-tok', KV: kv };
    const seenUrls = [];
    const sbHandle = createWorkerHandler({
      fetchImpl: async (input) => {
        const urlStr = typeof input === 'string' ? input : input.url;
        if (urlStr === 'https://origin.example.com/nodes-source') {
          return new Response(mockRaw, { status: 200 });
        }
        if (urlStr === 'https://origin.example.com/ips.txt') {
          return new Response(mockIps, { status: 200 });
        }
        if (urlStr === 'https://origin.example.com/domains.txt') {
          return new Response(mockDomains, { status: 200 });
        }
        if (urlStr === 'https://api.v1.mk/version') {
          return new Response('subconverter v0.9.0', { status: 200 });
        }
        if (urlStr.startsWith('https://api.v1.mk/sub?')) {
          seenUrls.push(urlStr);
          const u = new URL(urlStr);
          const cfg = u.searchParams.get('config') || '';
          if (cfg.includes('ACL4SSR_Online_Mini_MultiMode.ini')) {
            return new Response(
              'target=singbox: proxy-group type has no equivalent selector or URLTest behavior.',
              { status: 400 }
            );
          }
          if (cfg.includes('ACL4SSR_Online_Mini.ini')) {
            return new Response(
              JSON.stringify({
                outbounds: [{ type: 'vless', tag: 'test-vl' }],
                route: { rules: [{ geoip: ['cn'], outbound: 'DIRECT' }] },
              }),
              { status: 200 }
            );
          }
        }
        return new Response('Not Found', { status: 404 });
      },
    });

    const res = await sbHandle(new Request('https://worker.test/sb-tok/sing-box'), env);
    assert.equal(res.status, 200);
    assert.equal(res.headers.get('X-Subconverter-Backend'), 'https://api.v1.mk');
    assert.equal(res.headers.get('X-Subconverter-Config-Fallback'), '1');
    assert.equal(seenUrls.length, 2);

    const sbJson = await res.json();
    assert.equal(sbJson.route.rules[0].geoip, undefined);
    assert.deepEqual(sbJson.route.rules[0].rule_set, ['geoip-cn']);
    assert.equal(sbJson.route.rules[0].action, 'route');
    assert.equal(sbJson.experimental.cache_file.enabled, true);

    // Callback URL must include target=singbox and exclude vless+xhttp nodes!
    const cbUrl = new URL(seenUrls[0]).searchParams.get('url');
    assert.ok(cbUrl.includes('target=singbox'));
    const cbRes = await sbHandle(new Request(cbUrl), env);
    assert.equal(cbRes.status, 200);
    const cbText = await cbRes.text();
    assert.ok(!cbText.includes('type=xhttp'));
    assert.equal(cbText.trim().split('\n').length, 6);
    assert.ok(cbText.includes('type=ws'));
    assert.ok(!cbText.includes('11111111-2222-4333-8444-555555555555'));

    // xhttp-only source must return HTTP 400 (not 502) on /sing-box
    const xhttpOnlyHandle = createWorkerHandler({
      fetchImpl: async (input) => {
        const urlStr = typeof input === 'string' ? input : input.url;
        if (urlStr === 'https://origin.example.com/nodes-source') {
          return new Response(SAMPLE_VLESS_XHTTP, { status: 200 });
        }
        if (urlStr === 'https://origin.example.com/ips.txt') {
          return new Response(mockIps, { status: 200 });
        }
        if (urlStr === 'https://origin.example.com/domains.txt') {
          return new Response(mockDomains, { status: 200 });
        }
        return new Response('Not Found', { status: 404 });
      },
    });
    const xhttpOnlyRes = await xhttpOnlyHandle(new Request('https://worker.test/sb-tok/sing-box'), env);
    assert.equal(xhttpOnlyRes.status, 400);
    assert.ok((await xhttpOnlyRes.text()).includes('不包含目标格式支持的节点'));
  });

  it('rejects HTTP 200 HTML Clash response and falls back to healthy backend', async () => {
    const kv = createMockKV({
      'config.json': JSON.stringify({
        rawNodeUrl: 'https://origin.example.com/nodes-source',
        preferredIpUrl: 'https://origin.example.com/ips.txt',
        subConverterBackend: 'https://api.v1.mk',
      }),
    });
    const env = { KEY: 'cl-tok', KV: kv };
    const clashHandle = createWorkerHandler({
      fetchImpl: async (input) => {
        const urlStr = typeof input === 'string' ? input : input.url;
        if (urlStr === 'https://origin.example.com/nodes-source') {
          return new Response(mockRaw, { status: 200 });
        }
        if (urlStr === 'https://origin.example.com/ips.txt') {
          return new Response(mockIps, { status: 200 });
        }
        if (urlStr === 'https://origin.example.com/domains.txt') {
          return new Response(mockDomains, { status: 200 });
        }
        if (urlStr.endsWith('/version')) {
          return new Response('subconverter v0.9.0', { status: 200 });
        }
        if (urlStr.startsWith('https://api.v1.mk/sub?')) {
          return new Response('<html><body>Bad Gateway</body></html>', { status: 200 });
        }
        if (urlStr.startsWith('https://url.v1.mk/sub?')) {
          return new Response('\uFEFFmode: Rule\nproxies:\n  - name: ok\n', { status: 200 });
        }
        return new Response('Not Found', { status: 404 });
      },
    });
    const res = await clashHandle(new Request('https://worker.test/cl-tok/clash'), env);
    assert.equal(res.status, 200);
    assert.equal(res.headers.get('X-Subconverter-Backend'), 'https://url.v1.mk');
    assert.equal(res.headers.get('X-Subconverter-Fallback'), '1');
    const body = await res.text();
    assert.ok(body.includes('mode: rule'));
    assert.ok(/^dns:\n\s+enable: true/m.test(body));

    // When all subconverter backends return invalid YAML, status must be 502 (not 400)
    const badAllHandle = createWorkerHandler({
      fetchImpl: async (input) => {
        const urlStr = typeof input === 'string' ? input : input.url;
        if (urlStr === 'https://origin.example.com/nodes-source') {
          return new Response(mockRaw, { status: 200 });
        }
        if (urlStr === 'https://origin.example.com/ips.txt') {
          return new Response(mockIps, { status: 200 });
        }
        if (urlStr.endsWith('/version')) {
          return new Response('subconverter v0.9.0', { status: 200 });
        }
        if (urlStr.includes('/sub?')) {
          return new Response('not yaml at all', { status: 200 });
        }
        return new Response('Not Found', { status: 404 });
      },
    });
    const badAllRes = await badAllHandle(new Request('https://worker.test/cl-tok/clash'), env);
    assert.equal(badAllRes.status, 502);
    assert.ok((await badAllRes.text()).includes('调用订阅转换后端全部失败'));
  });

  it('prevents subconverter recursion on /auto route', async () => {
    const kv = createMockKV({
      'config.json': JSON.stringify({
        rawNodeUrl: 'https://origin.example.com/nodes-source',
        preferredIpUrl: 'https://origin.example.com/ips.txt',
      }),
    });
    const env = { KEY: 'auto-tok', KV: kv };
    const res = await handle(
      new Request('https://worker.test/auto-tok/auto', {
        headers: {
          'User-Agent': 'Subconverter for clash v0.9.0',
          'subconverter-request': '1',
        },
      }),
      env
    );
    assert.equal(res.status, 200);
    const decoded = base64DecodeUtf8((await res.text()).trim());
    assert.ok(/^(vless|vmess|trojan|ss):\/\//m.test(decoded));
  });

  it('serves light/dark cube PNG icons, browser-scheme favicon, AGS/AGX layout, nav order (Status/Config/Subs), and removes redundant badges', async () => {
    const env = { KEY: 's3cr3t-t0k3n', KV: createMockKV() };
    const htmlRes = await handle(new Request('https://worker.test/s3cr3t-t0k3n/'), env);
    assert.equal(htmlRes.status, 200);
    assert.equal(htmlRes.headers.get('Referrer-Policy'), 'no-referrer');
    assert.equal(htmlRes.headers.get('X-Content-Type-Options'), 'nosniff');
    const html = await htmlRes.text();
    assert.ok(html.includes('<meta name="referrer" content="no-referrer">'));
    assert.ok(html.includes('<base href="/s3cr3t-t0k3n/">'));
    assert.ok(html.includes('<title>AGH Subscription</title>'));
    assert.ok(html.includes('<h1>Subscription</h1>'));
    assert.ok(html.includes('text-size-adjust:100%'));
    assert.ok(html.includes('"Segoe UI","PingFang SC"'));
    assert.ok(html.includes('id="brand-link" aria-label="AGH home" href="./"'));
    assert.ok(html.includes('location.reload()'));
    assert.ok(html.includes('id="config-form"'));
    assert.ok(html.includes('href="logo-light.png"'));
    assert.ok(html.includes('href="logo-dark.png"'));
    assert.ok(html.includes('prefers-color-scheme: dark'));
    assert.ok(html.includes('class="logo-light"'));
    assert.ok(html.includes('class="logo-dark"'));
    assert.ok(html.includes('href="raw?download=1"'));

    // Verify nav order: Status (1st) -> Config (2nd) -> Subs (3rd), plus repo & license links
    const idxStatus = html.indexOf('data-view="status"');
    const idxConfig = html.indexOf('data-view="config"');
    const idxSubs = html.indexOf('data-view="subscriptions"');
    assert.ok(idxStatus > 0 && idxConfig > idxStatus && idxSubs > idxConfig);
    assert.ok(html.includes('href="https://github.com/Fiatnorm/Argo-Hub"'));
    assert.ok(html.includes('>GitHub</span>'));
    assert.ok(html.includes('href="https://raw.githubusercontent.com/Fiatnorm/Argo-Hub/refs/heads/main/LICENSE"'));
    assert.ok(html.includes('>License</span>'));

    // Verify redundant badges/captions from screenshot 3 are removed
    assert.ok(!html.includes('class="brand-sub"'));
    assert.ok(!html.includes('id="subname-chip"'));
    assert.ok(!html.includes('id="kv-badge-subs"'));
    assert.ok(!html.includes('class="qr-caption"'));
    assert.ok(!html.includes('点击放大扫码'));

    // Verify new <...> Config icon is present
    assert.ok(html.includes('M7.5 6.5 2 12l5.5 5.5M16.5 6.5 22 12l-5.5 5.5'));

    // Verify user-friendly UI, English buttons/headers, no dev jargon, Size column, icon-only QR modal
    assert.ok(html.includes('href="https://dash.cloudflare.com/"'));
    assert.ok(html.includes('>Open Cloudflare ↗</a>'));
    assert.ok(html.includes('>Go to Config</button>'));
    assert.ok(html.includes('>Check again</button>'));
    assert.ok(html.includes('>Save</button>'));
    assert.ok(html.includes('>Reset</button>'));
    assert.ok(!html.includes('check-backend-btn'));
    assert.ok(!html.includes('config.json'));
    assert.ok(!html.includes('不再支持 URL 临时参数覆写'));
    assert.ok(html.includes('placeholder="https://api.v1.mk or https://url.v1.mk"'));
    assert.ok(html.includes('<span>Size</span>'));
    assert.ok(!html.includes('<span>Description</span>'));
    assert.ok(html.includes('data-size-for="auto">By client</span>'));
    assert.ok(html.includes("lockedLabel: '锁定'"));
    assert.ok(html.includes("lockedLabel: 'Locked'"));
    assert.ok(html.includes("tileTokenKv: 'KEY · KV'"));
    assert.ok(!html.includes('ACCESS_TOKEN'));
    assert.ok(html.includes('id="qr-modal-copy" title="Copy" aria-label="Copy"'));
    assert.ok(html.includes('id="qr-modal-close" title="Close" aria-label="Close"'));
    // Hero banner & Config helper hints removed; optional badges, healthy chip, AGX/AGS protocol format & button size added
    assert.ok(!html.includes('class="hero"'));
    assert.ok(!html.includes('data-i18n="configIntro"'));
    assert.ok(!html.includes('data-i18n="rawHint"'));
    assert.ok(html.includes('data-i18n="optionalTag"'));
    assert.ok(html.includes("readyChip: '运行正常'"));
    assert.ok(html.includes("label: 'Converter'"));
    assert.ok(html.includes("['vless+xhttp', 'XHTTP']"));
    assert.ok(!html.includes('id="save-state"'));
    assert.ok(html.includes("['Config', 'api/config']"));
    assert.ok(!html.includes("['Icon', 'favicon.png']"));
    assert.ok(html.includes('outputProtocolCounts'));
    assert.ok(html.includes("totalLabel: '∑ {n}'"));
    assert.ok(html.includes("outProtoStr + ' · ' + tr('totalLabel').replace('{n}', String(meta.outputNodeCount))"));
    assert.ok(!html.includes('.meta-tile .meta-sum'));
    assert.ok(html.includes('80px 84px 84px 112px'));
    assert.ok(html.includes('min-height:40px;aspect-ratio:1;padding:0;gap:0;border-radius:50%'));
    assert.ok(html.includes('min-height:44px;aspect-ratio:1;padding:0;gap:0;border-radius:50%'));
    assert.ok(!html.includes('unlockedLabel'));
    assert.ok(!html.includes('AGH 订阅中心'));
    assert.ok(!html.includes('ARGO-HUB'));
    assert.ok(html.includes('VLESS · VMess · Trojan · XHTTP · SS'));
    assert.ok(html.includes("type === 'reload'"));
    assert.ok(html.includes('fetchWithTimeout'));
    assert.ok(html.includes('formatProbeError'));
    assert.ok(html.includes('lastStatusSnapshot'));
    assert.ok(html.includes("e.key === 'Escape'"));
    assert.ok(!html.includes('sizeCache'));

    for (const iconPath of ['favicon.png', 'favicon.ico', 'logo.png', 'logo-light.png']) {
      const iconRes = await handle(
        new Request(`https://worker.test/s3cr3t-t0k3n/${iconPath}`),
        env
      );
      assert.equal(iconRes.status, 200);
      assert.equal(iconRes.headers.get('Content-Type'), 'image/png');
      const buf = new Uint8Array(await iconRes.arrayBuffer());
      // PNG magic bytes: 0x89 0x50 0x4E 0x47
      assert.equal(buf[0], 0x89);
      assert.equal(buf[1], 0x50);
      assert.equal(buf[2], 0x4e);
      assert.equal(buf[3], 0x47);
      // Matches the uploaded light 160x160 cube PNG (5530 bytes)
      assert.equal(buf.length, 5530);
    }

    for (const darkPath of ['favicon-dark.png', 'logo-dark.png']) {
      const iconRes = await handle(
        new Request(`https://worker.test/s3cr3t-t0k3n/${darkPath}`),
        env
      );
      assert.equal(iconRes.status, 200);
      assert.equal(iconRes.headers.get('Content-Type'), 'image/png');
      const buf = new Uint8Array(await iconRes.arrayBuffer());
      assert.equal(buf[0], 0x89);
      assert.equal(buf[1], 0x50);
      assert.equal(buf[2], 0x4e);
      assert.equal(buf[3], 0x47);
      // Matches the uploaded dark 160x160 cube PNG (5415 bytes)
      assert.equal(buf.length, 5415);
    }
  });

  it('exposes unified defaults, env fallback on empty optional fields, and slash-containing KEY auth', async () => {
    const cfg = resolveConfig({ KEY: 'x' });
    assert.equal(cfg.subName, 'Argo-Hub');
    assert.equal(DEFAULTS.SUB_NAME, 'Argo-Hub');
    assert.deepEqual(DEFAULT_SUB_CONVERTER_BACKENDS, [
      'https://api.v1.mk',
      'https://url.v1.mk',
    ]);

    // Empty optional subName / subConverterConfig stay empty in KV so env defaults remain active
    const validated = validateConfigPayload({
      rawNodeUrl: 'https://origin.example.com/nodes-source',
      preferredIpUrl: 'https://origin.example.com/ips.txt',
      subConverterConfig: '',
      subName: '',
    });
    assert.equal(validated.subName, '');
    assert.equal(validated.subConverterConfig, '');
    const withEnv = resolveConfig(
      { KEY: 'x', SUB_NAME: 'EnvSub', SUB_CONVERTER_CONFIG: 'https://cfg.example.com/a.ini' },
      validated
    );
    assert.equal(withEnv.subName, 'EnvSub');
    assert.equal(withEnv.subConverterConfig, 'https://cfg.example.com/a.ini');

    // Multi-segment KEY containing '/' authenticates cleanly and redirects missing trailing slash
    const slashEnv = { KEY: 'team/secret-key', KV: createMockKV() };
    const redir = await handle(new Request('https://worker.test/team/secret-key'), slashEnv);
    assert.equal(redir.status, 302);
    assert.equal(redir.headers.get('Location'), 'https://worker.test/team/secret-key/');
    const okRes = await handle(new Request('https://worker.test/team/secret-key/'), slashEnv);
    assert.equal(okRes.status, 200);
    const badRes = await handle(new Request('https://worker.test/team/secret-key-extra/'), slashEnv);
    assert.equal(badRes.status, 404);
  });
});
