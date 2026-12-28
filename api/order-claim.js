const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

const EXACT_DOMAIN_TYPOS = {
  'gmal.com': 'gmail.com',
  'gmial.com': 'gmail.com',
  'gmaill.com': 'gmail.com',
  'gamil.com': 'gmail.com',
  'gnail.com': 'gmail.com',
  'gmai.com': 'gmail.com',
  'gmail.con': 'gmail.com',
  'gmail.cm': 'gmail.com',
  'gmail.co': 'gmail.com',
  'gmail.om': 'gmail.com',
  'gmail.cmo': 'gmail.com',
  'gmail.comm': 'gmail.com',
  'googlemail.con': 'googlemail.com',
  'yaho.com': 'yahoo.com',
  'yahooo.com': 'yahoo.com',
  'yahoo.con': 'yahoo.com',
  'yhoo.com': 'yahoo.com',
  'yaoo.com': 'yahoo.com',
  'hotmal.com': 'hotmail.com',
  'hotmial.com': 'hotmail.com',
  'hotmail.con': 'hotmail.com',
  'outlok.com': 'outlook.com',
  'outllok.com': 'outlook.com',
  'outlook.con': 'outlook.com',
  'iclod.com': 'icloud.com',
  'icoud.com': 'icloud.com',
  'icloud.con': 'icloud.com',
  'proton.con': 'proton.me'
};

const TLD_TYPOS = [
  [/\.con$/i, '.com'],
  [/\.cmo$/i, '.com'],
  [/\.ocm$/i, '.com'],
  [/\.comm$/i, '.com'],
  [/\.coom$/i, '.com'],
  [/\.ogr$/i, '.org'],
  [/\.ney$/i, '.net']
];

function sanitizeAndAutoFixCheckoutEmail(rawEmail = '') {
  const cleaned = String(rawEmail || '')
    .trim()
    .replace(/^mailto:/i, '')
    .replace(/[<>()\[\]"']/g, '')
    .replace(/\s+/g, '')
    .toLowerCase();

  if (!cleaned || !cleaned.includes('@')) {
    return { originalEmail: cleaned, fixedEmail: cleaned, emailAutoCorrected: false };
  }

  const atIdx = cleaned.lastIndexOf('@');
  const local = cleaned.slice(0, atIdx);
  let domain = cleaned.slice(atIdx + 1).replace(/\.+$/, '');

  if (EXACT_DOMAIN_TYPOS[domain]) {
    domain = EXACT_DOMAIN_TYPOS[domain];
  } else {
    for (const [re, rep] of TLD_TYPOS) {
      if (re.test(domain)) {
        domain = domain.replace(re, rep);
        break;
      }
    }
  }

  const fixedEmail = `${local}@${domain}`;
  return { originalEmail: cleaned, fixedEmail, emailAutoCorrected: fixedEmail !== cleaned };
}

function resolveClaimSecret() {
  const explicit = String(process.env.ORDER_CLAIM_SECRET || '').trim();
  if (explicit) return explicit;
  const fallback = String(process.env.DODO_PAYMENTS_API_KEY || 'abhinav-data-systems-claim-vault-key').trim();
  return crypto.createHash('sha256').update(fallback).digest('hex');
}

function normalizeKey(raw = '') {
  return String(raw || '')
    .trim()
    .toLowerCase()
    .replace(/^#/, '')
    .replace(/\s+/g, ' ');
}

function generateClaimToken(orderId = '') {
  const norm = normalizeKey(orderId);
  if (!norm) return '';
  return `clm_${crypto.createHmac('sha256', resolveClaimSecret()).update(`claim_token:${norm}`).digest('hex').slice(0, 24)}`;
}

function verifyClaimToken(orderId = '', token = '') {
  const expected = generateClaimToken(orderId);
  const candidate = String(token || '').trim();
  if (!expected || !candidate || candidate.length !== expected.length) return false;
  return crypto.timingSafeEqual(Buffer.from(candidate, 'utf8'), Buffer.from(expected, 'utf8'));
}

function deriveLookupHash(rawKey = '') {
  const norm = normalizeKey(rawKey);
  if (!norm) return '';
  return crypto.createHmac('sha256', resolveClaimSecret()).update(`lookup:${norm}`).digest('hex');
}

function decryptVaultEntry(rawKey = '', entry = {}) {
  const norm = normalizeKey(rawKey);
  const key = crypto.createHmac('sha256', resolveClaimSecret()).update(`entry_cipher:${norm}`).digest();
  const decipher = crypto.createDecipheriv('aes-256-gcm', key, Buffer.from(String(entry.iv || ''), 'base64'));
  decipher.setAuthTag(Buffer.from(String(entry.tag || ''), 'base64'));
  const plaintext = Buffer.concat([
    decipher.update(Buffer.from(String(entry.ciphertext || ''), 'base64')),
    decipher.final()
  ]);
  return JSON.parse(plaintext.toString('utf8'));
}

function lookupEncryptedClaimVault(candidates = [], explicitVaultPath = '') {
  const candidatePaths = [
    explicitVaultPath,
    path.resolve(__dirname, '..', 'data', 'claim-vault.json'),
    path.resolve(process.cwd(), 'data', 'claim-vault.json')
  ].filter(Boolean);
  const vaultPath = candidatePaths.find((p) => fs.existsSync(p));
  if (!vaultPath) return null;
  let manifest = null;
  try {
    manifest = JSON.parse(fs.readFileSync(vaultPath, 'utf8'));
  } catch {
    return null;
  }
  const entries = manifest && typeof manifest.entries === 'object' ? manifest.entries : {};
  for (const rawKey of candidates) {
    const clean = normalizeKey(rawKey);
    if (!clean) continue;
    const hash = deriveLookupHash(clean);
    if (!hash || !entries[hash]) continue;
    try {
      return decryptVaultEntry(clean, entries[hash]);
    } catch {
      // Mismatched or corrupt entry
    }
  }
  return null;
}

async function verifyAgainstDodoApi({ orderOrPayer = '', newEmail = '' }) {
  const token = String(process.env.DODO_PAYMENTS_API_KEY || '').trim().replace(/^[<\s"']+|[>\s"']+$/g, '');
  if (!token) return null;

  const queryNorm = normalizeKey(orderOrPayer);
  const emailFixed = sanitizeAndAutoFixCheckoutEmail(newEmail).fixedEmail;
  const emailQueryFixed = queryNorm.includes('@') ? sanitizeAndAutoFixCheckoutEmail(queryNorm).fixedEmail : '';

  const res = await fetch('https://live.dodopayments.com/payments?page_size=100', {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/json'
    }
  });
  if (!res.ok) return null;
  const data = await res.json();
  const items = Array.isArray(data?.items) ? data.items : [];

  for (const pay of items) {
    const isSucceeded = String(pay?.status || '').toLowerCase() === 'succeeded';
    if (!isSucceeded) continue;

    const dodoId = String(pay.payment_id || pay.id || '').trim();
    const refId = String(pay.metadata?.order_id || pay.metadata?.reference_id || '').trim();
    const derivedDdId = dodoId ? `DD-${dodoId.replace(/[^a-zA-Z0-9]/g, '').slice(-6).toUpperCase()}` : '';
    const custName = String(pay.customer?.name || '').trim();
    const custEmail = sanitizeAndAutoFixCheckoutEmail(pay.customer?.email || '').fixedEmail;

    const idMatches = [dodoId, refId, derivedDdId]
      .map(normalizeKey)
      .filter(Boolean);

    const exactIdMatch = queryNorm && idMatches.some((id) => id === queryNorm || (queryNorm.length >= 6 && id.startsWith(queryNorm)));
    const payerNameMatch = queryNorm && custName && normalizeKey(custName) === queryNorm;
    const emailMatch = (custEmail && emailQueryFixed && custEmail === emailQueryFixed)
      || (custEmail && !queryNorm && emailFixed && custEmail === emailFixed);

    if (exactIdMatch || payerNameMatch || emailMatch) {
      const canonicalOrderId = refId || derivedDdId || dodoId;
      const netUsd = Number((Number(pay.total_amount ?? pay.settlement_amount ?? 4900) / 100).toFixed(2));
      const leadCount = netUsd >= 199 ? 4000 : (netUsd >= 149 ? 3000 : 1050);
      const tierLabel = netUsd >= 199
        ? 'Autopilot Weekly Fresh Leads'
        : (netUsd >= 149 ? 'Growth Custom Scrape & Verified Pack' : 'Starter Verified B2B Lead Pack');
      return {
        orderId: canonicalOrderId,
        dodoPaymentId: dodoId,
        provider: 'dodo_api',
        clientName: custName || 'Valued Client',
        tierLabel,
        leadCount,
        amountUsd: netUsd,
        currency: String(pay.currency || 'USD').toUpperCase(),
        originalCustomerEmail: custEmail
      };
    }
  }
  return null;
}

function setCorsHeaders(req, res) {
  const origin = String(req.headers?.origin || '');
  const allowedOrigin = /^https:\/\/([a-z0-9-]+\.vercel\.app)$/i.test(origin)
    ? origin
    : 'https://adsleads.vercel.app';
  res.setHeader('Access-Control-Allow-Origin', allowedOrigin);
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Cache-Control', 'no-store');
}

module.exports = async function handler(req, res) {
  setCorsHeaders(req, res);

  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return;
  }

  let body = {};
  if (req.method === 'POST') {
    if (req.body && typeof req.body === 'object') {
      body = req.body;
    } else if (typeof req.body === 'string') {
      try { body = JSON.parse(req.body); } catch { body = {}; }
    } else {
      const chunks = [];
      for await (const ch of req) chunks.push(ch);
      const raw = Buffer.concat(chunks).toString('utf8');
      try { body = raw ? JSON.parse(raw) : {}; } catch { body = {}; }
    }
  } else {
    body = req.query || {};
  }

  const rawEmail = body.newEmail || body.email || '';
  const rawOrderOrPayer = body.orderOrPayer || body.orderId || body.payerName || '';
  const claimToken = String(body.claimToken || body.token || '').trim();

  const emailCheck = sanitizeAndAutoFixCheckoutEmail(rawEmail);
  const fixedEmail = emailCheck.fixedEmail;

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(fixedEmail)) {
    res.statusCode = 400;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({
      ok: false,
      verified: false,
      error: 'Please enter a valid NEW delivery email address.'
    }));
    return;
  }

  const lookupCandidates = [rawOrderOrPayer, fixedEmail].filter(Boolean);
  let vaultMatch = lookupEncryptedClaimVault(lookupCandidates);
  let dodoMatch = null;
  let verifiedBy = vaultMatch ? 'encrypted_claim_vault' : '';

  if (!vaultMatch) {
    try {
      dodoMatch = await verifyAgainstDodoApi({ orderOrPayer: rawOrderOrPayer, newEmail: fixedEmail });
    } catch {
      dodoMatch = null;
    }
    if (dodoMatch) {
      verifiedBy = 'dodo_api';
      vaultMatch = lookupEncryptedClaimVault([
        dodoMatch.orderId,
        dodoMatch.dodoPaymentId,
        dodoMatch.clientName,
        dodoMatch.originalCustomerEmail
      ]);
    }
  }

  const tokenValid = rawOrderOrPayer && claimToken
    ? verifyClaimToken(rawOrderOrPayer, claimToken)
    : false;

  if (!vaultMatch && !dodoMatch && !tokenValid) {
    res.statusCode = 404;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({
      ok: false,
      verified: false,
      deliveryEmail: fixedEmail,
      emailAutoCorrected: emailCheck.emailAutoCorrected,
      error: 'No verified paid order matched that Dodo Payment ID or Wise Payer Name. Check #AD-XXXX or Wise payer spelling, or use pre-filled support re-send below.'
    }));
    return;
  }

  const canonicalOrderId = String(vaultMatch?.orderId || dodoMatch?.orderId || rawOrderOrPayer).replace(/^#/, '').trim();
  const dataRoomUrl = vaultMatch?.dataRoomUrl || null;
  const freshToken = generateClaimToken(canonicalOrderId);

  res.statusCode = 200;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify({
    ok: true,
    verified: true,
    status: dataRoomUrl ? 'CLAIMED_UNLOCKED' : 'PAYMENT_VERIFIED_QUEUED',
    verifiedBy: verifiedBy || (tokenValid ? 'signed_claim_token' : 'verified'),
    orderId: canonicalOrderId,
    dodoPaymentId: dodoMatch?.dodoPaymentId || null,
    provider: vaultMatch?.provider || dodoMatch?.provider || 'dodo_api',
    clientName: dodoMatch?.clientName || 'Verified Buyer',
    tierLabel: vaultMatch?.tierLabel || dodoMatch?.tierLabel || 'Starter Verified B2B Lead Pack',
    leadCount: Number(vaultMatch?.leadCount || dodoMatch?.leadCount || 1050),
    deliveryEmail: fixedEmail,
    emailAutoCorrected: emailCheck.emailAutoCorrected,
    originalInputEmail: emailCheck.originalEmail,
    dataRoomUrl,
    claimToken: freshToken,
    message: dataRoomUrl
      ? `Payment verified for Order #${canonicalOrderId}. VIP Data Room unlocked below and delivery email updated to ${fixedEmail}.`
      : `Payment verified for Order #${canonicalOrderId} (email updated to ${fixedEmail}). Your VIP Data Room build is queued for instant dispatch.`
  }));
};

module.exports.sanitizeAndAutoFixCheckoutEmail = sanitizeAndAutoFixCheckoutEmail;
module.exports.generateClaimToken = generateClaimToken;
module.exports.verifyClaimToken = verifyClaimToken;
module.exports.lookupEncryptedClaimVault = lookupEncryptedClaimVault;
