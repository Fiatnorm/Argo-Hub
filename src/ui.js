/**
 * Argo-Hub (AGH) Subscription Center UI
 * - Material 3 layout aligned with AGX & AGS
 * - Startup-locked Status view (KEY + KV required)
 * - Setup-required Status view (Node Source + Preferred IPs required to unlock Subs)
 * - EdgeTunnel-style Nginx disguise page
 */

import {
  APP_ICON_DARK_DATA_URI,
  APP_ICON_LIGHT_DATA_URI,
} from './assets.js';
import { DEFAULTS } from './config.js';

/**
 * EdgeTunnel-style Nginx welcome page for unauthorized / unmatched routes.
 */
export function renderNginxDisguise() {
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
 * }} [options]
 */
export function renderSubscriptionPanel({
  basePath = '/',
  config = {},
  startupLocked = undefined,
  missingKey = false,
  missingKv = false,
  missingRawNodeUrl = false,
  missingPreferredIpUrl = false,
  subsUnlocked = undefined,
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
    : effectiveSubsUnlocked
      ? 'href="#subscriptions"'
      : 'href="#status"';

  return `<!doctype html>
<html lang="zh"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light dark">
<meta name="referrer" content="no-referrer">
${effectiveStartupLocked ? '' : `<base href="${safeBasePath}">`}
<title>AGH 订阅中心</title>
<link rel="icon" type="image/png" media="(prefers-color-scheme: light)" href="${lightIconHref}">
<link rel="icon" type="image/png" media="(prefers-color-scheme: dark)" href="${darkIconHref}">
<link rel="icon" id="dynamic-favicon" type="image/png" href="${lightIconHref}">
<link rel="shortcut icon" id="dynamic-shortcut-icon" type="image/png" href="${lightIconHref}">
<link rel="apple-touch-icon" href="${lightIconHref}">
<script>try{const bt=window.matchMedia('(prefers-color-scheme: dark)'),l=${safeJsonForScript(lightIconHref)},d=${safeJsonForScript(darkIconHref)},uf=()=>{const h=bt.matches?d:l;const f=document.getElementById('dynamic-favicon');const s=document.getElementById('dynamic-shortcut-icon');if(f)f.href=h;if(s)s.href=h};uf();if(bt.addEventListener)bt.addEventListener('change',uf);else if(bt.addListener)bt.addListener(uf)}catch{}try{const theme=localStorage.getItem('agh-theme');if(theme==='dark'||theme==='light')document.documentElement.dataset.theme=theme;else if(window.matchMedia('(prefers-color-scheme:dark)').matches)document.documentElement.dataset.theme='dark'}catch{}</script>
<style>
:root{color-scheme:light;font-family:"Roboto Flex",Roboto,"Noto Sans SC","Microsoft YaHei",sans-serif;--surface:#fefbff;--low:#f8f1f6;--high:#f2ecee;--ink:#1c1b1d;--muted:#4d4256;--outline:#e8e0e8;--primary:#6442d6;--container:#e8def8;--on-container:#340098;--on-primary:#fff;--success:#d5efde;--on-success:#174c32;--error:#ffdad6;--on-error:#93000a;--warn:#fff0c2;--on-warn:#6b4400;--info:#dbe9ff;--on-info:#0b3b75}
:root[data-theme="dark"]{color-scheme:dark;--surface:#141218;--low:#1d1b20;--high:#2b2930;--ink:#e6e0e9;--muted:#cac4d0;--outline:#49454f;--primary:#d0bcff;--container:#4f378b;--on-container:#eaddff;--on-primary:#381e72;--success:#174c32;--on-success:#b8f2ce;--error:#7a1f1f;--on-error:#ffdad6;--warn:#533b00;--on-warn:#ffe082;--info:#1b385f;--on-info:#bdd9ff}
*{box-sizing:border-box}
body{margin:0;min-height:100dvh;background:var(--surface);color:var(--ink);font-size:15px;line-height:1.5;overflow-y:auto}
a{color:inherit;text-decoration:none}
button,input{font:inherit}
button{cursor:pointer}
a:focus-visible,button:focus-visible,input:focus-visible{outline:3px solid var(--primary);outline-offset:2px}
[hidden]{display:none!important}
.topbar{position:sticky;top:0;z-index:5;height:64px;display:flex;align-items:center;justify-content:space-between;padding:0 24px;background:var(--low);border-bottom:1px solid var(--outline)}
.brand{display:flex;gap:12px;align-items:center;font-size:22px;font-weight:700}
.brand[aria-disabled="true"]{cursor:default}
.brand img{width:40px;height:40px;flex:none;display:block}
.brand .logo-dark,:root[data-theme="dark"] .brand .logo-light{display:none}
:root[data-theme="dark"] .brand .logo-dark{display:block}
.topbar-actions{display:flex;align-items:center;gap:12px}
.chip{padding:8px 16px;border-radius:999px;background:var(--container);color:var(--on-container);font-size:13.5px;font-weight:750;white-space:nowrap}
.chip.ok{background:var(--success);color:var(--on-success)}
.chip.warn{background:var(--warn);color:var(--on-warn)}
.chip.error{background:var(--error);color:var(--on-error)}
.chip.info{background:var(--info);color:var(--on-info)}
.rail{position:fixed;inset:64px auto 0 0;width:88px;padding:12px 8px;background:var(--low);border-right:1px solid var(--outline);display:flex;flex-direction:column;gap:8px;z-index:4}
.nav-item{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;min-height:66px;border-radius:22px;color:var(--muted);font-size:13px;font-weight:700;border:0;background:transparent;transition:background .18s,color .18s,opacity .18s,transform .18s}
.nav-item.active{background:var(--container);color:var(--on-container)}
.nav-item:hover:not(.disabled){background:var(--high)}
.nav-item.active:hover{background:var(--container)}
.nav-item.disabled{opacity:.4;color:var(--muted);filter:grayscale(1);cursor:not-allowed;pointer-events:none}
.nav-item.bottom{margin-top:auto}
svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.shell{margin-left:88px;min-height:calc(100dvh - 64px);padding:24px;display:grid;place-items:center}
main{width:min(1120px,100%);min-height:0;display:flex;flex-direction:column;justify-content:center;gap:18px}
.view{min-height:0;animation:appear .24s ease-out}
.page-header{display:flex;justify-content:space-between;align-items:end;gap:16px;margin-bottom:18px;flex-wrap:wrap}
.eyebrow{margin:0 0 6px;color:var(--primary);font-size:13px;font-weight:800;letter-spacing:.12em}
h1{margin:0;font-size:clamp(32px,4vw,46px);font-weight:520;line-height:1.1;letter-spacing:-.035em}
h2{font-size:21px;font-weight:600;margin:0 0 8px}
p{margin:0}
.button,.download{display:inline-flex;align-items:center;justify-content:center;gap:7px;min-height:44px;padding:0 20px;border:0;border-radius:999px;background:var(--primary);color:var(--on-primary);font-size:14px;font-weight:750;transition:background .18s,transform .18s,filter .18s}
.button.secondary{background:var(--low);color:var(--on-container);border:1px solid var(--outline)}
.download{font-size:14px;background:var(--container);color:var(--on-container);min-width:44px}
.button:hover:not(:disabled),.download:hover,.theme-toggle:hover,.icon-btn:hover:not(:disabled){filter:brightness(.96);transform:translateY(-1px)}
.button:active:not(:disabled),.download:active,.theme-toggle:active,.icon-btn:active:not(:disabled){transform:scale(.97)}
.button:disabled,.download:disabled{opacity:.55;cursor:not-allowed;transform:none}
.files{overflow:hidden;border:1px solid var(--outline);border-radius:26px;background:var(--low)}
.row{display:grid;grid-template-columns:repeat(3,minmax(0,1fr)) repeat(4,112px);align-items:center;gap:14px;padding:0 22px;min-height:68px}
.row+.row{border-top:1px solid var(--outline)}
.row:not(.head){transition:background .18s}
.row:not(.head):hover{background:var(--high)}
.head{min-height:48px;background:var(--high);color:var(--primary);font-size:15px;font-weight:800}
.row>*{text-align:center;justify-self:center}
.file-cell{justify-self:stretch;min-width:0}
.file{display:grid;grid-template-columns:36px minmax(0,1fr);align-items:center;gap:10px;width:128px;max-width:100%;margin:auto;padding:0;font-size:17px;font-weight:680;text-align:left;white-space:nowrap}
.file-icon{display:grid;place-items:center;width:36px;height:36px;border-radius:11px;background:var(--container);color:var(--on-container)}
.file-icon svg{width:19px;height:19px}
.format,.size{font-size:14.5px;color:var(--muted);font-variant-numeric:tabular-nums}
.row .download{width:112px;height:44px;padding:0 10px;flex-shrink:0}
.download svg{width:18px;height:18px;flex:none}
.download-label{white-space:nowrap}
.action-head svg{display:none}
.theme-toggle{width:44px;height:44px;padding:0;display:grid;place-items:center;border:0;border-radius:50%;background:var(--container);color:var(--on-container);transition:background .18s,transform .18s,filter .18s}
.theme-toggle .sun{display:none}
:root[data-theme="dark"] .theme-toggle .sun{display:block}
:root[data-theme="dark"] .theme-toggle .moon{display:none}
.notice-bar{padding:14px 20px;border-radius:18px;background:var(--warn);color:var(--on-warn);font-size:14.5px;font-weight:600;line-height:1.5}
.notice-bar.error{background:var(--error);color:var(--on-error)}
.panel-card{border:1px solid var(--outline);border-radius:26px;background:var(--low);padding:28px;display:flex;flex-direction:column;gap:20px}
.form-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:20px}
.field{display:flex;flex-direction:column;gap:8px}
.field.full{grid-column:1 / -1}
.field label{font-size:14.5px;font-weight:700;color:var(--ink);display:flex;align-items:center;justify-content:space-between;gap:8px}
.label-main{display:inline-flex;align-items:center;gap:8px}
.req-tag,.opt-tag{font-size:12px;font-weight:700;padding:2px 9px;border-radius:999px;line-height:1.4}
.req-tag{background:var(--error);color:var(--on-error)}
.opt-tag{background:var(--info);color:var(--on-info)}
.field input{width:100%;min-height:46px;padding:0 16px;border-radius:14px;border:1px solid var(--outline);background:var(--surface);color:var(--ink);font-size:14.5px}
.field input::placeholder{color:var(--muted);opacity:.72}
.field-badge{font-size:12px;font-weight:700;padding:2px 10px;border-radius:999px;background:var(--high);color:var(--muted);white-space:nowrap}
.field-badge.active{background:var(--success);color:var(--on-success)}
.form-actions{display:flex;flex-wrap:wrap;gap:12px;align-items:center;padding-top:4px}
.status-card{border:1px solid var(--outline);background:var(--low);padding:24px 26px;border-radius:24px}
.status-card.ok{background:var(--success);color:var(--on-success);border-color:transparent}
.status-card.warn{background:var(--warn);color:var(--on-warn);border-color:transparent}
.status-card.error{background:var(--error);color:var(--on-error);border-color:transparent}
.status-title{font-size:23px;font-weight:650;margin-bottom:6px}
.status-sub{margin-top:8px;font-size:14px;opacity:.92;overflow-wrap:anywhere}
.checks{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin:18px 0}
.check{padding:12px 14px;border-radius:14px;background:var(--high);font-size:15.5px;font-weight:650;color:var(--ink)}
.check.ok{background:var(--success);color:var(--on-success)}
.check.warn{background:var(--warn);color:var(--on-warn)}
.check.error{background:var(--error);color:var(--on-error)}
.check.info{background:var(--info);color:var(--on-info)}
.check small{display:block;font-size:13px;font-weight:500;margin-top:3px;opacity:.92;overflow-wrap:anywhere}
.meta-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin-top:18px}
.meta-tile{padding:14px 18px;border-radius:16px;background:var(--low);border:1px solid var(--outline)}
.meta-tile span{display:block;font-size:13px;color:var(--muted)}
.meta-tile strong{display:block;font-size:20px;margin-top:4px;overflow-wrap:anywhere;line-height:1.35}
.meta-tile strong.compact{font-size:13.5px;font-weight:700;letter-spacing:-.01em}
.status-actions{display:flex;align-items:center;gap:14px;flex-wrap:wrap}
#recheck{font-size:14px}
.guide-card{border:1px solid var(--outline);background:var(--low);padding:18px 22px;border-radius:20px;display:flex;flex-direction:column;gap:8px;font-size:14.5px;color:var(--muted);margin-bottom:16px}
.guide-card strong{color:var(--ink)}
.toast{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);padding:12px 20px;max-width:90vw;border-radius:14px;background:var(--ink);color:var(--surface);z-index:20;font-size:15px}
.toast.error{background:var(--error);color:var(--on-error)}
.modal-backdrop{position:fixed;inset:0;background:rgba(0,0,0,.48);display:grid;place-items:center;z-index:15;padding:16px}
.modal{background:var(--low);color:var(--ink);border:1px solid var(--outline);border-radius:24px;padding:24px;width:min(360px,100%);display:flex;flex-direction:column;align-items:center;gap:14px;text-align:center}
.modal-qr{width:240px;height:240px;background:#fff;border-radius:16px;padding:12px;border:1px solid var(--outline)}
.modal-qr img{width:100%;height:100%;display:block}
.modal-url{width:100%;font-size:12.5px;color:var(--muted);background:var(--high);padding:8px 12px;border-radius:10px;word-break:break-all;max-height:80px;overflow:auto}
.modal-actions{display:flex;align-items:center;gap:14px}
.icon-btn{width:44px;height:44px;padding:0;display:grid;place-items:center;border:0;border-radius:50%;background:var(--primary);color:var(--on-primary);transition:background .18s,transform .18s,filter .18s}
.icon-btn.secondary{background:var(--high);color:var(--ink);border:1px solid var(--outline)}
.icon-btn svg{width:20px;height:20px}
noscript{display:block;color:#93000a}
@keyframes appear{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
@media(prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}
@media(min-width:700px) and (min-height:650px){.head>.head-file{transform:translateX(-14px)}}
@media(max-width:1100px), (height < 650px){
  .row{grid-template-columns:minmax(116px,1fr) minmax(60px,.7fr) minmax(72px,.8fr) repeat(4,44px);padding:0 16px}
  .row .download{padding:0;width:44px;min-width:44px;height:44px}
  .download-label,.head .action-head>span{display:none}
  .action-head svg{display:block}
  .shell{padding:20px}
  .checks{grid-template-columns:repeat(2,minmax(0,1fr))}
  .meta-grid{grid-template-columns:repeat(2,minmax(0,1fr))}
}
@media(width < 700px), (height < 650px){
  body{height:auto;min-height:100dvh;overflow:auto;overscroll-behavior-y:none}
  .topbar{height:56px;padding:0 16px}
  .brand{font-size:20px}
  .brand img{width:34px;height:34px}
  .rail{inset:auto 0 0;height:calc(64px + env(safe-area-inset-bottom));width:auto;flex-direction:row;padding:4px 4px calc(4px + env(safe-area-inset-bottom));border-right:0;border-top:1px solid var(--outline);gap:2px;z-index:4}
  .nav-item{flex:1;min-width:0;min-height:54px;border-radius:18px;font-size:10.5px;white-space:nowrap}
  .nav-item.bottom{margin-top:0}
  .shell{margin-left:0;display:block;min-height:auto;padding:12px 12px calc(72px + env(safe-area-inset-bottom))}
  main{width:min(720px,100%);margin:0 auto;gap:12px}
  .page-header{flex-direction:column;align-items:flex-start;gap:8px;margin-bottom:12px}
  .eyebrow{display:none}
  h1{font-size:28px}
  .chip{max-width:100%;padding:5px 12px;font-size:12px}
  .button{min-height:40px;padding:6px 16px;line-height:1.3}
  .files{border-radius:18px}
  .files .head{display:none}
  .files .row:not(.head){grid-template-columns:max-content minmax(0,1fr) repeat(4,40px);grid-template-areas:"name name qr copy open dl" "format size qr copy open dl";gap:2px 4px;padding:8px 10px;min-height:0}
  .row>.file-cell{grid-area:name}
  .row>.format{grid-area:format}
  .row>.size{grid-area:size;padding-left:6px}
  .row>.format,.row>.size{justify-self:start;text-align:left;font-size:12px;line-height:1.3}
  .row>.file-qr{grid-area:qr}
  .row>.file-copy{grid-area:copy}
  .row>.file-open{grid-area:open}
  .row>.file-download{grid-area:dl}
  .row .download{width:40px;min-width:40px;height:40px}
  .file{display:block;width:auto;font-size:16px}
  .file-icon{display:none}
  .check{font-size:14px}
  .status-card{padding:16px 18px}
  .status-title{font-size:19px}
  .panel-card{padding:18px;border-radius:18px;gap:16px}
  .form-grid{grid-template-columns:1fr;gap:14px}
  .meta-grid{grid-template-columns:1fr}
  .toast{bottom:calc(76px + env(safe-area-inset-bottom))}
}
@media(width < 700px) and (max-height:680px), (height < 650px){
  .topbar{height:48px}
  .brand img{width:30px;height:30px}
  .rail{height:calc(56px + env(safe-area-inset-bottom))}
  .nav-item{min-height:46px;gap:2px}
  .toast{bottom:calc(64px + env(safe-area-inset-bottom))}
  .shell{padding-top:8px;padding-bottom:calc(64px + env(safe-area-inset-bottom))}
  .page-header{gap:4px;margin-bottom:8px}
  h1{font-size:24px}
  .chip{padding:4px 10px}
  .files .row:not(.head){padding-block:6px;row-gap:1px}
  .row .file{font-size:15px;line-height:1.2}
}
@media(max-height:620px){
  .shell{padding-bottom:calc(58px + env(safe-area-inset-bottom))}
  .files .row:not(.head){padding-block:4px}
}
@media(min-width:700px) and (650px <= height <= 720px){
  .shell{padding-top:14px;padding-bottom:14px}
  .page-header{margin-bottom:12px}
  h1{font-size:32px}
  .row{min-height:58px}
  .head{min-height:42px}
}
</style></head>
<body>
<header class="topbar">
  <a class="brand" id="brand-link" ${brandHref}>
    <img class="logo-light" src="${lightIconHref}" alt="AGH">
    <img class="logo-dark" src="${darkIconHref}" alt="AGH">
    <span>AGH</span>
  </a>
  <div class="topbar-actions">
    <button class="theme-toggle" id="lang-toggle" type="button" title="Language" style="font-size:12px;font-weight:750">EN</button>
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
      <span id="checked-at" style="color:var(--muted);font-size:14px"></span>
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
        <p class="eyebrow">ARGO-HUB</p>
        <h1 data-i18n="title"></h1>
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
    <h2 id="qr-modal-title" style="margin:0">QR</h2>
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
    pageTitle: 'AGH 订阅中心',
    title: 'AGH 订阅中心',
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
    unlockedLabel: '已解锁',
    rawSkippedWarn: '跳过无效 {n} 条',
  },
  en: {
    pageTitle: 'AGH Subscription Center',
    title: 'AGH Subscription Center',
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
    unlockedLabel: 'Unlocked',
    rawSkippedWarn: 'skipped {n}',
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
let feedbackTimer;
let sizesLoaded = false;
let sizesLoading = false;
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
      brandLink.setAttribute('href', '#' + getDefaultView());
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
  document.title = tr('pageTitle');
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

function openQrModal(route, fileLabel) {
  if (currentState.startupLocked || !currentState.subsUnlocked) return;
  const targetUrl = absUrl(route);
  activeModalUrl = targetUrl;
  document.getElementById('qr-modal-title').textContent = fileLabel.toUpperCase() + ' QR';
  document.getElementById('qr-modal-img').src = 'auto-qr.svg?target=' + encodeURIComponent(route);
  document.getElementById('qr-modal-url').textContent = targetUrl;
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

let checkRunning = false;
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
          let msg = body;
          try {
            const parsed = JSON.parse(body);
            if (parsed && parsed.error) msg = parsed.error;
          } catch {}
          throw Error('HTTP ' + res.status + (msg ? ' · ' + msg.slice(0, 120) : ''));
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
    checkRunning = false;
    recheckBtn.disabled = false;
    return;
  }
  if (probeResults.slice(0, 4).every((r) => r.ok)) {
    sizesLoaded = true;
  }

  lastStatusSnapshot = { meta, metaError, probeResults, checkedAt: new Date() };
  renderStatusSnapshot(lastStatusSnapshot);
  checkRunning = false;
  recheckBtn.disabled = false;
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
  const target = getDefaultView();
  if (location.hash.slice(1) === target) {
    setActiveView(target);
  } else {
    location.hash = target;
  }
});
window.addEventListener('hashchange', navigate);
applyLanguage(false);
navigate();
</script>
</body></html>`;
}
