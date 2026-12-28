const POLAR_ORGANIZATIONS_URL = 'https://api.polar.sh/v1/organizations/';
const UNAPPROVED_ORG_STATUSES = new Set([
  'created',
  'pending',
  'onboarding',
  'under_review',
  'in_review',
  'rejected',
  'denied',
  'suspended',
  'blocked'
]);

function evaluatePolarOrgApproval(org) {
  if (!org || typeof org !== 'object') return false;
  const status = String(org.status || '').trim().toLowerCase();
  const checkoutPayments = org.capabilities?.checkout_payments === true;
  if (!checkoutPayments) return false;
  if (status && UNAPPROVED_ORG_STATUSES.has(status)) return false;
  return true;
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
  accessToken = process.env.POLAR_ACCESS_TOKEN,
  fetchFn = globalThis.fetch
} = {}) {
  const token = String(accessToken || '').trim();
  const checkedAt = new Date().toISOString();

  if (!token) {
    return {
      ok: false,
      approved: false,
      polarApproved: false,
      defaultMethod: 'wise',
      status: 'token_missing',
      checkoutPayments: false,
      payouts: false,
      checkedAt
    };
  }

  try {
    const res = await fetchFn(POLAR_ORGANIZATIONS_URL, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/json'
      },
      signal: typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function'
        ? AbortSignal.timeout(6000)
        : undefined
    });

    if (!res.ok) {
      return {
        ok: false,
        approved: false,
        polarApproved: false,
        defaultMethod: 'wise',
        status: `http_${res.status}`,
        checkoutPayments: false,
        payouts: false,
        checkedAt
      };
    }

    const json = await res.json();
    const org = Array.isArray(json?.items) ? json.items[0] : null;
    const approved = evaluatePolarOrgApproval(org);

    return {
      ok: true,
      approved,
      polarApproved: approved,
      defaultMethod: approved ? 'card' : 'wise',
      status: String(org?.status || 'unknown'),
      checkoutPayments: Boolean(org?.capabilities?.checkout_payments),
      payouts: Boolean(org?.capabilities?.payouts),
      organizationSlug: org?.slug || '',
      checkedAt
    };
  } catch (err) {
    return {
      ok: false,
      approved: false,
      polarApproved: false,
      defaultMethod: 'wise',
      status: 'fetch_error',
      checkoutPayments: false,
      payouts: false,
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

module.exports.evaluatePolarOrgApproval = evaluatePolarOrgApproval;
module.exports.resolveCheckoutGuardStatus = resolveCheckoutGuardStatus;
