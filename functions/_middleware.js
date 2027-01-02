// =================================================================
// Cloudflare Pages Function Middleware — Conditional E-Ink Stylesheet
// Sentinel Hardened: Preserves strict CSP (style-src 'self'; script-src 'self'),
// zero inline styles/scripts, and zero bytes/allocations for normal traffic.
// =================================================================

const KINDLE_UA_RE = /\bKindle\b/i;
const KINDLE_FIRE_UA_RE = /\bKindle\s+Fire\b/i;
const EINK_LINK_TAG = '<link rel="stylesheet" href="/assets/eink.css">';

export function isEinkRequest(request) {
  const rawUrl = (request && request.url) || '';
  if (rawUrl.includes('eink=1')) {
    try {
      if (new URL(rawUrl).searchParams.get('eink') === '1') {
        return true;
      }
    } catch {
      // Ignore malformed URLs and fall through to User-Agent check
    }
  }
  const ua = (request && request.headers && request.headers.get('user-agent')) || '';
  return KINDLE_UA_RE.test(ua) && !KINDLE_FIRE_UA_RE.test(ua);
}

export async function onRequest(context) {
  const { request } = context;

  if ((request.method !== 'GET' && request.method !== 'HEAD') || !isEinkRequest(request)) {
    return context.next();
  }

  const response = await context.next();
  const contentType = response.headers.get('content-type') || '';
  if (!contentType.toLowerCase().includes('text/html')) {
    return response;
  }

  const headers = new Headers(response.headers);
  headers.set('Cache-Control', 'private, no-cache');
  const existingVary = headers.get('Vary') || '';
  if (!/\bUser-Agent\b/i.test(existingVary)) {
    headers.set('Vary', existingVary ? `${existingVary}, User-Agent` : 'User-Agent');
  }

  const mutableResponse = new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });

  return new HTMLRewriter()
    .on('head', {
      element(head) {
        head.append(EINK_LINK_TAG, { html: true });
      },
    })
    .transform(mutableResponse);
}
