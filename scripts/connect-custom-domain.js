import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DEFAULT_PORTAL_DIR = path.resolve(__dirname, '..');
const DEFAULT_CLOSER_DIR = path.resolve(DEFAULT_PORTAL_DIR, '../auto-b2b-closer');

export function normalizeDomainInput(raw = '') {
  const cleaned = String(raw || '')
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, '')
    .replace(/\/.*$/, '')
    .replace(/^www\./, '');
  if (!/^[a-z0-9][a-z0-9.-]*\.[a-z]{2,}$/.test(cleaned)) {
    throw new Error(`Invalid custom domain "${raw}". Expected e.g. abhinavdata.tech`);
  }
  return cleaned;
}

function replaceKnownBaseUrls(content, newBaseUrl) {
  let out = content;
  // Replace GitHub Pages portal URL (only base portal links, not github repo URLs)
  out = out.replace(/https:\/\/abhinavplp1234-alt\.github\.io\/abhinav-data-portal/g, newBaseUrl);
  // Replace prior *.vercel.app short portal URLs if switching later to a .tech/.software custom domain
  out = out.replace(/https:\/\/(?:abhinavdata|adsdata|adsleads)[a-z0-9-]*\.vercel\.app/gi, newBaseUrl);
  return out;
}

function walkAndRewritePortalFiles(dir, { newBaseUrl, newContactEmail, oldContactEmail = 'abhinav.b2bdata@gmail.com' }) {
  let touched = 0;
  const exts = new Set(['.html', '.xml', '.txt', '.mjs', '.js', '.json']);
  const stack = [dir];

  while (stack.length > 0) {
    const cur = stack.pop();
    if (!fs.existsSync(cur)) continue;
    for (const ent of fs.readdirSync(cur, { withFileTypes: true })) {
      if (ent.name === '.git' || ent.name === 'node_modules' || ent.name === '.vercel') continue;
      const full = path.join(cur, ent.name);
      if (ent.isDirectory()) {
        stack.push(full);
        continue;
      }
      if (!exts.has(path.extname(ent.name))) continue;
      // Do not rewrite this script's own literal regex patterns
      if (path.resolve(full) === __filename) continue;

      const orig = fs.readFileSync(full, 'utf8');
      let updated = replaceKnownBaseUrls(orig, newBaseUrl);
      if (newContactEmail) {
        updated = updated.split(oldContactEmail).join(newContactEmail);
      }
      if (updated !== orig) {
        fs.writeFileSync(full, updated, 'utf8');
        touched += 1;
      }
    }
  }
  return touched;
}

function updateCloserFiles(closerDir, { domain, newBaseUrl, newContactEmail }) {
  if (!fs.existsSync(closerDir)) return { configUpdated: false, sourceFilesUpdated: 0 };

  let configUpdated = false;
  const cfgPath = path.join(closerDir, 'config', 'business.json');
  if (fs.existsSync(cfgPath)) {
    const cfg = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
    cfg.portalUrl = `${newBaseUrl}/`;
    cfg.customDomain = domain;
    if (newContactEmail) cfg.contactEmail = newContactEmail;
    fs.writeFileSync(cfgPath, `${JSON.stringify(cfg, null, 2)}\n`, 'utf8');
    configUpdated = true;
  }

  const targetRelativeFiles = [
    'src/previewBuilder.js',
    'src/polarSetup.js',
    'src/fulfillment.js',
    'src/deliveryWatchdog.js',
    'src/outreach.js',
    'src/replyReader.js',
    'src/store.js',
    'src/leadEngine.js',
    'src/inboxBrain.js',
    'src/pitchComposer.js',
    'src/seoGenerator.js',
    'src/sanity-check.js'
  ];

  let sourceFilesUpdated = 0;
  for (const rel of targetRelativeFiles) {
    const full = path.join(closerDir, rel);
    if (!fs.existsSync(full)) continue;
    const orig = fs.readFileSync(full, 'utf8');
    const updated = replaceKnownBaseUrls(orig, newBaseUrl);
    if (updated !== orig) {
      fs.writeFileSync(full, updated, 'utf8');
      sourceFilesUpdated += 1;
    }
  }

  return { configUpdated, sourceFilesUpdated };
}

/**
 * Applies custom domain configuration locally across abhinav-data-portal and auto-b2b-closer:
 *  - Writes CNAME
 *  - Rewrites canonical URLs & sitemap.xml/llms.txt/HTML portal URLs
 *  - Switches display contact emails to founder@<domain> for Cloudflare Email Routing
 *  - Updates auto-b2b-closer config & portal defaults
 */
export function applyCustomDomainConfig({
  domain,
  contactEmail = '',
  portalDir = DEFAULT_PORTAL_DIR,
  closerDir = DEFAULT_CLOSER_DIR
} = {}) {
  const cleanDomain = normalizeDomainInput(domain);
  const newBaseUrl = `https://${cleanDomain}`;
  const resolvedContactEmail = contactEmail || `founder@${cleanDomain}`;

  fs.writeFileSync(path.join(portalDir, 'CNAME'), `${cleanDomain}\n`, 'utf8');
  const portalFilesUpdated = walkAndRewritePortalFiles(portalDir, {
    newBaseUrl,
    newContactEmail: resolvedContactEmail
  });
  const closerResult = updateCloserFiles(closerDir, {
    domain: cleanDomain,
    newBaseUrl,
    newContactEmail: resolvedContactEmail
  });

  return {
    domain: cleanDomain,
    baseUrl: newBaseUrl,
    contactEmail: resolvedContactEmail,
    portalFilesUpdated,
    ...closerResult
  };
}

/**
 * 1-Command Custom Domain Binder:
 *  1) Applies local CNAME, sitemap.xml, preview defaults & founder@<domain> routing email
 *  2) Binds domain to Vercel (`vercel domains add <domain>` + `vercel deploy --prod --yes`)
 *  3) Prints exact Cloudflare DNS + Email Routing setup steps
 */
export function connectCustomDomain({
  domain,
  contactEmail = '',
  portalDir = DEFAULT_PORTAL_DIR,
  closerDir = DEFAULT_CLOSER_DIR,
  bindVercel = true,
  execFn = execFileSync
} = {}) {
  const applied = applyCustomDomainConfig({ domain, contactEmail, portalDir, closerDir });
  const vercelCmd = process.platform === 'win32' ? 'vercel.cmd' : 'vercel';

  let vercelBound = false;
  let vercelError = null;
  if (bindVercel) {
    try {
      execFn(vercelCmd, ['domains', 'add', applied.domain], { cwd: portalDir, stdio: 'inherit', shell: process.platform === 'win32' });
      execFn(vercelCmd, ['deploy', '--prod', '--yes'], { cwd: portalDir, stdio: 'inherit', shell: process.platform === 'win32' });
      vercelBound = true;
    } catch (err) {
      vercelError = String(err?.message || err);
    }
  }

  return {
    ...applied,
    vercelBound,
    vercelError,
    cloudflareDns: {
      aRecord: { type: 'A', name: '@', value: '76.76.21.21', proxyStatus: 'DNS only (recommended for Vercel SSL)' },
      cnameWww: { type: 'CNAME', name: 'www', value: 'cname.vercel-dns.com', proxyStatus: 'DNS only' }
    },
    cloudflareEmailRouting: {
      customAddress: applied.contactEmail,
      destinationEmail: process.env.GMAIL_USER || 'abhinav.b2bdata@gmail.com',
      action: 'Forward to verified destination'
    }
  };
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === __filename;
if (isMain) {
  const args = process.argv.slice(2);
  const rawDomain = args.find((a) => !a.startsWith('--'));
  if (!rawDomain) {
    console.error('Usage: node scripts/connect-custom-domain.js <mydomain.tech> [--contact=founder@mydomain.tech] [--skip-vercel]');
    process.exit(1);
  }
  const contactArg = args.find((a) => a.startsWith('--contact='));
  const contactEmail = contactArg ? contactArg.slice('--contact='.length) : '';
  const bindVercel = !args.includes('--skip-vercel');
  const res = connectCustomDomain({ domain: rawDomain, contactEmail, bindVercel });
  console.log(JSON.stringify(res, null, 2));
}
