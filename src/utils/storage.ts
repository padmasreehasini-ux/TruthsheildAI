import { ReportEntry, VerificationResult } from '../types';

const HISTORY_KEY = 'truthshield_history_v1';
const REPORTS_KEY = 'truthshield_reports_v1';
const MAX_HISTORY_ITEMS = 12;

export function loadHistory(): VerificationResult[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.slice(0, MAX_HISTORY_ITEMS) : [];
  } catch {
    return [];
  }
}

export function saveHistoryItem(item: VerificationResult): VerificationResult[] {
  const existing = loadHistory().filter((entry) => entry.id !== item.id);
  const next = [item, ...existing].slice(0, MAX_HISTORY_ITEMS);
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors gracefully
  }
  return next;
}

export function clearHistory(): void {
  try {
    localStorage.removeItem(HISTORY_KEY);
  } catch {
    // Ignore
  }
}

export function loadReports(): ReportEntry[] {
  try {
    const raw = localStorage.getItem(REPORTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.slice(0, 30) : [];
  } catch {
    return [];
  }
}

export function saveReport(report: ReportEntry): ReportEntry[] {
  const existing = loadReports();
  const next = [report, ...existing].slice(0, 30);
  try {
    localStorage.setItem(REPORTS_KEY, JSON.stringify(next));
  } catch {
    // Ignore
  }
  return next;
}

export function isSafeHttpUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

/**
 * Checks client-side before submission whether text appears to contain
 * sensitive personal data (credit cards, SSNs, or explicit password/OTP values).
 */
export function detectSensitiveData(text: string): string[] {
  const warnings: string[] = [];

  if (/\b(?:\d[ -]*?){13,16}\b/.test(text)) {
    warnings.push('possible payment card number');
  }
  if (/\b\d{3}-\d{2}-\d{4}\b/.test(text)) {
    warnings.push('possible government ID / SSN format');
  }
  if (/(?:my\s+(?:otp|pin|password|passcode)\s+(?:is|:|=)\s*[^\s,;]+)/i.test(text)) {
    warnings.push('explicit password, PIN, or OTP value');
  }
  if (/(?:cvv|cvc)\s*(?:is|:|=)?\s*\d{3,4}\b/i.test(text)) {
    warnings.push('card security code (CVV)');
  }

  return warnings;
}

export function formatResultAsText(result: VerificationResult): string {
  const lines = [
    `TruthShield AI Verification Summary`,
    result.isDemo ? `[DEMO RESULT — Illustrative example, not a live check]` : `[AI Verification Result]`,
    `Verdict: ${result.verdict} — ${result.verdictLabel}`,
    `Category: ${result.contentCategory} (${result.assessmentType})`,
    `Evidence Confidence: ${result.confidenceLevel} (Not a guaranteed probability of truth)`,
    ``,
    `Summary: ${result.summary}`,
    ``,
    `Explanation: ${result.detailedExplanation}`,
    ``,
    `Uncertainty & Limitations: ${result.uncertaintyNote}`,
    ``,
    `Recommended Next Steps:`,
    ...result.recommendedSteps.map((s) => `- ${s}`),
  ];

  if (result.groundingSources.length > 0) {
    lines.push('', 'Reference Links Returned by Web Search:');
    for (const src of result.groundingSources) {
      lines.push(`- ${src.title}: ${src.url}`);
    }
  } else {
    lines.push('', `Web Search Note: ${result.searchStatusNote}`);
  }

  return lines.join('\n');
}
