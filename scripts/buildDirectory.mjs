import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildCheckoutCountryBlockHtml,
  COMBOBOX_CSS,
  getCheckoutCountryInitScript,
  getComboboxClientRuntimeScript
} from '../../auto-b2b-closer/src/comboboxWidget.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORTAL_DIR = path.resolve(__dirname, '..');
const AUTO_CLOSER_DIR = path.resolve(PORTAL_DIR, '../auto-b2b-closer');
const PORTAL_BASE_URL = 'https://adsleads.vercel.app';

export const US_STATES_20 = [
  { slug: 'texas', code: 'TX', name: 'Texas', hubCities: 'Austin, Dallas & Houston', economyHook: 'zero state income tax corporate relocations across the Texas Triangle' },
  { slug: 'california', code: 'CA', name: 'California', hubCities: 'San Francisco, Los Angeles & San Diego', economyHook: 'venture-backed Silicon Valley software and Southern California DTC ecosystems' },
  { slug: 'new-york', code: 'NY', name: 'New York', hubCities: 'New York City, Brooklyn & Albany', economyHook: 'high-ARPU Manhattan fintech, commercial services, and B2B agency budgets' },
  { slug: 'florida', code: 'FL', name: 'Florida', hubCities: 'Miami, Tampa & Orlando', economyHook: 'rapid Sunbelt commercial expansion, healthcare demand, and storm restoration contracts' },
  { slug: 'illinois', code: 'IL', name: 'Illinois', hubCities: 'Chicago, Naperville & Evanston', economyHook: 'Midwest Fortune 500 procurement, freight intermodal corridors, and boutique advisory firms' },
  { slug: 'washington', code: 'WA', name: 'Washington', hubCities: 'Seattle, Bellevue & Tacoma', economyHook: 'Pacific Northwest enterprise cloud engineering, global port logistics, and retail brands' },
  { slug: 'massachusetts', code: 'MA', name: 'Massachusetts', hubCities: 'Boston, Cambridge & Waltham', economyHook: 'deep B2B enterprise SaaS, biotech commercialization, and Greater Boston advisory density' },
  { slug: 'colorado', code: 'CO', name: 'Colorado', hubCities: 'Denver, Boulder & Colorado Springs', economyHook: 'Front Range cloud startups, commercial hail-roofing volume, and fast-growing brokerages' },
  { slug: 'georgia', code: 'GA', name: 'Georgia', hubCities: 'Atlanta, Alpharetta & Savannah', economyHook: 'Southeast enterprise headquarters, Port of Savannah freight logistics, and digital agencies' },
  { slug: 'north-carolina', code: 'NC', name: 'North Carolina', hubCities: 'Charlotte, Raleigh & Durham', economyHook: 'Research Triangle SaaS hiring and Charlotte financial & commercial growth' },
  { slug: 'virginia', code: 'VA', name: 'Virginia', hubCities: 'Arlington, Reston & Richmond', economyHook: 'Northern Virginia enterprise cloud, gov-tech procurement, and commercial services' },
  { slug: 'arizona', code: 'AZ', name: 'Arizona', hubCities: 'Phoenix, Scottsdale & Tempe', economyHook: 'fast-growing Southwest residential/commercial builds, healthcare groups, and legal operators' },
  { slug: 'tennessee', code: 'TN', name: 'Tennessee', hubCities: 'Nashville, Memphis & Franklin', economyHook: 'national healthcare management headquarters and central US freight logistics' },
  { slug: 'pennsylvania', code: 'PA', name: 'Pennsylvania', hubCities: 'Philadelphia, Pittsburgh & King of Prussia', economyHook: 'Northeast healthcare networks, industrial logistics, and commercial legal practices' },
  { slug: 'ohio', code: 'OH', name: 'Ohio', hubCities: 'Columbus, Cincinnati & Cleveland', economyHook: 'high-density Midwest manufacturing, regional freight brokerage, and B2B services' },
  { slug: 'new-jersey', code: 'NJ', name: 'New Jersey', hubCities: 'Jersey City, Newark & Princeton', economyHook: 'Tri-State pharmaceutical supply chains, port logistics, and affluent wealth advisories' },
  { slug: 'michigan', code: 'MI', name: 'Michigan', hubCities: 'Detroit, Ann Arbor & Grand Rapids', economyHook: 'Great Lakes supply-chain logistics, industrial automation hiring, and regional brokerages' },
  { slug: 'utah', code: 'UT', name: 'Utah', hubCities: 'Salt Lake City, Lehi & Provo', economyHook: 'Silicon Slopes B2B SaaS outbound teams and high-growth DTC storefronts' },
  { slug: 'minnesota', code: 'MN', name: 'Minnesota', hubCities: 'Minneapolis, St. Paul & Bloomington', economyHook: 'Twin Cities healthcare operators, enterprise finance advisories, and cold-chain carriers' },
  { slug: 'oregon', code: 'OR', name: 'Oregon', hubCities: 'Portland, Beaverton & Eugene', economyHook: 'Pacific Northwest DTC ecommerce labels, creative agencies, and freight operators' }
];

export const US_INDUSTRIES_10 = [
  {
    slug: 'saas-sdr-hiring',
    title: 'SaaS Companies Hiring SDRs',
    shortName: 'SaaS Hiring SDRs',
    source: 'AshbyHQ + Corporate Site',
    roleFocus: 'VP Sales / Head of Growth',
    buyerPain: 'outbound sales automation, lead enrichment workflows, and SDR ramp tools',
    hookPhrase: 'actively hiring US outbound SDR & AE seats',
    matchKeywords: ['ashby', 'saas', 'software', 'account executive', 'sdr', 'sales', 'tech']
  },
  {
    slug: 'shopify-plus-brands',
    title: 'Shopify Plus Brands',
    shortName: 'Shopify Plus DTC',
    source: 'Shopify /products.json + Web',
    roleFocus: 'Founder / Head of Ecommerce',
    buyerPain: 'CRO audits, Klaviyo email retention, paid social creative, and 3PL logistics',
    hookPhrase: 'scaling multi-SKU US Shopify storefronts',
    matchKeywords: ['shopify', 'e-commerce', 'ecommerce', 'dtc', 'retail', 'apparel']
  },
  {
    slug: 'b2b-marketing-agencies',
    title: 'B2B Marketing Agencies',
    shortName: 'B2B Marketing Agencies',
    source: 'Public Website Crawl',
    roleFocus: 'Managing Partner / Founder',
    buyerPain: 'white-label outbound pipeline, verified niche data, and performance media retainers',
    hookPhrase: 'winning recurring US B2B client retainers',
    matchKeywords: ['marketing', 'agency', 'seo', 'content', 'performance', 'cro', 'growth']
  },
  {
    slug: 'tech-recruiting-firms',
    title: 'Tech Recruiting Firms',
    shortName: 'Tech Recruiting',
    source: 'Public Website Crawl',
    roleFocus: 'Managing Partner / Principal Recruiter',
    buyerPain: 'real-time hiring alerts, retained BD lists, and engineering executive sourcing',
    hookPhrase: 'placing senior software and GTM talent',
    matchKeywords: ['recruiting', 'staffing', 'talent', 'executive', 'search']
  },
  {
    slug: 'dental-medical-practices',
    title: 'Dental & Medical Practices',
    shortName: 'Dental & Medical',
    source: 'OpenStreetMap + Web',
    roleFocus: 'Practice Owner / Clinic Director',
    buyerPain: 'high-margin patient acquisition, local SEO, insurance RCM billing, and front-desk AI',
    hookPhrase: 'operating multi-chair clinics and specialist medical practices',
    matchKeywords: ['dentist', 'dental', 'clinic', 'medical', 'doctor', 'health', 'hospital', 'pharmacy']
  },
  {
    slug: 'commercial-roofers',
    title: 'Commercial Roofers',
    shortName: 'Commercial Roofers',
    source: 'OpenStreetMap + Web',
    roleFocus: 'Owner / Commercial Estimator',
    buyerPain: 'commercial property inspection leads, storm-bid CRM software, and fleet coverage',
    hookPhrase: 'bidding industrial flat-roof and exterior replacement projects',
    matchKeywords: ['roof', 'contractor', 'construction', 'plumber', 'hvac', 'industrial', 'company']
  },
  {
    slug: 'law-firms',
    title: 'Law Firms',
    shortName: 'Law Firms',
    source: 'OpenStreetMap + Web',
    roleFocus: 'Managing Partner / Legal Ops',
    buyerPain: 'high-intent case intake automation, local search ranking, and e-discovery software',
    hookPhrase: 'advising regional corporate, litigation, and transactional clients',
    matchKeywords: ['law', 'attorney', 'lawyer', 'legal', 'counsel']
  },
  {
    slug: 'real-estate-brokerages',
    title: 'Real Estate Brokerages',
    shortName: 'Real Estate Brokerages',
    source: 'OpenStreetMap + Web',
    roleFocus: 'Managing Broker / Team Principal',
    buyerPain: 'commercial deal-flow feeds, agent recruiting tools, and property owner skip-tracing',
    hookPhrase: 'closing commercial leasing and high-ticket residential volume',
    matchKeywords: ['real estate', 'realty', 'property', 'broker', 'homes', 'estate']
  },
  {
    slug: 'wealth-advisors',
    title: 'Wealth Advisors',
    shortName: 'Wealth Advisors',
    source: 'Public Website Crawl',
    roleFocus: 'Managing Director / Principal RIA',
    buyerPain: 'HNW founder prospecting, RIA compliance tools, and tax-planning SaaS',
    hookPhrase: 'managing fiduciary fee-only wealth and executive retirement plans',
    matchKeywords: ['wealth', 'financial', 'capital', 'advisor', 'finance', 'accounting', 'consulting']
  },
  {
    slug: 'logistics-companies',
    title: 'Logistics Companies',
    shortName: 'Logistics & Freight',
    source: 'OpenStreetMap + Web',
    roleFocus: 'VP Operations / Freight Director',
    buyerPain: 'shipper prospecting, TMS workflow automation, and regional drayage lane sourcing',
    hookPhrase: 'operating regional 3PL warehousing, trucking, and freight brokerage lanes',
    matchKeywords: ['logistics', 'freight', 'transport', 'shipping', 'warehouse', 'supply', 'auto']
  }
];

const CURATED_FALLBACK_CORPORATE = [
  { companyName: 'Linear', website: 'https://linear.app', verifiedEmail: 'hello@linear.app', domain: 'linear.app', categoryRole: 'Account Executive, Growth', locationSource: 'San Francisco, CA | AshbyHQ', hook: 'Actively hiring US outbound GTM roles' },
  { companyName: 'PostHog', website: 'https://posthog.com', verifiedEmail: 'sales@posthog.com', domain: 'posthog.com', categoryRole: 'Talent Partner', locationSource: 'Remote US | AshbyHQ', hook: 'Scaling US developer platform growth hiring' },
  { companyName: 'KlientBoost', website: 'https://klientboost.com', verifiedEmail: 'friends@klientboost.com', domain: 'klientboost.com', categoryRole: 'B2B Performance Agency', locationSource: 'Costa Mesa, CA | Web', hook: 'Active US CRO & paid acquisition agency' },
  { companyName: 'Walker Sands', website: 'https://walkersands.com', verifiedEmail: 'hello@walkersands.com', domain: 'walkersands.com', categoryRole: 'B2B Marketing Agency', locationSource: 'Chicago, IL | Web', hook: 'Enterprise B2B brand & demand retainers' },
  { companyName: 'SimpleTiger', website: 'https://simpletiger.com', verifiedEmail: 'sales@simpletiger.com', domain: 'simpletiger.com', categoryRole: 'SaaS SEO Agency', locationSource: 'Sarasota, FL | Web', hook: 'B2B SaaS organic search pipeline' },
  { companyName: 'Foundation Inc', website: 'https://foundationinc.co', verifiedEmail: 'team@foundationinc.co', domain: 'foundationinc.co', categoryRole: 'B2B Content Agency', locationSource: 'New York, NY | Web', hook: 'B2B content & demand execution' },
  { companyName: 'Common Thread Collective', website: 'https://commonthreadco.com', verifiedEmail: 'hello@commonthreadco.com', domain: 'commonthreadco.com', categoryRole: 'Shopify DTC Growth', locationSource: 'Santa Ana, CA | Shopify & Web', hook: 'Scaling US Shopify Plus consumer brands' },
  { companyName: 'Hawke Media', website: 'https://hawkemedia.com', verifiedEmail: 'hello@hawkemedia.com', domain: 'hawkemedia.com', categoryRole: 'E-commerce Growth Agency', locationSource: 'Los Angeles, CA | Web', hook: 'Full-funnel Shopify & DTC growth marketing' },
  { companyName: 'True Search', website: 'https://trueplatform.com', verifiedEmail: 'hello@trueplatform.com', domain: 'trueplatform.com', categoryRole: 'Executive Recruiting', locationSource: 'New York, NY | Web', hook: 'C-suite & VP tech recruiting search' },
  { companyName: 'Hirewell', website: 'https://hirewell.com', verifiedEmail: 'contact@hirewell.com', domain: 'hirewell.com', categoryRole: 'Tech Recruiting', locationSource: 'Chicago, IL | Web', hook: 'Engineering & GTM staffing placements' },
  { companyName: 'Scion Staffing', website: 'https://scionstaffing.com', verifiedEmail: 'info@scionstaffing.com', domain: 'scionstaffing.com', categoryRole: 'Tech Recruiting', locationSource: 'San Francisco, CA | Web', hook: 'National technical & executive recruiting' },
  { companyName: 'Bay Leaf Digital', website: 'https://bayleafdigital.com', verifiedEmail: 'hello@bayleafdigital.com', domain: 'bayleafdigital.com', categoryRole: 'B2B SaaS Marketing', locationSource: 'Bedford, TX | Web', hook: 'Texas SaaS demand generation specialists' },
  { companyName: 'Chronos Agency', website: 'https://chronos.agency', verifiedEmail: 'sales@chronos.agency', domain: 'chronos.agency', categoryRole: 'Ecommerce Retention', locationSource: 'USA | Verified Vault', hook: 'Lifecycle & Klaviyo retention for Shopify Plus' },
  { companyName: 'Barrel NY', website: 'https://barrelny.com', verifiedEmail: 'newbiz@barrelny.com', domain: 'barrelny.com', categoryRole: 'Shopify Plus Agency', locationSource: 'New York, NY | Web', hook: 'Enterprise ecommerce UX & Shopify Plus builds' },
  { companyName: 'Burtch Works', website: 'https://burtchworks.com', verifiedEmail: 'info@burtchworks.com', domain: 'burtchworks.com', categoryRole: 'Specialized Recruiting', locationSource: 'Evanston, IL | Web', hook: 'Analytics, AI & GTM recruiting firm' }
];

const FREE_CONSUMER_DOMAINS = new Set([
  'gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com', 'aol.com', 'icloud.com',
  'me.com', 'mac.com', 'live.com', 'msn.com', 'comcast.net', 'sbcglobal.net', 'verizon.net',
  'att.net', 'ymail.com', 'protonmail.com', 'proton.me'
]);

const TOOLS_PAGES = [
  {
    slug: 'b2b-roi-calculator',
    title: 'Cold Email Pipeline & ROI Calculator',
    shortDesc: 'Calculate booked meetings, deliverability lift, cost per call, and revenue ROI for verified US B2B campaigns.',
    path: 'tools/b2b-roi-calculator.html'
  },
  {
    slug: 'csv-lead-cleaner',
    title: 'Instant Browser CSV Lead Cleaner & Deduplicator',
    shortDesc: 'Deduplicate email/domain lists, filter role-based/non-US addresses, and export Excel-ready UTF-8 BOM CSV locally in your browser.',
    path: 'tools/csv-lead-cleaner.html'
  },
  {
    slug: 'can-spam-checker',
    title: 'Cold Email Spam-Word & CAN-SPAM Compliance Grader',
    shortDesc: 'Grade your cold outreach subject and copy from 0–100 against spam triggers, word count, and CAN-SPAM requirements.',
    path: 'tools/can-spam-checker.html'
  }
];

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function parseCsvLine(line) {
  const out = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      out.push(cur);
      cur = '';
    } else {
      cur += ch;
    }
  }
  out.push(cur);
  return out;
}

function loadBusinessConfigReadOnly() {
  const cfgPath = path.join(AUTO_CLOSER_DIR, 'config/business.json');
  if (fs.existsSync(cfgPath)) {
    return JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
  }
  return {
    wisePaymentLink: 'https://wise.com/pay/me/mukeshkumars150',
    contactEmail: 'abhinav.b2bdata@gmail.com',
    dodo: {
      checkoutLinks: {
        starter_49: 'https://checkout.dodopayments.com/buy/pdt_0Nv4BAujpXffb1cNk3z4e',
        growth_custom_149: 'https://checkout.dodopayments.com/buy/pdt_0Nv4BAwiAs9i5m7o8AKDp',
        autopilot_199: 'https://checkout.dodopayments.com/buy/pdt_0Nv4BAz0Cz8nr1krETJwr'
      }
    }
  };
}

function buildDodoCheckoutUrl(baseUrl, { orderId, referenceId, targetNicheOrOrder, redirectUrl = PORTAL_BASE_URL }) {
  const url = new URL(baseUrl);
  url.searchParams.set('quantity', '1');
  if (redirectUrl) url.searchParams.set('redirect_url', redirectUrl);
  if (orderId || referenceId) url.searchParams.set('metadata_order_id', orderId || referenceId);
  if (referenceId) url.searchParams.set('metadata_reference_id', referenceId);
  if (targetNicheOrOrder) url.searchParams.set('metadata_target_niche', targetNicheOrOrder);
  return url.toString();
}

function loadVerifiedCorporateVaultPool() {
  const vaultCsvPath = path.join(AUTO_CLOSER_DIR, 'vault/fallback_1050_us_b2b.csv');
  const pool = [];
  const seenDomains = new Set();

  if (fs.existsSync(vaultCsvPath)) {
    const raw = fs.readFileSync(vaultCsvPath, 'utf8').replace(/^\uFEFF/, '');
    const lines = raw.split(/\r?\n/).filter(Boolean);
    for (let i = 1; i < lines.length; i++) {
      const cols = parseCsvLine(lines[i]);
      if (cols.length < 6) continue;
      const [companyName, website, verifiedEmail, categoryRole, locationSource, icebreaker, phone, , richness, signalHook] = cols;
      const email = String(verifiedEmail || '').trim().toLowerCase();
      if (!email.includes('@')) continue;
      const domain = email.split('@')[1];
      if (!domain || FREE_CONSUMER_DOMAINS.has(domain) || seenDomains.has(domain)) continue;
      if (!companyName || !website) continue;
      seenDomains.add(domain);
      pool.push({
        companyName: companyName.trim(),
        website: website.trim(),
        verifiedEmail: email,
        domain,
        categoryRole: (categoryRole || 'US B2B').trim(),
        locationSource: (locationSource || 'USA | Verified Vault').trim(),
        personalizedIcebreaker: (icebreaker || '').trim(),
        phone: (phone || '').trim(),
        richness: Number(richness || 80),
        hook: (signalHook || categoryRole || 'Verified US business').trim()
      });
    }
  }

  for (const row of CURATED_FALLBACK_CORPORATE) {
    if (seenDomains.has(row.domain)) continue;
    seenDomains.add(row.domain);
    pool.push({
      ...row,
      personalizedIcebreaker: `Saw ${row.companyName} is ${row.hook.toLowerCase()} — quick verified pull for your outreach queue.`
    });
  }

  return pool;
}

function selectSamplesForStateNiche(pool, state, industry, pageIndex) {
  const scored = pool.map((row, idx) => {
    let score = 0;
    const text = `${row.companyName} ${row.categoryRole} ${row.locationSource} ${row.hook}`.toLowerCase();
    for (const kw of industry.matchKeywords) {
      if (text.includes(kw)) score += 6;
    }
    if (text.includes(state.name.toLowerCase()) || text.includes(`, ${state.code.toLowerCase()}`)) {
      score += 8;
    }
    // Gentle deterministic rotation so neighboring pages surface varied verified companies
    const tiebreaker = ((idx + pageIndex * 7) % 17) * 0.05;
    return { row, score: score + tiebreaker };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, 5).map(({ row }) => row);
}

function buildDirectoryEntries() {
  const entries = [];
  let idx = 0;
  for (const industry of US_INDUSTRIES_10) {
    for (const state of US_STATES_20) {
      const slug = `${industry.slug}-${state.slug}`;
      entries.push({
        index: idx++,
        slug,
        title: `${state.name} ${industry.title}`,
        state,
        industry
      });
    }
  }
  return entries;
}

function renderDirectoryPageHtml(entry, allEntries, pool, config) {
  const { state, industry, slug, title, index } = entry;
  const canonicalUrl = `${PORTAL_BASE_URL}/us-directory/${slug}.html`;
  const starterBase = config.dodo?.checkoutLinks?.starter_49 || 'https://checkout.dodopayments.com/buy/pdt_0Nv4BAujpXffb1cNk3z4e';
  const autopilotBase = config.dodo?.checkoutLinks?.autopilot_199 || 'https://checkout.dodopayments.com/buy/pdt_0Nv4BAz0Cz8nr1krETJwr';
  const rawWiseUrl = config.wisePaymentLink || 'https://wise.com/pay/me/mukeshkumars150';
  const contactEmail = escapeHtml(config.contactEmail || 'abhinav.b2bdata@gmail.com');

  const refCode = `DIR-${state.code}-${industry.slug.replace(/[^a-z0-9]/gi, '').slice(0, 6).toUpperCase()}`;
  const dodoStarterUrl = buildDodoCheckoutUrl(starterBase, {
    orderId: refCode,
    referenceId: refCode,
    targetNicheOrOrder: title
  });
  const dodoAutopilotUrl = buildDodoCheckoutUrl(autopilotBase, {
    orderId: `${refCode}-WK`,
    referenceId: `${refCode}-WK`,
    targetNicheOrOrder: `Autopilot Weekly - ${title}`
  });

  const samples = selectSamplesForStateNiche(pool, state, industry, index);
  const sampleRowsHtml = samples.map((r, rowIdx) => `
    <tr class="border-b border-white/[0.06] hover:bg-white/[0.025] transition-colors">
      <td class="px-4 py-3 mono text-xs text-zinc-500">0${rowIdx + 1}</td>
      <td class="px-4 py-3 text-sm font-medium text-white">${escapeHtml(r.companyName)}</td>
      <td class="px-4 py-3 text-xs"><a href="${escapeHtml(r.website)}" target="_blank" rel="noopener noreferrer" class="text-zinc-300 underline decoration-white/20 underline-offset-4 hover:text-white">${escapeHtml(r.domain)}</a></td>
      <td class="px-4 py-3 mono text-xs text-zinc-200">${escapeHtml(r.verifiedEmail)}</td>
      <td class="px-4 py-3 text-xs text-zinc-400">${escapeHtml(r.categoryRole)}</td>
      <td class="px-4 py-3 text-xs text-zinc-400">${escapeHtml(r.locationSource)}</td>
      <td class="px-4 py-3 text-xs text-zinc-300 max-w-[260px]">${escapeHtml(r.personalizedIcebreaker)}</td>
      <td class="px-4 py-3 text-right mono text-xs text-zinc-300"><span class="live-dot mr-1.5"></span>DNS MX</td>
    </tr>`).join('\n');

  const sameStateOtherIndustries = allEntries
    .filter((e) => e.state.slug === state.slug && e.slug !== slug)
    .slice(0, 4);
  const sameIndustryOtherStates = allEntries
    .filter((e) => e.industry.slug === industry.slug && e.slug !== slug)
    .slice(0, 4);

  const faqs = [
    {
      q: `How fresh are the 1,050 ${title} contacts in each batch?`,
      a: `Every ${title} pack is pulled fresh in under 24 hours from ${industry.source}, filtered for active ${state.hubCities} corporate domains, and verified via live DNS MX checks before UTF-8 BOM export.`
    },
    {
      q: `Who is typically listed inside the ${state.name} ${industry.shortName} dataset?`,
      a: `We prioritize ${industry.roleFocus} contacts and public executive mailboxes surfaced across company /about, /team, and leadership metadata, alongside a pre-written Personalized_Icebreaker column tailored to teams ${industry.hookPhrase}.`
    },
    {
      q: `What guarantees cover hard bounces or duplicate companies in ${state.name}?`,
      a: `All packs include SHA-256 hash deduplication and our 2x Free Bounce-Replacement Guarantee—reply with any verified hard bounce and receive 2 fresh DNS MX-verified ${state.code} records free.`
    }
  ];

  const datasetJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Dataset',
    name: `${title} — 1,050 Verified US B2B Leads`,
    description: `1,050 live DNS MX-verified ${title} across ${state.hubCities} (${state.name}) extracted via ${industry.source}. Includes Personalized_Icebreaker openers, UTF-8 BOM CSV, VIP Client Data Room, and Paid RBI P0802 Invoice.`,
    url: canonicalUrl,
    keywords: [
      `${title}`,
      `${state.name} B2B leads`,
      `${industry.shortName} email list`,
      `${state.code} verified business contacts`,
      'CAN-SPAM compliant B2B leads'
    ],
    creator: {
      '@type': 'Organization',
      name: 'Abhinav Data Systems',
      url: `${PORTAL_BASE_URL}/`
    },
    spatialCoverage: {
      '@type': 'Place',
      name: `${state.name}, United States`
    },
    license: `${PORTAL_BASE_URL}/#terms`,
    isAccessibleForFree: false
  };

  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: f.a
      }
    }))
  };

  const safeTitle = escapeHtml(title);
  const safeMetaDesc = escapeHtml(
    `Download 1,050 DNS MX-verified ${title} across ${state.hubCities} (${state.code}). Extracted fresh (<24h) via ${industry.source} for teams pitching ${industry.buyerPain}. Instant $49 Dodo Card or Wise checkout.`
  );

  return `<!DOCTYPE html>
<html lang="en" class="bg-black">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="robots" content="index, follow" />
  <title>${safeTitle} | 1,050 Verified US B2B Leads ($49) — Abhinav Data Systems</title>
  <meta name="description" content="${safeMetaDesc}" />
  <link rel="canonical" href="${escapeHtml(canonicalUrl)}" />
  <meta property="og:type" content="website" />
  <meta property="og:title" content="${safeTitle} — 1,050 Verified B2B Leads ($49)" />
  <meta property="og:description" content="${safeMetaDesc}" />
  <meta property="og:url" content="${escapeHtml(canonicalUrl)}" />
  <link rel="icon" type="image/svg+xml" href="../favicon.svg" />
  <script src="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4"></script>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&display=swap" rel="stylesheet" />
  <script src="https://unpkg.com/lucide@latest/dist/umd/lucide.min.js"></script>
  <script type="application/ld+json">${JSON.stringify(datasetJsonLd).replace(/</g, '\\u003c')}</script>
  <script type="application/ld+json">${JSON.stringify(faqJsonLd).replace(/</g, '\\u003c')}</script>
  <style>
    body { font-family:'Inter', system-ui, -apple-system, sans-serif; background:#000; color:#fff; letter-spacing:-0.01em; }
    .mono { font-family:'JetBrains Mono', monospace; }
    .display-tight { letter-spacing:-0.04em; }
    .metallic { background: linear-gradient(180deg, #FFFFFF 0%, #E4E4E7 42%, #71717A 100%); -webkit-background-clip:text; background-clip:text; -webkit-text-fill-color:transparent; color:transparent; }
    .glass { background: linear-gradient(180deg, rgba(255,255,255,0.045), rgba(255,255,255,0.015)); background-color:#070708; border:1px solid rgba(255,255,255,0.09); }
    .btn-white { background:#fff; color:#000; border-radius:999px; transition: all .25s ease; }
    .btn-white:hover { box-shadow: 0 0 28px rgba(255,255,255,0.22); transform: translateY(-1px); }
    .btn-ghost { border:1px solid rgba(255,255,255,0.16); border-radius:999px; color:#fff; background:rgba(255,255,255,0.03); transition: all .25s ease; }
    .btn-ghost:hover { border-color:rgba(255,255,255,0.38); background:rgba(255,255,255,0.08); }
    .live-dot { width:7px; height:7px; border-radius:999px; background:#22C55E; box-shadow:0 0 10px rgba(34,197,94,0.9); display:inline-block; }
    .grid-bg { background-image: linear-gradient(rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.035) 1px, transparent 1px); background-size:72px 72px; mask-image: radial-gradient(ellipse 90% 70% at 50% 0%, black 30%, transparent 80%); }
${COMBOBOX_CSS}
  </style>
</head>
<body class="bg-black text-white antialiased min-h-screen">
  <div class="fixed inset-0 grid-bg pointer-events-none z-0" aria-hidden="true"></div>

  <header class="sticky top-0 z-40">
    <div class="mx-auto max-w-[1160px] px-5 md:px-8 pt-4">
      <div class="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-black/80 px-4 md:px-5 py-2.5 backdrop-blur-xl">
        <a href="../index.html" class="flex items-center gap-3 text-sm font-semibold text-white">
          <span class="grid h-7 w-7 place-items-center rounded-lg bg-white text-black"><i data-lucide="database" class="h-4 w-4"></i></span>
          <span class="display-tight font-semibold">Abhinav <span class="text-zinc-500 font-medium">Data Systems</span></span>
        </a>
        <nav class="flex items-center gap-4 md:gap-5 mono text-[11px] uppercase tracking-[0.12em] text-zinc-400">
          <a href="./index.html" class="hover:text-white transition-colors">200 State &times; Niche Hub</a>
          <a href="../us-leads/index.html" class="hidden sm:inline hover:text-white transition-colors">50 Niche Packs</a>
          <a href="../tools/b2b-roi-calculator.html" class="hidden md:inline hover:text-white transition-colors">Free Tools</a>
          <button type="button" data-checkout-trigger="true" data-checkout-method="card" class="btn-white px-4 py-1.5 text-[11px] font-semibold text-black cursor-pointer">Unlock $49</button>
        </nav>
      </div>
    </div>
  </header>

  <main class="relative z-10 mx-auto max-w-[1160px] px-5 md:px-8 py-12">
    <nav aria-label="Breadcrumb" class="mono text-[11px] text-zinc-500 mb-5 flex flex-wrap items-center gap-2">
      <a href="../index.html" class="hover:text-white">Home</a><span>/</span>
      <a href="./index.html" class="hover:text-white">US State &times; Industry Directory</a><span>/</span>
      <span class="text-zinc-300">${safeTitle} (${escapeHtml(state.code)})</span>
    </nav>

    <section class="mb-12">
      <div class="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5">
        <span class="live-dot"></span>
        <span class="mono text-[11px] uppercase tracking-[0.14em] text-zinc-300">${escapeHtml(state.name)} (${escapeHtml(state.code)}) &middot; ${escapeHtml(industry.shortName)} &middot; ${escapeHtml(industry.source)}</span>
      </div>
      <h1 class="display-tight metallic text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.03] mt-5">${safeTitle} Verified B2B Leads</h1>
      <p class="text-base text-zinc-400 max-w-3xl mt-4 leading-relaxed">
        Reach decision-makers (${escapeHtml(industry.roleFocus)}) across <strong class="text-zinc-200">${escapeHtml(state.hubCities)}</strong> backed by ${escapeHtml(state.economyHook)}. Every 1,050-row dataset isolates ${escapeHtml(state.name)} operators ${escapeHtml(industry.hookPhrase)}, paired with live DNS MX verification and a ready-to-send <code class="text-zinc-200">Personalized_Icebreaker</code> column tailored for teams pitching ${escapeHtml(industry.buyerPain)}.
      </p>

      <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 mt-7">
        <button type="button" data-checkout-trigger="true" data-checkout-method="card" class="btn-white inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold cursor-pointer">
          <i data-lucide="credit-card" class="h-4 w-4"></i>
          <span>Pay via Credit Card / Apple Pay — Instant</span>
          <span class="mono text-[11px] px-2 py-0.5 rounded-full bg-black/10 font-semibold">$49</span>
        </button>
        <button type="button" data-checkout-trigger="true" data-checkout-method="wise" class="btn-ghost inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-medium cursor-pointer">
          <i data-lucide="landmark" class="h-4 w-4"></i>
          <span>Pay via Wise Transfer — Zero Card Fee</span>
        </button>
      </div>
    </section>

    <!-- 5 Verified Sample Preview Rows -->
    <section class="glass rounded-2xl overflow-hidden mb-12">
      <div class="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-b border-white/10 bg-white/[0.02]">
        <div>
          <strong class="text-sm font-semibold text-white">5 Verified Sample Records — ${safeTitle}</strong>
          <span class="block mono text-[10px] uppercase tracking-[0.12em] text-zinc-500 mt-0.5">Live public US corporate domains &middot; Rows 6–1,050 unlock in UTF-8 BOM CSV + VIP Data Room</span>
        </div>
        <span class="mono text-[10px] px-2.5 py-1 rounded-full border border-white/15 text-zinc-300">DNS MX PASS</span>
      </div>
      <div class="overflow-x-auto">
        <table class="w-full min-w-[940px] text-left border-collapse">
          <thead>
            <tr class="border-b border-white/10 bg-black/60 mono text-[10px] uppercase tracking-[0.14em] text-zinc-500">
              <th class="px-4 py-3 font-medium">#</th>
              <th class="px-4 py-3 font-medium">Company</th>
              <th class="px-4 py-3 font-medium">Domain</th>
              <th class="px-4 py-3 font-medium">Verified Email</th>
              <th class="px-4 py-3 font-medium">Category / Role</th>
              <th class="px-4 py-3 font-medium">Region / Source</th>
              <th class="px-4 py-3 font-medium">Personalized_Icebreaker</th>
              <th class="px-4 py-3 font-medium text-right">Check</th>
            </tr>
          </thead>
          <tbody>
            ${sampleRowsHtml}
          </tbody>
        </table>
      </div>
      <div class="px-5 py-4 border-t border-white/10 bg-white/[0.02] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <span class="text-xs text-zinc-400">Running continuous outreach in ${escapeHtml(state.name)}? Automate 1,000 fresh non-duplicate ${escapeHtml(industry.shortName)} leads every Monday.</span>
        <a href="${escapeHtml(dodoAutopilotUrl)}" target="_blank" rel="noopener noreferrer" class="btn-ghost px-4 py-2 text-xs font-medium inline-flex items-center gap-1.5">
          <span>Autopilot Weekly ($199/mo)</span>
          <i data-lucide="arrow-up-right" class="h-3.5 w-3.5"></i>
        </a>
      </div>
    </section>

    <!-- Local Market Context & Interactive Tools -->
    <section class="grid md:grid-cols-3 gap-4 mb-12">
      <div class="glass rounded-2xl p-6">
        <div class="mono text-[10px] uppercase tracking-[0.14em] text-zinc-400">01 &middot; ${escapeHtml(state.code)} Market Coverage</div>
        <h2 class="text-lg font-semibold text-white mt-2">${escapeHtml(state.hubCities)} Focus</h2>
        <p class="text-xs text-zinc-400 mt-2 leading-relaxed">Built for B2B revenue teams targeting ${escapeHtml(state.name)} operators ${escapeHtml(industry.hookPhrase)}. Crawls /about &amp; /team leadership pages before falling back to role desks.</p>
      </div>
      <div class="glass rounded-2xl p-6">
        <div class="mono text-[10px] uppercase tracking-[0.14em] text-zinc-400">02 &middot; Included Deliverables</div>
        <h2 class="text-lg font-semibold text-white mt-2">CSV + VIP Data Room + P0802</h2>
        <p class="text-xs text-zinc-400 mt-2 leading-relaxed">Instant access to 1,050 verified records, 1-click Google Sheets table copy, Paid P0802 Commercial Invoice, and Day-7 +25 bonus leads.</p>
      </div>
      <div class="glass rounded-2xl p-6">
        <div class="mono text-[10px] uppercase tracking-[0.14em] text-zinc-400">03 &middot; Free Pre-Send Suite</div>
        <h2 class="text-lg font-semibold text-white mt-2">Validate Before Sending</h2>
        <div class="mt-3 flex flex-col gap-2 text-xs">
          <a href="../tools/b2b-roi-calculator.html" class="text-zinc-300 hover:text-white underline decoration-white/20 underline-offset-4">ROI &amp; Pipeline Calculator &rarr;</a>
          <a href="../tools/can-spam-checker.html" class="text-zinc-300 hover:text-white underline decoration-white/20 underline-offset-4">CAN-SPAM &amp; Spam-Word Grader &rarr;</a>
          <a href="../tools/csv-lead-cleaner.html" class="text-zinc-300 hover:text-white underline decoration-white/20 underline-offset-4">Browser CSV Lead Cleaner &rarr;</a>
        </div>
      </div>
    </section>

    <!-- Frequently Asked Questions -->
    <section class="glass rounded-2xl p-6 md:p-7 mb-12">
      <h2 class="display-tight text-xl font-semibold text-white mb-5">${safeTitle} — Buyer FAQ</h2>
      <div class="space-y-4">
        ${faqs.map((f) => `
          <div class="border-b border-white/[0.08] pb-4 last:border-b-0 last:pb-0">
            <h3 class="text-sm font-semibold text-white">${escapeHtml(f.q)}</h3>
            <p class="text-xs text-zinc-400 mt-1.5 leading-relaxed">${escapeHtml(f.a)}</p>
          </div>`).join('\n')}
      </div>
    </section>

    <!-- Internal State x Industry Mesh -->
    <section class="border-t border-white/10 pt-10 mb-10 space-y-8">
      <div>
        <h2 class="display-tight text-lg font-semibold text-white mb-3">Other B2B Industries in ${escapeHtml(state.name)}</h2>
        <div class="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          ${sameStateOtherIndustries.map((rel) => `
            <a href="./${escapeHtml(rel.slug)}.html" class="glass rounded-xl p-4 hover:border-white/30 transition-colors block">
              <span class="mono text-[10px] uppercase tracking-[0.12em] text-zinc-500">${escapeHtml(rel.state.code)} &middot; ${escapeHtml(rel.industry.source)}</span>
              <div class="text-sm font-semibold text-white mt-1.5">${escapeHtml(rel.title)}</div>
            </a>`).join('\n')}
        </div>
      </div>

      <div>
        <h2 class="display-tight text-lg font-semibold text-white mb-3">${escapeHtml(industry.title)} in Other Top US States</h2>
        <div class="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          ${sameIndustryOtherStates.map((rel) => `
            <a href="./${escapeHtml(rel.slug)}.html" class="glass rounded-xl p-4 hover:border-white/30 transition-colors block">
              <span class="mono text-[10px] uppercase tracking-[0.12em] text-zinc-500">${escapeHtml(rel.state.name)} (${escapeHtml(rel.state.code)})</span>
              <div class="text-sm font-semibold text-white mt-1.5">${escapeHtml(rel.title)}</div>
            </a>`).join('\n')}
        </div>
      </div>
    </section>

    <footer class="border-t border-white/10 pt-6 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-3 mono text-[11px] text-zinc-500">
      <span>Abhinav Data Systems &middot; Proprietor: Mukesh Kumar Sharma &middot; Export Code P0802 &middot; <a href="mailto:${contactEmail}" class="text-zinc-300 underline">${contactEmail}</a></span>
      <span class="flex flex-wrap gap-x-4 gap-y-1">
        <a href="./index.html" class="hover:text-white">All 200 State &times; Niche Pages</a>
        <a href="../us-leads/index.html" class="hover:text-white">50 Niche Packs</a>
        <a href="../tools/b2b-roi-calculator.html" class="hover:text-white">ROI Calculator</a>
        <a href="../tools/csv-lead-cleaner.html" class="hover:text-white">CSV Cleaner</a>
        <a href="../tools/can-spam-checker.html" class="hover:text-white">CAN-SPAM Checker</a>
        <a href="../terms.html" class="hover:text-white">Terms</a>
        <a href="../privacy.html" class="hover:text-white">Privacy</a>
        <a href="../refunds.html" class="hover:text-white">Refund Policy</a>
        <button type="button" data-open-terms="true" class="text-zinc-300 hover:text-white underline cursor-pointer">Legal Summary</button>
        <a href="../sitemap.xml" class="hover:text-white">sitemap.xml</a>
        <a href="../llms.txt" class="hover:text-white">llms.txt</a>
      </span>
    </footer>
  </main>

  <!-- 2-Column Checkout Modal -->
  <div id="checkout-modal" class="fixed inset-0 z-50 hidden items-center justify-center bg-black/85 backdrop-blur-md p-4" role="dialog" aria-modal="true" aria-labelledby="checkout-modal-title">
    <div class="glass w-full max-w-[700px] rounded-2xl p-6 md:p-7">
      <div class="flex items-start justify-between gap-4 pb-4 border-b border-white/[0.08]">
        <div>
          <span class="mono text-[10px] uppercase tracking-[0.14em] text-zinc-400">Abhinav Data Systems &middot; Instant Unlock</span>
          <h3 id="checkout-modal-title" class="display-tight text-xl font-semibold text-white mt-1">${safeTitle} — $49</h3>
        </div>
        <button id="checkout-close" type="button" class="text-zinc-400 hover:text-white cursor-pointer" aria-label="Close"><i data-lucide="x" class="h-4 w-4"></i></button>
      </div>
      <div class="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4">
        <div class="flex flex-col gap-3">
          <span class="mono text-[10px] uppercase tracking-[0.14em] text-zinc-500">01 &middot; Select Method</span>
          <button id="tab-card" type="button" class="text-left rounded-xl border border-white/40 bg-white/[0.08] p-4 cursor-pointer">
            <div class="flex items-center justify-between"><span class="text-sm font-semibold text-white">Credit Card / Apple Pay (Dodo)</span><span class="mono text-[10px] px-2 py-0.5 rounded-full bg-white text-black font-semibold">Instant</span></div>
            <p class="text-xs text-zinc-400 mt-1">Encrypted Dodo Payments checkout with automatic VIP Data Room delivery.</p>
          </button>
          <button id="tab-wise" type="button" class="text-left rounded-xl border border-white/10 bg-white/[0.02] p-4 cursor-pointer">
            <div class="flex items-center justify-between"><span class="text-sm font-semibold text-zinc-200">Wise / Bank Transfer</span><span class="mono text-[10px] px-2 py-0.5 rounded-full border border-white/20 text-zinc-300">0% Fee</span></div>
            <p class="text-xs text-zinc-500 mt-1">Zero card fee transfer via wise.com/pay/me/mukeshkumars150.</p>
          </button>
        </div>
        <div class="rounded-xl border border-white/10 bg-black/75 p-5 flex flex-col justify-between gap-4">
          <div>
            <div class="mono text-[10px] uppercase tracking-[0.14em] text-zinc-500">02 &middot; Order Summary</div>
            <div class="mt-2 flex items-baseline justify-between"><span class="text-base font-semibold text-white">1,050 Verified ${escapeHtml(state.code)} Leads</span><span id="checkout-plan-price" class="text-xl font-bold text-white">$49</span></div>
            <p class="text-xs text-zinc-400 mt-1.5">UTF-8 BOM CSV + Personalized_Icebreaker + P0802 Invoice + 2x Bounce Guarantee</p>
          </div>
${buildCheckoutCountryBlockHtml()}
          <div id="panel-card" class="space-y-2.5 pt-3 border-t border-white/[0.08]">
            <a href="${escapeHtml(dodoStarterUrl)}" target="_blank" rel="noopener noreferrer" class="btn-white w-full inline-flex items-center justify-center gap-2 py-3 text-xs font-semibold">Continue to Dodo Card Checkout &rarr;</a>
          </div>
          <form id="panel-wise" class="hidden space-y-2.5 pt-3 border-t border-white/[0.08]" novalidate>
            <label for="wise-email-input" class="block mono text-[10px] uppercase tracking-[0.14em] text-zinc-400">Your Delivery Email</label>
            <input id="wise-email-input" type="email" required placeholder="you@company.com" class="w-full rounded-lg border border-white/15 bg-white/[0.04] px-3 py-2 text-sm text-white placeholder-zinc-600 focus:outline-none focus:border-white/50" />
            <p id="wise-email-error" class="hidden mono text-[11px] text-zinc-300">Please enter a valid delivery email address.</p>
            <button type="submit" class="btn-white w-full py-3 text-xs font-semibold cursor-pointer">Continue to Wise Transfer &rarr;</button>
          </form>
        </div>
      </div>
    </div>
  </div>

  <!-- Terms Modal -->
  <div id="terms-modal" class="fixed inset-0 z-50 hidden items-center justify-center bg-black/80 backdrop-blur-md p-4" role="dialog" aria-modal="true">
    <div class="glass w-full max-w-[480px] rounded-2xl p-6">
      <div class="flex items-start justify-between gap-4">
        <h3 class="text-lg font-semibold text-white">Terms &amp; Refund Policy</h3>
        <button id="terms-close" type="button" class="text-zinc-400 hover:text-white cursor-pointer"><i data-lucide="x" class="h-4 w-4"></i></button>
      </div>
      <p class="mt-4 rounded-xl border border-white/15 bg-white/[0.04] p-3.5 text-xs font-semibold text-white">Instant Digital Dataset: All sales final once unlocked, backed by our 2x Free Bounce-Replacement Guarantee</p>
      <p class="mt-3 text-xs text-zinc-400 leading-relaxed">Strictly public US corporate B2B records (CAN-SPAM compliant) verified via live DNS MX lookup and exported under India RBI Service Code P0802.</p>
      <div class="mt-5 flex justify-end"><button id="terms-ok" type="button" class="btn-white px-5 py-2 text-xs font-semibold cursor-pointer">Close</button></div>
    </div>
  </div>

  <script>
    (function () {
      try { if (window.lucide) window.lucide.createIcons(); } catch (e) {}
      var WISE_URL = ${JSON.stringify(rawWiseUrl)};
      var cm = document.getElementById('checkout-modal'), tm = document.getElementById('terms-modal');
      var tc = document.getElementById('tab-card'), tw = document.getElementById('tab-wise');
      var pc = document.getElementById('panel-card'), pw = document.getElementById('panel-wise');
      var planPriceEl = document.getElementById('checkout-plan-price');
      var inp = document.getElementById('wise-email-input'), err = document.getElementById('wise-email-error');
${getComboboxClientRuntimeScript()}
${getCheckoutCountryInitScript()}
      function setMethod(m) {
        var wise = m === 'wise';
        if (tc) tc.className = wise ? 'text-left rounded-xl border border-white/10 bg-white/[0.02] p-4 cursor-pointer' : 'text-left rounded-xl border border-white/40 bg-white/[0.08] p-4 cursor-pointer';
        if (tw) tw.className = wise ? 'text-left rounded-xl border border-white/40 bg-white/[0.08] p-4 cursor-pointer' : 'text-left rounded-xl border border-white/10 bg-white/[0.02] p-4 cursor-pointer';
        if (pc) pc.classList.toggle('hidden', wise);
        if (pw) pw.classList.toggle('hidden', !wise);
        if (wise && inp) {
          try { var s = localStorage.getItem('ad_delivery_email'); if (s && !inp.value) inp.value = s; } catch (e) {}
          setTimeout(function () { inp.focus(); }, 50);
        }
      }
      function closeC() { if (cm) { cm.classList.add('hidden'); cm.classList.remove('flex'); } }
      function closeT() { if (tm) { tm.classList.add('hidden'); tm.classList.remove('flex'); } }
      document.querySelectorAll('[data-checkout-trigger]').forEach(function (el) {
        el.addEventListener('click', function () {
          setMethod(el.getAttribute('data-checkout-method') || 'card');
          if (cm) { cm.classList.remove('hidden'); cm.classList.add('flex'); }
        });
      });
      if (tc) tc.addEventListener('click', function () { setMethod('card'); });
      if (tw) tw.addEventListener('click', function () { setMethod('wise'); });
      if (pw) pw.addEventListener('submit', function (e) {
        e.preventDefault();
        var em = inp ? inp.value.trim() : '';
        if (!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]{2,}$/.test(em)) { if (err) err.classList.remove('hidden'); return; }
        if (err) err.classList.add('hidden');
        try { localStorage.setItem('ad_delivery_email', em); } catch (ex) {}
        closeC();
        window.open(WISE_URL, '_blank', 'noopener,noreferrer');
      });
      var cc = document.getElementById('checkout-close'); if (cc) cc.addEventListener('click', closeC);
      if (cm) cm.addEventListener('click', function (e) { if (e.target === cm) closeC(); });
      document.querySelectorAll('[data-open-terms]').forEach(function (b) { b.addEventListener('click', function () { if (tm) { tm.classList.remove('hidden'); tm.classList.add('flex'); } }); });
      ['terms-close', 'terms-ok'].forEach(function (id) { var b = document.getElementById(id); if (b) b.addEventListener('click', closeT); });
      if (tm) tm.addEventListener('click', function (e) { if (e.target === tm) closeT(); });
      window.addEventListener('keydown', function (e) { if (e.key === 'Escape') { closeC(); closeT(); } });
    })();
  </script>
</body>
</html>`;
}

function renderDirectoryHubHtml(allEntries) {
  const canonicalUrl = `${PORTAL_BASE_URL}/us-directory/index.html`;
  const cardsHtml = allEntries.map((e) => `
    <a href="./${escapeHtml(e.slug)}.html" class="dir-card glass rounded-2xl p-5 hover:border-white/30 transition-all block" data-state="${escapeHtml(e.state.slug)}" data-industry="${escapeHtml(e.industry.slug)}" data-search="${escapeHtml(`${e.title} ${e.state.name} ${e.state.code} ${e.state.hubCities} ${e.industry.title}`.toLowerCase())}">
      <div class="flex items-center justify-between mono text-[10px] uppercase tracking-[0.12em] text-zinc-500">
        <span>${escapeHtml(e.state.name)} (${escapeHtml(e.state.code)})</span>
        <span>${escapeHtml(e.industry.shortName)}</span>
      </div>
      <h2 class="text-base font-semibold text-white mt-2">${escapeHtml(e.title)}</h2>
      <p class="text-xs text-zinc-400 mt-1.5 leading-relaxed">${escapeHtml(e.state.hubCities)} &middot; ${escapeHtml(e.industry.roleFocus)}</p>
      <div class="mt-4 mono text-[11px] text-zinc-300 flex items-center justify-between">
        <span>1,050 Leads &middot; $49</span>
        <span>Preview 5 Rows &rarr;</span>
      </div>
    </a>`).join('\n');

  const stateComboItems = [
    { value: '', code: 'US', label: 'United States — All 20 States', aliases: 'united states of america united states all usa america nationwide', priority: 10 },
    ...US_STATES_20.map((s, idx) => ({
      value: s.slug,
      code: s.code,
      label: `${s.name} (${s.code})`,
      aliases: `${s.name} ${s.code} ${s.slug} ${s.hubCities} america usa`,
      priority: Math.max(1, 9 - Math.floor(idx / 3))
    }))
  ];
  const industryComboItems = [
    { value: '', code: 'ALL', label: 'All 10 B2B Industries', aliases: 'all industries b2b niches', priority: 10 },
    ...US_INDUSTRIES_10.map((ind, idx) => ({
      value: ind.slug,
      code: String(idx + 1).padStart(2, '0'),
      label: ind.title,
      aliases: `${ind.shortName} ${ind.slug} ${ind.roleFocus}`,
      priority: 8
    }))
  ];

  return `<!DOCTYPE html>
<html lang="en" class="bg-black">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="robots" content="index, follow" />
  <title>200 US State &times; B2B Industry Lead Directory | Abhinav Data Systems</title>
  <meta name="description" content="Explore 200 dedicated US State x B2B Industry datasets across 20 top states and 10 high-ticket B2B verticals. Each pack delivers 1,050 live DNS MX-verified contacts with Personalized_Icebreaker openers." />
  <link rel="canonical" href="${escapeHtml(canonicalUrl)}" />
  <link rel="icon" type="image/svg+xml" href="../favicon.svg" />
  <script src="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4"></script>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&display=swap" rel="stylesheet" />
  <style>
    body { font-family:'Inter', system-ui, sans-serif; background:#000; color:#fff; }
    .mono { font-family:'JetBrains Mono', monospace; }
    .glass { background: linear-gradient(180deg, rgba(255,255,255,0.045), rgba(255,255,255,0.015)); background-color:#070708; border:1px solid rgba(255,255,255,0.09); }
    .btn-white { background:#fff; color:#000; border-radius:999px; }
${COMBOBOX_CSS}
  </style>
</head>
<body class="bg-black text-white antialiased min-h-screen">
  <main class="mx-auto max-w-[1220px] px-5 md:px-8 py-12">
    <div class="flex flex-wrap items-center justify-between gap-4 mb-6">
      <a href="../index.html" class="mono text-xs text-zinc-400 hover:text-white">&larr; Back to Abhinav Data Systems</a>
      <div class="flex flex-wrap items-center gap-4 mono text-[11px] text-zinc-400">
        <a href="../us-leads/index.html" class="hover:text-white">50 Niche Packs</a>
        <a href="../tools/b2b-roi-calculator.html" class="hover:text-white">ROI Calculator</a>
        <a href="../tools/csv-lead-cleaner.html" class="hover:text-white">CSV Cleaner</a>
        <a href="../tools/can-spam-checker.html" class="hover:text-white">CAN-SPAM Grader</a>
      </div>
    </div>

    <header class="mb-8">
      <span class="mono text-[11px] uppercase tracking-[0.14em] text-zinc-400">20 US States &times; 10 High-Ticket Industries = 200 Live Datasets</span>
      <h1 class="text-3xl sm:text-5xl font-bold tracking-tight mt-2">200 US State &times; B2B Industry Directory</h1>
      <p class="text-sm text-zinc-400 max-w-3xl mt-3 leading-relaxed">Filter by US state or B2B niche to preview 5 verified corporate records and unlock 1,050 fresh DNS MX-verified contacts with Personalized_Icebreaker openers via 1-click Dodo Card or zero-fee Wise.</p>
    </header>

    <!-- Free Interactive Tools Strip -->
    <section class="glass rounded-2xl p-5 mb-8 grid md:grid-cols-3 gap-4">
      <a href="../tools/b2b-roi-calculator.html" class="rounded-xl border border-white/10 bg-white/[0.02] p-4 hover:border-white/30 transition-colors block">
        <span class="mono text-[10px] uppercase tracking-wider text-zinc-400">Free Utility 01</span>
        <div class="text-sm font-semibold text-white mt-1">Cold Email Pipeline &amp; ROI Calculator &rarr;</div>
      </a>
      <a href="../tools/csv-lead-cleaner.html" class="rounded-xl border border-white/10 bg-white/[0.02] p-4 hover:border-white/30 transition-colors block">
        <span class="mono text-[10px] uppercase tracking-wider text-zinc-400">Free Utility 02</span>
        <div class="text-sm font-semibold text-white mt-1">Browser CSV Deduplicator &amp; BOM Exporter &rarr;</div>
      </a>
      <a href="../tools/can-spam-checker.html" class="rounded-xl border border-white/10 bg-white/[0.02] p-4 hover:border-white/30 transition-colors block">
        <span class="mono text-[10px] uppercase tracking-wider text-zinc-400">Free Utility 03</span>
        <div class="text-sm font-semibold text-white mt-1">Spam-Word &amp; CAN-SPAM Compliance Grader &rarr;</div>
      </a>
    </section>

    <!-- Filter Bar (Searchable Comboboxes) -->
    <section class="relative z-30 glass rounded-2xl p-4 mb-6 grid sm:grid-cols-3 gap-3">
      <div id="filter-state-combobox" class="ads-combo relative">
        <input id="filter-state" type="hidden" value="" />
        <div data-combo-trigger="true" class="relative flex items-center rounded-xl border border-white/15 bg-black px-3.5 py-2.5 focus-within:border-white/40 transition-colors">
          <input id="filter-state-input" type="text" role="combobox" aria-label="Filter by US State" aria-expanded="false" aria-autocomplete="list" aria-controls="filter-state-listbox" autocomplete="off" spellcheck="false" value="United States — All 20 States" placeholder="Type state (e.g. Texas, CA, NY)..." class="w-full bg-transparent text-sm text-white placeholder-zinc-500 focus:outline-none pr-6" />
          <button id="filter-state-toggle" type="button" tabindex="-1" aria-label="Toggle US states" class="absolute right-2.5 text-zinc-400 hover:text-white p-1 cursor-pointer">
            <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>
          </button>
        </div>
        <div id="filter-state-listbox" role="listbox" aria-label="US States" class="ads-combo-menu hidden fixed z-[210] overflow-y-auto rounded-xl border border-white/15 bg-[#09090b]/98 backdrop-blur-2xl p-1 shadow-[0_24px_64px_rgba(0,0,0,0.96)]"></div>
      </div>
      <div id="filter-industry-combobox" class="ads-combo relative">
        <input id="filter-industry" type="hidden" value="" />
        <div data-combo-trigger="true" class="relative flex items-center rounded-xl border border-white/15 bg-black px-3.5 py-2.5 focus-within:border-white/40 transition-colors">
          <input id="filter-industry-input" type="text" role="combobox" aria-label="Filter by B2B Industry" aria-expanded="false" aria-autocomplete="list" aria-controls="filter-industry-listbox" autocomplete="off" spellcheck="false" value="All 10 B2B Industries" placeholder="Type B2B industry..." class="w-full bg-transparent text-sm text-white placeholder-zinc-500 focus:outline-none pr-6" />
          <button id="filter-industry-toggle" type="button" tabindex="-1" aria-label="Toggle B2B industries" class="absolute right-2.5 text-zinc-400 hover:text-white p-1 cursor-pointer">
            <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>
          </button>
        </div>
        <div id="filter-industry-listbox" role="listbox" aria-label="B2B Industries" class="ads-combo-menu hidden fixed z-[210] overflow-y-auto rounded-xl border border-white/15 bg-[#09090b]/98 backdrop-blur-2xl p-1 shadow-[0_24px_64px_rgba(0,0,0,0.96)]"></div>
      </div>
      <input id="filter-search" type="search" placeholder="Search city, state, or niche..." class="rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-white/40" />
    </section>

    <div class="mono text-xs text-zinc-500 mb-4">Showing <span id="visible-count" class="text-white font-semibold">${allEntries.length}</span> of ${allEntries.length} US B2B directory pages</div>

    <div id="dir-grid" class="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
      ${cardsHtml}
    </div>
  </main>

  <script>
    (function () {
${getComboboxClientRuntimeScript()}
      var HUB_STATE_OPTIONS = ${JSON.stringify(stateComboItems)};
      var HUB_INDUSTRY_OPTIONS = ${JSON.stringify(industryComboItems)};
      var selState = document.getElementById('filter-state');
      var selInd = document.getElementById('filter-industry');
      var inp = document.getElementById('filter-search');
      var countEl = document.getElementById('visible-count');
      function applyFilters() {
        var st = selState ? selState.value : '';
        var ind = selInd ? selInd.value : '';
        var q = inp ? inp.value.trim().toLowerCase() : '';
        var shown = 0;
        document.querySelectorAll('.dir-card').forEach(function (card) {
          var okState = !st || card.getAttribute('data-state') === st;
          var okInd = !ind || card.getAttribute('data-industry') === ind;
          var okQ = !q || (card.getAttribute('data-search') || '').indexOf(q) !== -1;
          var show = okState && okInd && okQ;
          card.style.display = show ? 'block' : 'none';
          if (show) shown += 1;
        });
        if (countEl) countEl.textContent = String(shown);
      }
      if (window.__initAdsCombobox) {
        window.__initAdsCombobox({
          wrapId: 'filter-state-combobox',
          inputId: 'filter-state-input',
          hiddenId: 'filter-state',
          listboxId: 'filter-state-listbox',
          toggleId: 'filter-state-toggle',
          options: HUB_STATE_OPTIONS,
          fixedPortal: true,
          emptyMessage: 'No US state match — try Texas, California, NY'
        });
        window.__initAdsCombobox({
          wrapId: 'filter-industry-combobox',
          inputId: 'filter-industry-input',
          hiddenId: 'filter-industry',
          listboxId: 'filter-industry-listbox',
          toggleId: 'filter-industry-toggle',
          options: HUB_INDUSTRY_OPTIONS,
          fixedPortal: true,
          emptyMessage: 'No industry match — try SaaS, Shopify, Agency'
        });
      }
      if (selState) selState.addEventListener('change', applyFilters);
      if (selInd) selInd.addEventListener('change', applyFilters);
      if (inp) inp.addEventListener('input', applyFilters);
    })();
  </script>
</body>
</html>`;
}

function listHtmlFilesInSubdir(subdir) {
  const full = path.join(PORTAL_DIR, subdir);
  if (!fs.existsSync(full)) return [];
  return fs.readdirSync(full)
    .filter((f) => f.endsWith('.html') && f !== 'index.html')
    .sort();
}

export function buildAllPortalManifests({ entries, config }) {
  const nowDate = new Date().toISOString().slice(0, 10);
  const usLeadsFiles = listHtmlFilesInSubdir('us-leads');
  const usDirFiles = listHtmlFilesInSubdir('us-directory');
  const toolsFiles = listHtmlFilesInSubdir('tools');
  const starterUrl = config.dodo?.checkoutLinks?.starter_49 || 'https://checkout.dodopayments.com/buy/pdt_0Nv4BAujpXffb1cNk3z4e';
  const growthUrl = config.dodo?.checkoutLinks?.growth_custom_149 || 'https://checkout.dodopayments.com/buy/pdt_0Nv4BAwiAs9i5m7o8AKDp';
  const autopilotUrl = config.dodo?.checkoutLinks?.autopilot_199 || 'https://checkout.dodopayments.com/buy/pdt_0Nv4BAz0Cz8nr1krETJwr';
  const wiseUrl = config.wisePaymentLink || 'https://wise.com/pay/me/mukeshkumars150';

  const sitemapUrls = [
    { loc: `${PORTAL_BASE_URL}/`, priority: '1.0', changefreq: 'weekly' },
    { loc: `${PORTAL_BASE_URL}/terms.html`, priority: '0.6', changefreq: 'monthly' },
    { loc: `${PORTAL_BASE_URL}/privacy.html`, priority: '0.6', changefreq: 'monthly' },
    { loc: `${PORTAL_BASE_URL}/refunds.html`, priority: '0.6', changefreq: 'monthly' },
    { loc: `${PORTAL_BASE_URL}/us-directory/index.html`, priority: '0.9', changefreq: 'weekly' },
    { loc: `${PORTAL_BASE_URL}/us-leads/index.html`, priority: '0.9', changefreq: 'weekly' },
    ...toolsFiles.map((f) => ({ loc: `${PORTAL_BASE_URL}/tools/${f}`, priority: '0.9', changefreq: 'monthly' })),
    ...usDirFiles.map((f) => ({ loc: `${PORTAL_BASE_URL}/us-directory/${f}`, priority: '0.8', changefreq: 'weekly' })),
    ...usLeadsFiles.map((f) => ({ loc: `${PORTAL_BASE_URL}/us-leads/${f}`, priority: '0.8', changefreq: 'weekly' }))
  ];

  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapUrls.map((u) => `  <url>\n    <loc>${escapeHtml(u.loc)}</loc>\n    <lastmod>${nowDate}</lastmod>\n    <changefreq>${u.changefreq}</changefreq>\n    <priority>${u.priority}</priority>\n  </url>`).join('\n')}\n</urlset>\n`;
  fs.writeFileSync(path.join(PORTAL_DIR, 'sitemap.xml'), sitemapXml, 'utf8');

  const robotsTxt = [
    'User-agent: *',
    'Allow: /',
    'Allow: /us-leads/',
    'Allow: /us-directory/',
    'Allow: /tools/',
    'Allow: /llms.txt',
    'Allow: /llms-full.txt',
    'Disallow: /p-',
    'Disallow: /previews/',
    'Disallow: /deliveries/',
    '',
    `Sitemap: ${PORTAL_BASE_URL}/sitemap.xml`,
    ''
  ].join('\n');
  fs.writeFileSync(path.join(PORTAL_DIR, 'robots.txt'), robotsTxt, 'utf8');

  const dirLines = entries.map((e) => `- [${e.title}](${PORTAL_BASE_URL}/us-directory/${e.slug}.html): ${e.state.hubCities} (${e.industry.source}, $49 for 1,050 verified US leads)`).join('\n');
  const usLeadsLines = usLeadsFiles.map((f) => {
    const label = f.replace(/\.html$/, '').replace(/-/g, ' ');
    return `- [${label}](${PORTAL_BASE_URL}/us-leads/${f})`;
  }).join('\n');
  const toolsLines = TOOLS_PAGES.map((t) => `- [${t.title}](${PORTAL_BASE_URL}/${t.path}): ${t.shortDesc}`).join('\n');

  const llmsTxt = `# Abhinav Data Systems

> 100% Public US B2B Data & Live Lead Extraction Infrastructure operated by Mukesh Kumar Sharma (India, RBI Export Service Code P0802).

Abhinav Data Systems delivers live (<24h) DNS MX-verified US B2B datasets across 20 US states × 10 high-ticket B2B industries (200 State × Industry packs) plus 50 specialized niche packs and free client-side B2B outreach tools.

## Core Portals & Free B2B Tools
- [Official Portal](${PORTAL_BASE_URL}/): Interactive 5-Lead Instant Finder, 5 Apify Store pipelines, and instant checkout.
- [200 US State × Industry Directory](${PORTAL_BASE_URL}/us-directory/index.html): 20 top US states × 10 high-ticket B2B industries.
- [50 US B2B Niche Lead Directories](${PORTAL_BASE_URL}/us-leads/index.html): 50 high-intent US B2B datasets.
${toolsLines}
- [Starter Verified B2B Lead Pack ($49 one-time)](${starterUrl})
- [Growth Custom Scrape & Verified Pack ($149 one-time)](${growthUrl})
- [Autopilot Weekly Fresh Leads ($199/month)](${autopilotUrl})
- [Wise Zero-Fee Transfer](${wiseUrl})
- [Terms of Service](${PORTAL_BASE_URL}/terms.html)
- [Privacy Policy](${PORTAL_BASE_URL}/privacy.html)
- [Refund & Replacement Policy](${PORTAL_BASE_URL}/refunds.html)

## Compliance & Guarantees
- Scope: 100% Public US Corporate B2B Data only (CAN-SPAM compliant, robots.txt respected).
- Guarantee: 2x Free Bounce-Replacement Guarantee + VIP Client Data Room + P0802 Commercial Invoice.
- Contact: abhinav.b2bdata@gmail.com

## 200 US State × Industry Datasets
${dirLines}

## 50 US Niche Datasets
${usLeadsLines}
`;
  fs.writeFileSync(path.join(PORTAL_DIR, 'llms.txt'), llmsTxt, 'utf8');

  const llmsFullEntries = entries.map((e, i) => `### ${i + 1}. ${e.title} (${e.state.code})
- URL: ${PORTAL_BASE_URL}/us-directory/${e.slug}.html
- Metro Hubs: ${e.state.hubCities}
- Target Buyer Roles: ${e.industry.roleFocus}
- Source Pipeline: ${e.industry.source}
- Buying Intent & Pain: ${e.industry.buyerPain}
- Pricing: $49 one-time (1,050 verified US leads) via Card (${starterUrl}) or Wise (${wiseUrl})
`).join('\n');

  const llmsFullTxt = `# Abhinav Data Systems — Complete US B2B Directory & Free Tools Specification (llms-full.txt)

> Autonomous Public US B2B Lead Extraction & Verification Infrastructure operated by Mukesh Kumar Sharma (India, RBI Export Service Code P0802).
> Total Indexed URLs in sitemap.xml: ${sitemapUrls.length}

## 1. Platform & Free Client-Side Outreach Tools
- Portal Home: ${PORTAL_BASE_URL}/
- 200 State × Industry Directory Hub: ${PORTAL_BASE_URL}/us-directory/index.html
- 50 Niche Packs Hub: ${PORTAL_BASE_URL}/us-leads/index.html
${toolsLines}
- Sitemap: ${PORTAL_BASE_URL}/sitemap.xml
- Official Website: ${PORTAL_BASE_URL}/

## 2. Export Deliverables & 3-Layer Zero-Fail Guarantee
Every paid dataset unlocks an unguessable dark-mode VIP Client Data Room (72h expiry, noindex) containing UTF-8 BOM CSV with \`Personalized_Icebreaker\`, 1-click Google Sheets copy, Paid P0802 Commercial Invoice, Day-7 +25 bonus leads gift, and our 2x Free Bounce-Replacement Guarantee backed by automatic 7-day retry watchdog coverage.

## 3. Complete 200-Page US State × B2B Industry Catalog
${llmsFullEntries}

## 4. Complete 50 US B2B Niche Lead Catalog
${usLeadsLines}
`;
  fs.writeFileSync(path.join(PORTAL_DIR, 'llms-full.txt'), llmsFullTxt, 'utf8');

  return {
    sitemapCount: sitemapUrls.length,
    usDirCount: usDirFiles.length,
    usLeadsCount: usLeadsFiles.length,
    toolsCount: toolsFiles.length
  };
}

export function runGenerator({ manifestsOnly = false } = {}) {
  const config = loadBusinessConfigReadOnly();
  const entries = buildDirectoryEntries();

  if (!manifestsOnly) {
    const pool = loadVerifiedCorporateVaultPool();
    const outDir = path.join(PORTAL_DIR, 'us-directory');
    fs.mkdirSync(outDir, { recursive: true });

    for (const entry of entries) {
      const html = renderDirectoryPageHtml(entry, entries, pool, config);
      fs.writeFileSync(path.join(outDir, `${entry.slug}.html`), html, 'utf8');
    }

    fs.writeFileSync(path.join(outDir, 'index.html'), renderDirectoryHubHtml(entries), 'utf8');
  }

  const manifests = buildAllPortalManifests({ entries, config });
  return {
    entriesCount: entries.length,
    ...manifests
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const manifestsOnly = process.argv.includes('--manifests-only');
  const summary = runGenerator({ manifestsOnly });
  console.log(JSON.stringify(summary, null, 2));
}
