const tls = require('node:tls');

const HOT_ALERT_RECIPIENT = process.env.FOUNDER_ALERT_EMAIL || 'abhinav.b2bdata@gmail.com';
const VAULT_REPO = process.env.VAULT_GITHUB_REPO || 'abhinavplp1234-alt/auto-b2b-cloud-vault';
const BOT_UA_RE = /(googlebot|bingbot|slurp|duckduckbot|baiduspider|yandexbot|ahrefsbot|semrushbot|mj12bot|dotbot|petalbot|bytespider|gptbot|claudebot|headlesschrome|playwright|puppeteer)/i;
const VALID_EVENTS = new Set([
  'deal_room_open',
  'gmail_pitch_click',
  'checkout_modal_open',
  'time_on_vault_sec',
  'row_hover_interest',
  'pricing_tier_inspected',
  'checkout_hesitation'
]);
const DEDUP_TTL_MS = 10 * 60 * 1000;
const SESSION_TTL_MS = 60 * 60 * 1000;

const recentPings = new Map();
const sessionTelemetry = new Map();

function classifyIntentTier(score = 0) {
  if (score >= 80) return 'Boiling Whale';
  if (score >= 40) return 'Warm';
  return 'Cold';
}

function buildBehaviorSummary(state = {}) {
  const actor = String(state.actorName || state.company || 'Visitor').trim() || 'Visitor';
  const parts = [];
  if (state.secondsOnPage > 0) {
    parts.push(`${Math.round(state.secondsOnPage)}s on page`);
  }
  if (state.gmailRow) {
    parts.push(`tested ${state.gmailRow} Gmail draft`);
  } else if (state.gmailClicked) {
    parts.push('tested 1-Click Gmail draft');
  }
  if (state.hoveredRow) {
    parts.push(`hovered ${state.hoveredRow} (>2s)`);
  }
  if (state.inspectedTier) {
    parts.push(`inspected ${state.inspectedTier} tier`);
  }
  if (state.hesitatedOnTier) {
    parts.push(`hesitated on ${state.hesitatedOnTier} tier (>12s)`);
  } else if (state.checkoutOpened) {
    parts.push(`opened Checkout${state.checkoutTier ? ` (${state.checkoutTier})` : ''}`);
  }
  if (parts.length === 0) {
    return `${actor} opened private Deal Room`;
  }
  if (parts[0].endsWith('on page')) {
    return `${actor} spent ${parts[0]}${parts.length > 1 ? ', ' + parts.slice(1).join(', ') : ''}`;
  }
  return `${actor} ${parts.join(', ')}`;
}

function computeBuyerIntentProfile(payload = {}, existingState = null) {
  const prev = existingState && typeof existingState === 'object' ? existingState : {};
  const rawEvent = String(payload.eventType || payload.action || '').trim().toLowerCase();
  const detail = String(payload.actionDetail || payload.detail || '').trim();
  const actionsList = Array.isArray(payload.sessionActions)
    ? payload.sessionActions.map((a) => String(a || '').trim().toLowerCase())
    : [];
  const summary = payload.sessionSummary && typeof payload.sessionSummary === 'object'
    ? payload.sessionSummary
    : {};

  const parsedSecondsFromDetail = /^(\d+)s\b/i.test(detail) ? Number(detail.match(/^(\d+)s\b/i)[1]) : 0;
  const secondsOnPage = Math.max(
    Number(prev.secondsOnPage || 0),
    Number(payload.secondsOnPage || payload.dwellSeconds || payload.timeOnVaultSec || summary.secondsOnPage || 0),
    rawEvent === 'time_on_vault_sec' ? parsedSecondsFromDetail : 0
  );

  const gmailClicked = Boolean(
    prev.gmailClicked ||
    rawEvent === 'gmail_pitch_click' ||
    actionsList.includes('gmail_pitch_click') ||
    summary.gmailClicked
  );
  const checkoutOpened = Boolean(
    prev.checkoutOpened ||
    rawEvent === 'checkout_modal_open' ||
    rawEvent === 'checkout_hesitation' ||
    actionsList.includes('checkout_modal_open') ||
    actionsList.includes('checkout_hesitation') ||
    summary.checkoutOpened ||
    summary.hesitatedOnTier
  );
  const hoveredRow = String(
    (rawEvent === 'row_hover_interest' ? detail : '') ||
    payload.hoveredRow ||
    summary.hoveredRow ||
    prev.hoveredRow ||
    ''
  ).trim();
  const inspectedTier = String(
    (rawEvent === 'pricing_tier_inspected' ? detail : '') ||
    payload.inspectedTier ||
    summary.inspectedTier ||
    prev.inspectedTier ||
    ''
  ).trim();
  const hesitatedOnTier = String(
    (rawEvent === 'checkout_hesitation' ? detail : '') ||
    payload.hesitatedOnTier ||
    summary.hesitatedOnTier ||
    prev.hesitatedOnTier ||
    ''
  ).trim();
  const checkoutTier = String(
    (rawEvent === 'checkout_modal_open' ? detail : '') ||
    hesitatedOnTier ||
    summary.checkoutTier ||
    prev.checkoutTier ||
    ''
  ).trim();

  let gmailRow = String(prev.gmailRow || summary.testedRow || '').trim();
  if (!gmailRow && rawEvent === 'gmail_pitch_click' && detail) {
    const rm = detail.match(/row[_\s#]*(\d+)/i);
    gmailRow = rm ? `Row #${rm[1]}` : detail;
  }

  let rawScore = 0;
  const scoreBreakdown = [];
  if (gmailClicked) {
    rawScore += 40;
    scoreBreakdown.push('Gmail Draft Click +40');
  }
  if (checkoutOpened) {
    rawScore += 40;
    scoreBreakdown.push('Checkout Open +40');
  }
  if (secondsOnPage >= 60) {
    rawScore += 20;
    scoreBreakdown.push('60s Dwell +20');
  } else if (secondsOnPage >= 30) {
    rawScore += 10;
    scoreBreakdown.push('30s Dwell +10');
  }
  if (hoveredRow || rawEvent === 'row_hover_interest') {
    rawScore += 5;
    scoreBreakdown.push('Row Hover +5');
  }
  if (inspectedTier || rawEvent === 'pricing_tier_inspected') {
    rawScore += 5;
    scoreBreakdown.push('Tier Inspect +5');
  }

  const score = Math.min(100, rawScore);
  const tier = classifyIntentTier(score);
  const actorName = String(
    payload.visitorName ||
    payload.founderName ||
    summary.visitorName ||
    payload.company ||
    prev.actorName ||
    'Prospect'
  ).trim();

  const mergedState = {
    actorName,
    secondsOnPage,
    gmailClicked,
    gmailRow,
    checkoutOpened,
    checkoutTier,
    hoveredRow,
    inspectedTier,
    hesitatedOnTier,
    score,
    tier,
    updatedAtMs: Date.now()
  };

  return {
    score,
    tier,
    scoreBreakdown,
    behaviorSummary: buildBehaviorSummary(mergedState),
    state: mergedState
  };
}

function sanitizeHeaderVal(str = '') {
  return String(str || '').replace(/[\r\n]+/g, ' ').trim();
}

function sendGmailTls({ user, pass, to, subject, text }) {
  return new Promise((resolve, reject) => {
    const socket = tls.connect({ host: 'smtp.gmail.com', port: 465, servername: 'smtp.gmail.com' });
    socket.setEncoding('utf8');
    socket.setTimeout(5000, () => {
      socket.destroy();
      reject(new Error('smtp_timeout'));
    });

    let buffer = '';
    let step = 0;
    const safeTo = sanitizeHeaderVal(to);
    const safeSubj = sanitizeHeaderVal(subject);
    const safeUser = sanitizeHeaderVal(user);
    const msg = [
      `From: "Abhinav Spy Radar" <${safeUser}>`,
      `To: <${safeTo}>`,
      `Subject: ${safeSubj}`,
      'Content-Type: text/plain; charset=UTF-8',
      '',
      String(text || '').replace(/\r?\n\./g, '\r\n..'),
      '.',
      ''
    ].join('\r\n');

    const fail = (err) => {
      socket.destroy();
      reject(err instanceof Error ? err : new Error(String(err)));
    };

    const advance = (line) => {
      const code = Number(line.slice(0, 3));
      if (line[3] === '-') return;
      if (code >= 400) {
        return fail(new Error(`smtp_error_${code}`));
      }
      step += 1;
      if (step === 1) socket.write('EHLO adsleads.vercel.app\r\n');
      else if (step === 2) socket.write('AUTH LOGIN\r\n');
      else if (step === 3) socket.write(`${Buffer.from(safeUser, 'utf8').toString('base64')}\r\n`);
      else if (step === 4) socket.write(`${Buffer.from(String(pass || ''), 'utf8').toString('base64')}\r\n`);
      else if (step === 5) socket.write(`MAIL FROM:<${safeUser}>\r\n`);
      else if (step === 6) socket.write(`RCPT TO:<${safeTo}>\r\n`);
      else if (step === 7) socket.write('DATA\r\n');
      else if (step === 8) socket.write(`${msg}\r\n`);
      else if (step === 9) socket.write('QUIT\r\n');
      else {
        socket.end();
        resolve(true);
      }
    };

    socket.on('data', (chunk) => {
      buffer += chunk;
      const lines = buffer.split('\r\n');
      buffer = lines.pop() || '';
      for (const line of lines) {
        if (line.length >= 3) advance(line);
      }
    });
    socket.on('error', fail);
  });
}

function parseBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string' && req.body.trim()) {
    try {
      return JSON.parse(req.body);
    } catch {
      return {};
    }
  }
  return {};
}

async function handleTrack(req, res, deps = {}) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Cache-Control', 'no-store, max-age=0');

  if (req.method === 'OPTIONS') {
    return res.status(200).json({ ok: true });
  }

  const ua = String(req.headers?.['user-agent'] || '');
  const raw = req.method === 'GET' ? (req.query || {}) : parseBody(req);
  const simulated = raw.simulated === true || raw.simulated === 'true' || raw.test === true;
  if (!simulated && BOT_UA_RE.test(ua)) {
    return res.status(200).json({ ok: true, tracked: false, ignoredBot: true });
  }

  const rawEvent = String(raw.eventType || raw.action || 'deal_room_open').trim().toLowerCase();
  const eventType = VALID_EVENTS.has(rawEvent) ? rawEvent : 'deal_room_open';
  const orderId = String(raw.orderId || 'AD-UNKNOWN').trim().toUpperCase().slice(0, 24);
  const company = String(raw.company || 'Prospect Agency').trim().slice(0, 120);
  const clientEmail = String(raw.clientEmail || raw.email || '').trim().toLowerCase().slice(0, 140);
  const segment = String(raw.segment || 'standard_smb').trim().slice(0, 40);
  const previewSlug = String(raw.previewSlug || '').trim().slice(0, 80);
  const actionDetail = String(raw.actionDetail || '').trim().slice(0, 120);
  const href = String(raw.href || '').trim().slice(0, 240);
  const ts = String(raw.ts || new Date().toISOString());

  const sessionId = String(raw.sessionId || `${orderId}:${clientEmail || company}:${previewSlug || 'portal'}`).slice(0, 120);
  const nowMs = Date.now();
  const dedupKey = `${orderId}:${eventType}:${actionDetail}`;
  const lastMs = recentPings.get(dedupKey) || 0;
  const isDuplicate = !simulated && (nowMs - lastMs) < DEDUP_TTL_MS;
  if (!isDuplicate) {
    recentPings.set(dedupKey, nowMs);
    if (recentPings.size > 400) {
      for (const [k, v] of recentPings.entries()) {
        if (nowMs - v > DEDUP_TTL_MS) recentPings.delete(k);
      }
    }
  }

  const prevSession = sessionTelemetry.get(sessionId);
  const validPrevSession = prevSession && (nowMs - (prevSession.updatedAtMs || 0) < SESSION_TTL_MS) ? prevSession : null;
  const intentProfile = computeBuyerIntentProfile({
    ...raw,
    eventType,
    company,
    actionDetail
  }, validPrevSession);
  sessionTelemetry.set(sessionId, intentProfile.state);
  if (sessionTelemetry.size > 500) {
    for (const [k, v] of sessionTelemetry.entries()) {
      if (nowMs - (v?.updatedAtMs || 0) > SESSION_TTL_MS) sessionTelemetry.delete(k);
    }
  }

  let hotBuyerAlertSent = false;
  let dispatchTriggered = false;

  const gmailUser = String(process.env.GMAIL_USER || '').trim();
  const gmailPass = String(process.env.GMAIL_APP_PASSWORD || '').trim();
  const mailerFn = deps.sendGmailFn || sendGmailTls;
  const fetchFn = deps.fetchFn || globalThis.fetch;

  const sendLiveSideEffects = !isDuplicate && raw.dryRun !== true;
  const alertSubject = `[🔥 HOT BUYER ON PAGE] [${intentProfile.tier} ${intentProfile.score}/100] ${company} — ${eventType} (Order #${orderId})${simulated ? ' [TEST]' : ''}`;
  const alertText = [
    `Live Spy Click Radar (${simulated ? 'Simulated Verification' : 'Live Buyer Activity'})`,
    `Intent Tier: ${intentProfile.tier} (Score: ${intentProfile.score}/100${intentProfile.scoreBreakdown.length ? ` | ${intentProfile.scoreBreakdown.join(', ')}` : ''})`,
    `Behavior Summary: ${intentProfile.behaviorSummary}`,
    `Company: ${company}`,
    `Founder Email: ${clientEmail || 'N/A'}`,
    `Segment: ${segment}`,
    `Action: ${eventType}${actionDetail ? ` (${actionDetail})` : ''}`,
    `Order ID: ${orderId}`,
    `Preview: ${href || (previewSlug ? `https://adsleads.vercel.app/previews/${previewSlug}` : 'https://adsleads.vercel.app')}`,
    `Time: ${ts}`
  ].join('\n');

  if (sendLiveSideEffects && gmailUser && gmailPass && !simulated) {
    try {
      await mailerFn({
        user: gmailUser,
        pass: gmailPass,
        to: HOT_ALERT_RECIPIENT,
        subject: alertSubject,
        text: alertText
      });
      hotBuyerAlertSent = true;
    } catch {
      hotBuyerAlertSent = false;
    }
  }

  const dispatchToken = String(
    process.env.VAULT_DISPATCH_TOKEN || process.env.GITHUB_DISPATCH_TOKEN || process.env.PORTAL_PUSH_TOKEN || ''
  ).trim();
  if (sendLiveSideEffects && dispatchToken && typeof fetchFn === 'function' && !simulated) {
    try {
      const ghRes = await fetchFn(`https://api.github.com/repos/${VAULT_REPO}/dispatches`, {
        method: 'POST',
        headers: {
          Accept: 'application/vnd.github+json',
          Authorization: `Bearer ${dispatchToken}`,
          'User-Agent': 'adsleads-spy-radar/1.0',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          event_type: 'radar_click',
          client_payload: {
            orderId,
            eventType,
            company,
            clientEmail,
            segment,
            previewSlug,
            actionDetail,
            intentScore: intentProfile.score,
            intentTier: intentProfile.tier,
            behaviorSummary: intentProfile.behaviorSummary,
            secondsOnPage: intentProfile.state.secondsOnPage,
            hesitatedOnTier: intentProfile.state.hesitatedOnTier,
            hoveredRow: intentProfile.state.hoveredRow,
            inspectedTier: intentProfile.state.inspectedTier,
            href,
            ts
          }
        })
      });
      dispatchTriggered = Boolean(ghRes && ghRes.ok);
    } catch {
      dispatchTriggered = false;
    }
  }

  return res.status(200).json({
    ok: true,
    tracked: true,
    deduplicated: isDuplicate,
    simulated,
    orderId,
    eventType,
    company,
    segment,
    intentScore: intentProfile.score,
    intentTier: intentProfile.tier,
    scoreBreakdown: intentProfile.scoreBreakdown,
    behaviorSummary: intentProfile.behaviorSummary,
    hotBuyerAlertSent,
    dispatchTriggered,
    warmFollowUpEligible: !simulated && !isDuplicate,
    costUsd: 0,
    ts
  });
}

module.exports = async function handler(req, res) {
  return handleTrack(req, res);
};
module.exports.handleTrack = handleTrack;
module.exports.computeBuyerIntentProfile = computeBuyerIntentProfile;
module.exports.classifyIntentTier = classifyIntentTier;
