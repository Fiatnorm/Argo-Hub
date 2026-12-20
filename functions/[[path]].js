/**
 * Cloudflare Pages Functions catch-all adapter.
 * Reuses the exact same Worker handler so the project runs identically on Workers and Pages.
 */

import worker from '../src/index.js';

export function onRequest(context) {
  return worker.fetch(context.request, context.env, context);
}
