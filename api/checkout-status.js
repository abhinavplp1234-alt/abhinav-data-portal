const DODO_CHECKOUTS_URL = 'https://live.dodopayments.com/checkouts';
const DEFAULT_STARTER_PRODUCT_ID = 'pdt_0Nv4BAujpXffb1cNk3z4e';

function sanitizeDodoApiKey(rawKey = '') {
  return String(rawKey || '')
    .trim()
    .replace(/^[<\s"']+|[>\s"']+$/g, '');
}

function evaluateDodoReadiness(statusCode, json = null, rawText = '') {
  if (statusCode >= 200 && statusCode < 300 && (json?.checkout_url || json?.session_id)) {
    return {
      ok: true,
      approved: true,
      dodoApproved: true,
      defaultMethod: 'card',
      status: 'live',
      checkoutUrlAvailable: true
    };
  }

  const code = String(json?.code || '').trim();
  const message = String(json?.message || rawText || `http_${statusCode}`).trim();
  const underReview = code === 'MERCHANT_NOT_LIVE'
    || /not live|under review|verification/i.test(`${code} ${message}`);

  return {
    ok: true,
    approved: false,
    dodoApproved: false,
    defaultMethod: 'wise',
    status: underReview ? 'under_review' : `http_${statusCode}`,
    reason: code || message.slice(0, 140),
    checkoutUrlAvailable: false
  };
}

function setCorsHeaders(req, res) {
  const origin = String(req.headers?.origin || '');
  const allowedOrigin = /^https:\/\/([a-z0-9-]+\.vercel\.app)$/i.test(origin)
    ? origin
    : 'https://adsleads.vercel.app';
  res.setHeader('Access-Control-Allow-Origin', allowedOrigin);
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=180');
}

async function resolveCheckoutGuardStatus({
  apiKey = process.env.DODO_PAYMENTS_API_KEY,
  starterProductId = DEFAULT_STARTER_PRODUCT_ID,
  portalUrl = 'https://adsleads.vercel.app/',
  fetchFn = globalThis.fetch
} = {}) {
  const token = sanitizeDodoApiKey(apiKey);
  const checkedAt = new Date().toISOString();

  if (!token) {
    return {
      ok: false,
      approved: false,
      dodoApproved: false,
      defaultMethod: 'wise',
      status: 'token_missing',
      checkoutUrlAvailable: false,
      checkedAt
    };
  }

  try {
    const res = await fetchFn(DODO_CHECKOUTS_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
        Accept: 'application/json'
      },
      body: JSON.stringify({
        product_cart: [{ product_id: starterProductId, quantity: 1 }],
        return_url: portalUrl
      }),
      signal: typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function'
        ? AbortSignal.timeout(6000)
        : undefined
    });

    const rawText = await res.text();
    let json = null;
    try {
      json = rawText ? JSON.parse(rawText) : null;
    } catch {
      json = null;
    }

    return {
      ...evaluateDodoReadiness(res.status, json, rawText),
      checkedAt
    };
  } catch (err) {
    return {
      ok: false,
      approved: false,
      dodoApproved: false,
      defaultMethod: 'wise',
      status: 'fetch_error',
      checkoutUrlAvailable: false,
      checkedAt,
      error: String(err?.message || err)
    };
  }
}

module.exports = async function handler(req, res) {
  setCorsHeaders(req, res);

  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return;
  }

  const payload = await resolveCheckoutGuardStatus();
  res.statusCode = 200;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(payload));
};

module.exports.evaluateDodoReadiness = evaluateDodoReadiness;
module.exports.resolveCheckoutGuardStatus = resolveCheckoutGuardStatus;
module.exports.sanitizeDodoApiKey = sanitizeDodoApiKey;
