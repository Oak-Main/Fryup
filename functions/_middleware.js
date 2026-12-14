// Cloudflare Pages Function for fryup.uk:
// 1. Enforces HTTPS apex canonicalisation: www.fryup.uk -> https://fryup.uk (HTTP 301).
// 2. Preserves HTTP 405 Method Not Allowed zero-telemetry isolation on /_aeo/attribution.
export async function onRequest(context) {
  const url = new URL(context.request.url);
  const fwdHost = (context.request.headers.get('x-forwarded-host') || context.request.headers.get('host') || '').toLowerCase().split(':')[0];
  if (url.hostname === 'www.fryup.uk' || fwdHost === 'www.fryup.uk') {
    url.hostname = 'fryup.uk';
    url.protocol = 'https:';
    return Response.redirect(url.toString(), 301);
  }
  if (url.pathname === '/_aeo/attribution' || url.pathname === '/_aeo/attribution/') {
    return new Response(null, {
      status: 405,
      headers: {
        Allow: 'NONE',
        'Cache-Control': 'no-store',
        'X-Zero-Telemetry': 'enforced',
      },
    });
  }
  return context.next();
}
