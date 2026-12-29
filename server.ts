import dotenv from 'dotenv';
import express from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import { createServer as createViteServer } from 'vite';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

const ALLOWED_MODES = new Set(['auto', 'news', 'scam', 'url']);
const ALLOWED_MIME_TYPES = new Set(['image/png', 'image/jpeg', 'image/webp']);
const MAX_CONTENT_CHARS = 12000;
const MAX_BASE64_LENGTH = 7_000_000; // ~5MB decoded

// Lightweight in-memory rate limiter per IP (privacy-friendly, resets automatically)
const rateBuckets = new Map<string, { count: number; resetAt: number }>();
const RATE_LIMIT_MAX = 25;
const RATE_LIMIT_WINDOW_MS = 5 * 60 * 1000;

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = rateBuckets.get(ip);
  if (!entry || now > entry.resetAt) {
    rateBuckets.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    if (rateBuckets.size > 2000) {
      for (const [key, val] of rateBuckets.entries()) {
        if (now > val.resetAt) rateBuckets.delete(key);
      }
    }
    return true;
  }
  if (entry.count >= RATE_LIMIT_MAX) {
    return false;
  }
  entry.count += 1;
  return true;
}

const URL_SHORTENERS = new Set([
  'bit.ly', 'tinyurl.com', 't.co', 'goo.gl', 'ow.ly', 'is.gd', 'buff.ly',
  'cutt.ly', 'rb.gy', 'shorturl.at', 'rebrand.ly', 'tiny.cc', 't.ly',
]);

const SUSPICIOUS_TLDS = new Set([
  '.xyz', '.top', '.club', '.click', '.loan', '.work', '.zip', '.mov',
  '.gq', '.ml', '.tk', '.cf', '.ga', '.rest', '.surf', '.buzz', '.icu',
  '.vip', '.win', '.bid', '.stream', '.support', '.monster', '.quest',
]);

const BRAND_KEYWORDS = [
  'paypal', 'apple', 'microsoft', 'amazon', 'google', 'netflix', 'facebook',
  'instagram', 'whatsapp', 'chase', 'wellsfargo', 'bankofamerica', 'citibank',
  'hsbc', 'barclays', 'fedex', 'dhl', 'usps', 'ups', 'irs', 'gov', 'hdfc',
  'icici', 'sbi', 'axis', 'binance', 'coinbase', 'stripe', 'dropbox', 'adobe',
];

const HIGH_RISK_PATH_WORDS = [
  'login', 'signin', 'verify', 'update', 'secure', 'kyc', 'account',
  'password', 'otp', 'refund', 'claim', 'reward', 'bonus', 'lottery',
  'wallet', 'unlock', 'confirm', 'suspension', 'suspended', 'urgent',
];

interface UrlSignal {
  label: string;
  status: 'safe' | 'caution' | 'warning';
  detail: string;
}

interface UrlInspection {
  rawUrl: string;
  hostname: string;
  protocol: string;
  isHttps: boolean;
  riskHint: 'low' | 'moderate' | 'high';
  signals: UrlSignal[];
}

function isIpHostname(hostname: string): boolean {
  const ipv4 = /^(?:\d{1,3}\.){3}\d{1,3}$/;
  const ipv6 = /^\[?[0-9a-fA-F:]+\]?$/;
  return ipv4.test(hostname) || (hostname.includes(':') && ipv6.test(hostname));
}

function inspectUrlLexically(rawCandidate: string): UrlInspection | null {
  const trimmed = rawCandidate.trim().replace(/[),.;]+$/, '');
  if (!trimmed) return null;

  const candidateWithScheme = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : trimmed.includes('.') && !trimmed.includes(' ')
      ? `https://${trimmed}`
      : trimmed;

  let parsed: URL;
  try {
    parsed = new URL(candidateWithScheme);
  } catch {
    return null;
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return null;
  }

  const hostname = parsed.hostname.toLowerCase();
  if (!hostname || !hostname.includes('.') && !isIpHostname(hostname)) {
    return null;
  }

  const signals: UrlSignal[] = [];
  let score = 0;

  const explicitHttp = /^http:\/\//i.test(trimmed);
  const isHttps = !explicitHttp && parsed.protocol === 'https:';

  if (explicitHttp) {
    score += 2;
    signals.push({
      label: 'Unencrypted HTTP link',
      status: 'warning',
      detail: 'The submitted URL explicitly uses http:// instead of encrypted https://.',
    });
  } else {
    signals.push({
      label: 'HTTPS protocol',
      status: 'safe',
      detail: 'Uses HTTPS notation. Note that HTTPS alone does NOT prove a site is trustworthy.',
    });
  }

  if (isIpHostname(hostname)) {
    score += 3;
    signals.push({
      label: 'Direct IP address host',
      status: 'warning',
      detail: 'Uses a raw IP address instead of a registered organization domain name.',
    });
  }

  if (hostname.includes('xn--')) {
    score += 3;
    signals.push({
      label: 'Punycode / internationalized domain',
      status: 'warning',
      detail: 'Contains xn-- encoding, which attackers sometimes use to imitate familiar letters.',
    });
  }

  if (trimmed.includes('@')) {
    score += 3;
    signals.push({
      label: 'Embedded @ symbol trick',
      status: 'warning',
      detail: 'URLs with "@" can hide the real destination domain after the symbol.',
    });
  }

  const hostParts = hostname.split('.');
  if (hostParts.length >= 4 && !isIpHostname(hostname)) {
    score += 2;
    signals.push({
      label: 'Deep subdomain nesting',
      status: 'caution',
      detail: `Contains ${hostParts.length} domain labels. Scammers often place trusted names as subdomains on unrelated sites.`,
    });
  }

  const tld = '.' + hostParts[hostParts.length - 1];
  if (SUSPICIOUS_TLDS.has(tld)) {
    score += 2;
    signals.push({
      label: 'Higher-risk domain ending',
      status: 'caution',
      detail: `Ends in "${tld}", a low-cost extension frequently abused for temporary phishing pages.`,
    });
  }

  if (URL_SHORTENERS.has(hostname) || URL_SHORTENERS.has(hostname.replace(/^www\./, ''))) {
    score += 2;
    signals.push({
      label: 'URL shortener detected',
      status: 'caution',
      detail: 'Short links hide the true destination website until clicked.',
    });
  }

  const rootDomain = hostParts.slice(-2).join('.');
  const fullLower = `${hostname}${parsed.pathname}${parsed.search}`.toLowerCase();
  const hyphenCount = (hostname.match(/-/g) || []).length;
  if (hyphenCount >= 2) {
    score += 1;
    signals.push({
      label: 'Multiple hyphens in domain',
      status: 'caution',
      detail: 'Excessive hyphens are common in look-alike domains (e.g., secure-bank-verify-login.example).',
    });
  }

  const matchedBrand = BRAND_KEYWORDS.find((brand) => {
    if (!hostname.includes(brand)) return false;
    return !(
      rootDomain === `${brand}.com` ||
      rootDomain === `${brand}.org` ||
      rootDomain === `${brand}.net` ||
      rootDomain === `${brand}.gov` ||
      rootDomain === `${brand}.co` ||
      hostname.endsWith('.gov') ||
      hostname.endsWith('.gov.in') ||
      hostname.endsWith('.gov.uk')
    );
  });

  if (matchedBrand) {
    score += 2;
    signals.push({
      label: 'Possible brand or agency look-alike',
      status: 'caution',
      detail: `Hostname mentions "${matchedBrand}" on "${rootDomain}". Verify the official domain independently.`,
    });
  }

  const matchedKeywords = HIGH_RISK_PATH_WORDS.filter((kw) => fullLower.includes(kw));
  if (matchedKeywords.length >= 2) {
    score += 2;
    signals.push({
      label: 'Sensitive action keywords in URL',
      status: 'warning',
      detail: `URL contains terms often used in phishing lures: ${matchedKeywords.slice(0, 4).join(', ')}.`,
    });
  } else if (matchedKeywords.length === 1) {
    score += 1;
    signals.push({
      label: 'Action keyword in URL',
      status: 'caution',
      detail: `URL references "${matchedKeywords[0]}". Double-check the root domain before signing in.`,
    });
  }

  if (trimmed.length > 100) {
    score += 1;
    signals.push({
      label: 'Unusually long URL',
      status: 'caution',
      detail: 'Very long links can obscure the actual host name on mobile screens.',
    });
  }

  if (signals.length === 1 && isHttps && score === 0) {
    signals.push({
      label: 'No obvious lexical tricks',
      status: 'safe',
      detail: 'Static structure checks did not find common obfuscation patterns. Always verify context independently.',
    });
  }

  const riskHint: 'low' | 'moderate' | 'high' =
    score >= 4 ? 'high' : score >= 2 ? 'moderate' : 'low';

  return {
    rawUrl: trimmed,
    hostname,
    protocol: parsed.protocol.replace(':', ''),
    isHttps,
    riskHint,
    signals,
  };
}

function extractUrlsFromText(text: string): string[] {
  const matches = text.match(/https?:\/\/[^\s"'<>]+|(?:www\.)?[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+\/[^\s"'<>]*|(?:www\.)[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+/gi) || [];
  const seen = new Set<string>();
  const unique: string[] = [];
  for (const m of matches) {
    const cleaned = m.replace(/[),.;:!?]+$/, '');
    if (!seen.has(cleaned.toLowerCase()) && cleaned.length >= 5) {
      seen.add(cleaned.toLowerCase());
      unique.push(cleaned);
    }
    if (unique.length >= 5) break;
  }
  return unique;
}

function isSafeHttpUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function extractJsonPayload(raw: string): Record<string, unknown> | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1].trim() : trimmed;

  try {
    const parsed = JSON.parse(candidate);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return parsed as Record<string, unknown>;
    }
  } catch {
    // Fallback to finding outermost JSON object
  }

  const start = candidate.indexOf('{');
  const end = candidate.lastIndexOf('}');
  if (start !== -1 && end > start) {
    try {
      const parsed = JSON.parse(candidate.slice(start, end + 1));
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        return parsed as Record<string, unknown>;
      }
    } catch {
      return null;
    }
  }
  return null;
}

interface ScamIndicator {
  id: string;
  label: string;
  detected: boolean;
  note: string;
}

const DEFAULT_INDICATOR_META = [
  { id: 'otp_password', label: 'OTP, PIN, or password request' },
  { id: 'payment_demand', label: 'Suspicious payment or fee demand' },
  { id: 'fake_investment', label: 'Unrealistic profit or investment promise' },
  { id: 'urgent_pressure', label: 'Urgent threats or pressure tactics' },
  { id: 'impersonation', label: 'Bank, brand, or government impersonation' },
  { id: 'suspicious_url', label: 'Suspicious link or look-alike domain' },
];

const SYSTEM_INSTRUCTION = `You are TruthShield AI, a careful, evidence-based misinformation and online scam analysis assistant.

CRITICAL SAFETY & HONESTY RULES:
1. NEVER label content "RED" (Likely Fake or Scam) without concrete red flags or credible contradicting evidence.
2. Clearly distinguish between:
   - "GREEN" (Likely Genuine): Reliable corroboration or straightforward, non-deceptive official/benign content with no red flags.
   - "YELLOW" (Unverified / Needs More Checking): Insufficient evidence to confirm or refute, opinion/satire, ambiguous claims, missing context, or mild caution signs.
   - "RED" (Likely Fake or Scam): Strong, specific evidence of fabrication/misinformation OR clear scam/phishing tactics (OTP theft, advance-fee fraud, impersonation, threats, unrealistic guaranteed profits, deceptive links).
3. If web search results are unavailable or do not clearly confirm/refute a claim, say so plainly and lean toward "YELLOW" rather than guessing.
4. NEVER fabricate URLs, studies, fact-check rulings, or agency names. Do not include invented links in the JSON. Grounded web citations will be attached separately by the server from actual Google Search annotations.
5. Never claim certainty or present "confidenceLevel" as a guaranteed probability of truth. Explain key uncertainties or missing evidence clearly in "uncertaintyNote".
6. Remind users neutrally never to share OTPs, passwords, PINs, or banking credentials when relevant.
7. Analyze screenshots/images carefully for text, sender names, spoofed logos, edited headlines, urgent banners, QR codes, or URLs.

Return ONLY a single valid JSON object (no surrounding commentary, no markdown fences if possible) using this exact structure:
{
  "verdict": "GREEN" | "YELLOW" | "RED",
  "verdictLabel": "Likely Genuine" | "Unverified / Needs More Checking" | "Likely Fake or Scam",
  "contentCategory": "News Article / Claim" | "Scam / Fraud Message" | "Phishing / Website URL" | "Job / Prize Offer" | "Investment / Crypto Offer" | "Government / Bank Alert" | "Social Media Post" | "Screenshot Analysis" | "General Message",
  "assessmentType": "Factual Claim Assessment" | "Scam Risk Assessment" | "URL Safety Assessment" | "Mixed News & Scam Assessment",
  "confidenceLevel": "Low" | "Moderate" | "High",
  "confidenceExplanation": "1 concise sentence explaining why evidence strength is Low/Moderate/High (never claim 100% certainty or mathematical probability).",
  "uncertaintyNote": "1 concise sentence explaining limitations of AI analysis and what still requires human/official verification.",
  "summary": "2 clear, plain-language sentences easy for any age group to understand.",
  "detailedExplanation": "1 concise, thorough paragraph explaining why the content appears genuine, unverified, misleading, or fraudulent.",
  "suspiciousPhrases": [
    { "phrase": "exact quote or visual element", "reason": "short explanation of why it stands out" }
  ],
  "scamTechniques": ["plain-language technique name, if any"],
  "evidencePoints": [
    { "type": "supports_genuine" | "needs_verification" | "red_flag", "detail": "specific observation grounded in input or search results" }
  ],
  "recommendedSteps": ["concrete, calm, actionable step"],
  "scamIndicators": [
    { "id": "otp_password", "label": "OTP, PIN, or password request", "detected": false, "note": "short reason" },
    { "id": "payment_demand", "label": "Suspicious payment or fee demand", "detected": false, "note": "short reason" },
    { "id": "fake_investment", "label": "Unrealistic profit or investment promise", "detected": false, "note": "short reason" },
    { "id": "urgent_pressure", "label": "Urgent threats or pressure tactics", "detected": false, "note": "short reason" },
    { "id": "impersonation", "label": "Bank, brand, or government impersonation", "detected": false, "note": "short reason" },
    { "id": "suspicious_url", "label": "Suspicious link or look-alike domain", "detected": false, "note": "short reason" }
  ],
  "extractedTextFromImage": "brief transcription if an image was provided, otherwise empty string"
}`;

function sanitizeStringArray(val: unknown, maxItems = 8): string[] {
  if (!Array.isArray(val)) return [];
  return val
    .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
    .map((item) => item.trim().slice(0, 400))
    .slice(0, maxItems);
}

function normalizeResult(
  parsed: Record<string, unknown>,
  mode: string,
  urlInspections: UrlInspection[],
  groundingSources: Array<{ url: string; title: string }>,
  liveSearchAttempted: boolean,
  liveSearchPerformed: boolean,
  searchStatusNote: string,
  hadImage: boolean,
  rawFallbackText: string,
) {
  const rawVerdict = String(parsed.verdict || '').toUpperCase();
  const verdict: 'GREEN' | 'YELLOW' | 'RED' =
    rawVerdict === 'GREEN' || rawVerdict === 'RED' ? rawVerdict : 'YELLOW';

  const defaultLabel =
    verdict === 'GREEN'
      ? 'Likely Genuine'
      : verdict === 'RED'
        ? 'Likely Fake or Scam'
        : 'Unverified / Needs More Checking';

  const rawConfidence = String(parsed.confidenceLevel || '');
  const confidenceLevel: 'Low' | 'Moderate' | 'High' =
    rawConfidence === 'High' || rawConfidence === 'Low' ? rawConfidence : 'Moderate';

  const suspiciousPhrases = Array.isArray(parsed.suspiciousPhrases)
    ? parsed.suspiciousPhrases
        .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
        .map((item) => ({
          phrase: String(item.phrase || '').trim().slice(0, 200),
          reason: String(item.reason || '').trim().slice(0, 320),
        }))
        .filter((item) => item.phrase.length > 0)
        .slice(0, 8)
    : [];

  const evidencePoints = Array.isArray(parsed.evidencePoints)
    ? parsed.evidencePoints
        .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
        .map((item) => {
          const t = String(item.type || '');
          const type: 'supports_genuine' | 'needs_verification' | 'red_flag' =
            t === 'supports_genuine' || t === 'red_flag' ? t : 'needs_verification';
          return {
            type,
            detail: String(item.detail || '').trim().slice(0, 420),
          };
        })
        .filter((item) => item.detail.length > 0)
        .slice(0, 8)
    : [];

  const incomingIndicators = Array.isArray(parsed.scamIndicators) ? parsed.scamIndicators : [];
  const scamIndicators: ScamIndicator[] = DEFAULT_INDICATOR_META.map((meta) => {
    const match = incomingIndicators.find(
      (item): item is Record<string, unknown> =>
        Boolean(item && typeof item === 'object' && item.id === meta.id),
    );
    return {
      id: meta.id,
      label: meta.label,
      detected: Boolean(match?.detected),
      note: match && typeof match.note === 'string' && match.note.trim()
        ? match.note.trim().slice(0, 240)
        : match?.detected
          ? 'Potential warning sign observed in the submission.'
          : 'No clear sign detected in the submitted text.',
    };
  });

  // Cross-check static URL inspection so obvious lexical flags are reflected accurately
  if (urlInspections.some((u) => u.riskHint === 'high')) {
    const urlInd = scamIndicators.find((i) => i.id === 'suspicious_url');
    if (urlInd && !urlInd.detected) {
      urlInd.detected = true;
      urlInd.note = 'Static link inspection detected high-risk URL traits (check the URL panel below).';
    }
  }

  return {
    id: `chk_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    timestamp: new Date().toISOString(),
    mode,
    isDemo: false,
    hadImage,
    verdict,
    verdictLabel:
      typeof parsed.verdictLabel === 'string' && parsed.verdictLabel.trim()
        ? parsed.verdictLabel.trim().slice(0, 80)
        : defaultLabel,
    contentCategory:
      typeof parsed.contentCategory === 'string' && parsed.contentCategory.trim()
        ? parsed.contentCategory.trim().slice(0, 60)
        : mode === 'url'
          ? 'Phishing / Website URL'
          : mode === 'news'
            ? 'News Article / Claim'
            : mode === 'scam'
              ? 'Scam / Fraud Message'
              : hadImage
                ? 'Screenshot Analysis'
                : 'General Message',
    assessmentType:
      typeof parsed.assessmentType === 'string' && parsed.assessmentType.trim()
        ? parsed.assessmentType.trim().slice(0, 60)
        : mode === 'url'
          ? 'URL Safety Assessment'
          : mode === 'scam'
            ? 'Scam Risk Assessment'
            : 'Factual Claim Assessment',
    confidenceLevel,
    confidenceExplanation:
      typeof parsed.confidenceExplanation === 'string' && parsed.confidenceExplanation.trim()
        ? parsed.confidenceExplanation.trim().slice(0, 320)
        : 'Confidence reflects the strength of available cues and evidence — not a guaranteed probability of truth.',
    uncertaintyNote:
      typeof parsed.uncertaintyNote === 'string' && parsed.uncertaintyNote.trim()
        ? parsed.uncertaintyNote.trim().slice(0, 360)
        : 'AI verification can miss newly created scams, subtle satire, or local updates. Always confirm critical claims with official sources.',
    summary:
      typeof parsed.summary === 'string' && parsed.summary.trim()
        ? parsed.summary.trim().slice(0, 500)
        : rawFallbackText.slice(0, 350) || 'Analysis completed with limited structured detail.',
    detailedExplanation:
      typeof parsed.detailedExplanation === 'string' && parsed.detailedExplanation.trim()
        ? parsed.detailedExplanation.trim().slice(0, 1200)
        : rawFallbackText.slice(0, 800) || 'Review the evidence points and recommended steps carefully before acting on this content.',
    suspiciousPhrases,
    scamTechniques: sanitizeStringArray(parsed.scamTechniques, 6),
    evidencePoints: evidencePoints.length > 0
      ? evidencePoints
      : [{ type: 'needs_verification', detail: 'Independently verify claims through official organizations before trusting or sharing.' }],
    recommendedSteps: sanitizeStringArray(parsed.recommendedSteps, 6).length > 0
      ? sanitizeStringArray(parsed.recommendedSteps, 6)
      : [
          'Do not click links or share OTPs, passwords, or payment details.',
          'Check the official website or verified contact number directly.',
        ],
    scamIndicators,
    groundingSources,
    liveSearchAttempted,
    liveSearchPerformed,
    searchStatusNote,
    urlInspections,
    extractedTextFromImage:
      typeof parsed.extractedTextFromImage === 'string'
        ? parsed.extractedTextFromImage.trim().slice(0, 1200)
        : '',
  };
}

function extractGroundingSources(interaction: { steps?: Array<Record<string, unknown>> }): {
  sources: Array<{ url: string; title: string }>;
  searchPerformed: boolean;
} {
  const sourcesByUrl = new Map<string, { url: string; title: string }>();
  let searchPerformed = false;

  for (const step of interaction.steps ?? []) {
    if (step.type === 'google_search_call' || step.type === 'google_search_result') {
      searchPerformed = true;
    }
    if (step.type === 'model_output' && Array.isArray(step.content)) {
      for (const block of step.content) {
        if (block && typeof block === 'object' && block.type === 'text' && Array.isArray(block.annotations)) {
          for (const ann of block.annotations) {
            if (
              ann &&
              typeof ann === 'object' &&
              ann.type === 'url_citation' &&
              typeof ann.url === 'string' &&
              isSafeHttpUrl(ann.url)
            ) {
              searchPerformed = true;
              if (!sourcesByUrl.has(ann.url)) {
                let fallbackTitle = ann.url;
                try {
                  fallbackTitle = new URL(ann.url).hostname.replace(/^www\./, '');
                } catch {
                  // ignore
                }
                sourcesByUrl.set(ann.url, {
                  url: ann.url,
                  title:
                    typeof ann.title === 'string' && ann.title.trim()
                      ? ann.title.trim().slice(0, 120)
                      : fallbackTitle,
                });
              }
            }
          }
        }
      }
    }
  }

  return {
    sources: Array.from(sourcesByUrl.values()).slice(0, 8),
    searchPerformed,
  };
}

function formatApiError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  if (/API_KEY_INVALID|invalid api key|PERMISSION_DENIED|403/i.test(raw)) {
    return {
      status: 502,
      message: 'The Gemini API key could not be authenticated. Please check the key configured in Settings > Secrets.',
    };
  }
  if (/RESOURCE_EXHAUSTED|429|quota/i.test(raw)) {
    return {
      status: 429,
      message: 'AI verification quota is temporarily reached. Please wait a moment and try again.',
    };
  }
  if (/fetch failed|ENOTFOUND|ETIMEDOUT/i.test(raw)) {
    return {
      status: 503,
      message: 'Could not reach the verification service right now. Please check your connection and retry.',
    };
  }
  return {
    status: 500,
    message: 'Analysis could not be completed right now. Please try again with shorter text or a clearer screenshot.',
  };
}

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', true);
app.use(express.json({ limit: '8mb' }));

// Security headers
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'TruthShield AI' });
});

app.post('/api/analyze', async (req, res) => {
  const clientIp = req.ip || 'unknown';
  if (!checkRateLimit(clientIp)) {
    res.status(429).json({
      error: 'Too many verification requests in a short window. Please wait a couple of minutes and try again.',
    });
    return;
  }

  if (!process.env.GEMINI_API_KEY) {
    res.status(503).json({
      error: 'The verification backend is not yet configured with a Gemini API key. Please configure GEMINI_API_KEY in Settings > Secrets.',
    });
    return;
  }

  const body = req.body;
  if (!body || typeof body !== 'object') {
    res.status(400).json({ error: 'Invalid request payload.' });
    return;
  }

  const rawContent = typeof body.content === 'string' ? body.content.trim() : '';
  const mode = typeof body.mode === 'string' && ALLOWED_MODES.has(body.mode) ? body.mode : 'auto';
  const enableLiveSearch = body.enableLiveSearch !== false;

  const hasImage = typeof body.imageBase64 === 'string' && body.imageBase64.length > 0;
  const imageMimeType = typeof body.imageMimeType === 'string' ? body.imageMimeType : '';
  const imageBase64 = hasImage ? String(body.imageBase64).replace(/^data:image\/[a-z]+;base64,/i, '') : '';

  if (rawContent.length > MAX_CONTENT_CHARS) {
    res.status(400).json({
      error: `Please keep pasted content under ${MAX_CONTENT_CHARS.toLocaleString()} characters.`,
    });
    return;
  }

  if (hasImage) {
    if (!ALLOWED_MIME_TYPES.has(imageMimeType)) {
      res.status(400).json({ error: 'Unsupported image format. Please upload a PNG, JPG, or WebP screenshot.' });
      return;
    }
    if (imageBase64.length > MAX_BASE64_LENGTH) {
      res.status(400).json({ error: 'Screenshot file is too large. Please upload an image under 5 MB.' });
      return;
    }
  }

  if (rawContent.length < 3 && !hasImage) {
    res.status(400).json({
      error: 'Please paste a message, claim, article, or website URL — or upload a screenshot to analyze.',
    });
    return;
  }

  // Static lexical URL inspection (never fetches external URLs from the server)
  const candidateUrls =
    mode === 'url' && rawContent
      ? [rawContent.split(/\s+/)[0]]
      : extractUrlsFromText(rawContent);

  const urlInspections: UrlInspection[] = candidateUrls
    .map((candidate) => inspectUrlLexically(candidate))
    .filter((item): item is UrlInspection => item !== null);

  const modeGuidance =
    mode === 'news'
      ? 'Focus heavily on fact-checking claims, distinguishing verified facts from unverified rumors, opinion, satire, or misleading framing.'
      : mode === 'scam'
        ? 'Focus heavily on social engineering, fraud patterns, OTP/password requests, urgency, payment demands, impersonation, and deceptive offers.'
        : mode === 'url'
          ? 'Focus heavily on domain authenticity, phishing risk, look-alike branding, and whether this URL pattern matches legitimate official websites.'
          : 'Auto-detect whether this submission is a news claim, scam/fraud message, phishing URL, mixed content, or screenshot.';

  const inspectionSummary =
    urlInspections.length > 0
      ? `\n\nServer-side static URL inspection (no live page fetch performed):\n${JSON.stringify(
          urlInspections.map((u) => ({
            url: u.rawUrl,
            hostname: u.hostname,
            isHttps: u.isHttps,
            lexicalRiskHint: u.riskHint,
            signals: u.signals.map((s) => `${s.label}: ${s.detail}`),
          })),
        )}`
      : '';

  const textPrompt = `Verification mode: ${mode.toUpperCase()}
${modeGuidance}
${enableLiveSearch ? 'Use Google Search when helpful to verify factual claims, known scam campaigns, or official domains. Only cite what search genuinely shows.' : 'Live web search is disabled for this request. Analyze strictly from the submitted content and explicitly note that live web sources were NOT checked.'}

Submitted text:
"""
${rawContent || '(No text provided — analyze the attached screenshot image.)'}
"""${inspectionSummary}`;

  const inputPayload = hasImage
    ? [
        { type: 'image' as const, mime_type: imageMimeType, data: imageBase64 },
        { type: 'text' as const, text: textPrompt },
      ]
    : textPrompt;

  try {
    let interaction: { output_text?: string; steps?: Array<Record<string, unknown>> };
    let liveSearchPerformed = false;
    let groundingSources: Array<{ url: string; title: string }> = [];
    let searchStatusNote = '';

    if (enableLiveSearch) {
      try {
        interaction = (await ai.interactions.create({
          model: 'gemini-helium',
          input: inputPayload,
          system_instruction: SYSTEM_INSTRUCTION,
          tools: [{ type: 'google_search' }],
          store: false,
        })) as { output_text?: string; steps?: Array<Record<string, unknown>> };

        const extracted = extractGroundingSources(interaction);
        groundingSources = extracted.sources;
        liveSearchPerformed = extracted.searchPerformed;
        searchStatusNote = liveSearchPerformed
          ? groundingSources.length > 0
            ? `Live web search checked and returned ${groundingSources.length} reference link${groundingSources.length === 1 ? '' : 's'}.`
            : 'Live web search was queried, though no citable public links were returned for this specific submission.'
          : 'The analysis completed without live web search citations for this submission.';
      } catch (searchErr) {
        // Fallback transparently without google_search if search tool is unavailable
        const msg = searchErr instanceof Error ? searchErr.message : String(searchErr);
        if (/API_KEY_INVALID|PERMISSION_DENIED|403|429|RESOURCE_EXHAUSTED/i.test(msg)) {
          throw searchErr;
        }
        interaction = (await ai.interactions.create({
          model: 'gemini-helium',
          input: `${textPrompt}\n\nNote: Live web search could not be run for this request. Clearly state that no live sources were checked.`,
          system_instruction: SYSTEM_INSTRUCTION,
          store: false,
        })) as { output_text?: string; steps?: Array<Record<string, unknown>> };
        liveSearchPerformed = false;
        searchStatusNote = 'Live web search was unavailable for this check; assessment relies on content analysis and structural cues only.';
      }
    } else {
      interaction = (await ai.interactions.create({
        model: 'gemini-helium',
        input: textPrompt,
        system_instruction: SYSTEM_INSTRUCTION,
        store: false,
      })) as { output_text?: string; steps?: Array<Record<string, unknown>> };
      liveSearchPerformed = false;
      searchStatusNote = 'Live web search was turned off for this check. Assessment is based solely on text/visual patterns and static URL inspection.';
    }

    const rawText = interaction.output_text?.trim() || '';
    const parsed = extractJsonPayload(rawText) || {};

    const result = normalizeResult(
      parsed,
      mode,
      urlInspections,
      groundingSources,
      enableLiveSearch,
      liveSearchPerformed,
      searchStatusNote,
      hasImage,
      rawText,
    );

    res.json({
      result: {
        ...result,
        inputPreview: rawContent
          ? rawContent.slice(0, 180)
          : hasImage
            ? result.extractedTextFromImage.slice(0, 180) || 'Uploaded screenshot image'
            : 'Submission',
      },
    });
  } catch (err) {
    const formatted = formatApiError(err);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

async function startServer() {
  if (!IS_PRODUCTION) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`TruthShield AI server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
