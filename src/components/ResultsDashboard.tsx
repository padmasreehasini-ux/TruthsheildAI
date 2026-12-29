import { useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Flag,
  Globe,
  Info,
  Link2,
  Share2,
  ShieldAlert,
  ShieldCheck,
  ShieldQuestion,
} from 'lucide-react';
import { VerificationResult } from '../types';
import { formatResultAsText, isSafeHttpUrl } from '../utils/storage';

interface ResultsDashboardProps {
  result: VerificationResult;
  onReport: (result: VerificationResult) => void;
}

const VERDICT_CONFIG = {
  GREEN: {
    container: 'border-emerald-400/35 bg-gradient-to-br from-emerald-950/55 via-slate-900/75 to-slate-950/80',
    iconBox: 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30',
    heading: 'text-emerald-300',
    label: 'GREEN — Likely Genuine',
    Icon: ShieldCheck,
  },
  YELLOW: {
    container: 'border-amber-400/35 bg-gradient-to-br from-amber-950/45 via-slate-900/75 to-slate-950/80',
    iconBox: 'bg-amber-500/20 text-amber-300 border border-amber-400/30',
    heading: 'text-amber-300',
    label: 'YELLOW — Unverified / Needs More Checking',
    Icon: ShieldQuestion,
  },
  RED: {
    container: 'border-rose-400/35 bg-gradient-to-br from-rose-950/50 via-slate-900/75 to-slate-950/80',
    iconBox: 'bg-rose-500/20 text-rose-300 border border-rose-400/30',
    heading: 'text-rose-300',
    label: 'RED — Likely Fake or Scam',
    Icon: ShieldAlert,
  },
};

export function ResultsDashboard({ result, onReport }: ResultsDashboardProps) {
  const [copied, setCopied] = useState(false);
  const [shareNote, setShareNote] = useState<string | null>(null);

  const cfg = VERDICT_CONFIG[result.verdict];
  const VerdictIcon = cfg.Icon;
  const detectedScamCount = result.scamIndicators.filter((i) => i.detected).length;
  const safeSources = result.groundingSources.filter((s) => isSafeHttpUrl(s.url));

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(formatResultAsText(result));
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setShareNote('Copy is unavailable in this browser context.');
      setTimeout(() => setShareNote(null), 2600);
    }
  };

  const handleShare = async () => {
    const shareText = formatResultAsText(result);
    if (navigator.share) {
      try {
        await navigator.share({
          title: `TruthShield AI: ${result.verdictLabel}`,
          text: shareText,
        });
        return;
      } catch {
        // User cancelled or share unavailable — fall through to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(shareText);
      setShareNote('Summary copied to clipboard for easy sharing.');
      setTimeout(() => setShareNote(null), 2600);
    } catch {
      setShareNote('Unable to share automatically. Use the Copy button to select text.');
      setTimeout(() => setShareNote(null), 2600);
    }
  };

  return (
    <section
      aria-label="Verification results dashboard"
      className="animate-fade-up space-y-6"
    >
      {/* Demo disclosure banner */}
      {result.isDemo && (
        <div className="flex items-start gap-2.5 rounded-xl border border-violet-400/30 bg-violet-950/35 px-4 py-3 text-sm text-violet-100">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-violet-300" aria-hidden="true" />
          <p>
            <span className="font-semibold">{result.demoLabel || 'Demo Result'}:</span> This is a
            pre-written illustrative example so you can preview how TruthShield AI formats findings.
            Click <span className="font-semibold">VERIFY NOW</span> on your own text, link, or
            screenshot for a live Gemini analysis.
          </p>
        </div>
      )}

      {/* Primary Verdict Header Card */}
      <div className={`rounded-2xl border p-6 backdrop-blur-xl sm:p-7 ${cfg.container}`}>
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex items-start gap-4">
            <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${cfg.iconBox}`}>
              <VerdictIcon className="h-6 w-6" aria-hidden="true" />
            </div>
            <div>
              <p className={`text-sm font-semibold tracking-wide ${cfg.heading}`}>
                {cfg.label}
              </p>
              <h2 className="mt-1 font-display text-2xl font-bold text-white sm:text-[26px]">
                {result.verdictLabel}
              </h2>
              <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-300 sm:text-sm">
                <span>{result.contentCategory}</span>
                <span aria-hidden="true" className="text-slate-500">·</span>
                <span>{result.assessmentType}</span>
                {result.hadImage && (
                  <>
                    <span aria-hidden="true" className="text-slate-500">·</span>
                    <span>Screenshot analyzed</span>
                  </>
                )}
                <span aria-hidden="true" className="text-slate-500">·</span>
                <span className="tabular-nums">
                  {new Date(result.timestamp).toLocaleString(undefined, {
                    month: 'short',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              </div>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-400/25 bg-slate-900/70 px-3.5 py-2 text-xs font-medium text-slate-100 transition-colors hover:bg-slate-800 sm:text-sm"
            >
              {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
              {copied ? 'Copied' : 'Copy Results'}
            </button>
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-400/25 bg-slate-900/70 px-3.5 py-2 text-xs font-medium text-slate-100 transition-colors hover:bg-slate-800 sm:text-sm"
            >
              <Share2 className="h-4 w-4" />
              Share
            </button>
            <button
              type="button"
              onClick={() => onReport(result)}
              className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-lg border border-rose-400/30 bg-rose-500/15 px-3.5 py-2 text-xs font-medium text-rose-100 transition-colors hover:bg-rose-500/25 sm:text-sm"
            >
              <Flag className="h-4 w-4" />
              Report
            </button>
          </div>
        </div>

        {shareNote && (
          <p className="mt-3 text-xs text-violet-200">{shareNote}</p>
        )}

        <p className="mt-5 max-w-3xl text-base leading-relaxed text-slate-100">
          {result.summary}
        </p>

        {/* Confidence & Uncertainty Row */}
        <div className="mt-6 grid gap-4 border-t border-slate-400/15 pt-5 md:grid-cols-2">
          <div>
            <p className="text-xs font-medium text-slate-400">
              Evidence Confidence Level (Qualitative)
            </p>
            <p className="mt-1 text-base font-semibold text-white">
              {result.confidenceLevel} confidence
            </p>
            <p className="mt-1 text-sm leading-relaxed text-slate-300">
              {result.confidenceExplanation}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-400">
              Important Uncertainty Note
            </p>
            <p className="mt-1 text-sm leading-relaxed text-slate-300">
              {result.uncertaintyNote}
            </p>
          </div>
        </div>
      </div>

      {/* Detailed Explanation + Evidence Grid */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="glass-panel rounded-2xl p-6 lg:col-span-7">
          <h3 className="font-display text-lg font-semibold text-white">
            Detailed Explanation
          </h3>
          <p className="mt-3 text-[15px] leading-relaxed text-slate-300">
            {result.detailedExplanation}
          </p>

          {result.extractedTextFromImage && (
            <div className="mt-5 border-t border-slate-400/12 pt-4">
              <p className="text-xs font-medium text-slate-400">Text detected from screenshot</p>
              <p className="mt-1.5 rounded-lg bg-slate-950/60 p-3 font-mono text-xs leading-relaxed text-slate-300">
                {result.extractedTextFromImage}
              </p>
            </div>
          )}

          {/* Suspicious Phrases */}
          <div className="mt-6 border-t border-slate-400/12 pt-5">
            <h4 className="font-display text-base font-semibold text-white">
              Suspicious Words or Phrases
            </h4>
            {result.suspiciousPhrases.length > 0 ? (
              <ul className="mt-3 divide-y divide-slate-400/10">
                {result.suspiciousPhrases.map((item, idx) => (
                  <li key={`${item.phrase}-${idx}`} className="py-3 first:pt-0 last:pb-0">
                    <p className="font-mono text-sm font-medium text-amber-200">
                      “{item.phrase}”
                    </p>
                    <p className="mt-1 text-sm text-slate-300">{item.reason}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-sm text-slate-400">
                No distinctly manipulative phrases were flagged in this submission.
              </p>
            )}
          </div>

          {result.scamTechniques.length > 0 && (
            <div className="mt-5 border-t border-slate-400/12 pt-4">
              <p className="text-xs font-medium text-slate-400">Common techniques observed</p>
              <p className="mt-1.5 text-sm text-slate-200">
                {result.scamTechniques.join(' · ')}
              </p>
            </div>
          )}
        </div>

        {/* Evidence + Reference Links */}
        <div className="glass-panel flex flex-col gap-6 rounded-2xl p-6 lg:col-span-5">
          <div>
            <h3 className="font-display text-lg font-semibold text-white">
              Evidence Supporting Assessment
            </h3>
            <ul className="mt-3 space-y-3">
              {result.evidencePoints.map((point, idx) => {
                const icon =
                  point.type === 'supports_genuine' ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
                  ) : point.type === 'red_flag' ? (
                    <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" aria-hidden="true" />
                  ) : (
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
                  );
                const label =
                  point.type === 'supports_genuine'
                    ? 'Supports legitimacy'
                    : point.type === 'red_flag'
                      ? 'Warning sign'
                      : 'Needs checking';
                return (
                  <li key={idx} className="flex items-start gap-2.5 text-sm">
                    {icon}
                    <div>
                      <span className="font-medium text-slate-100">{label}: </span>
                      <span className="text-slate-300">{point.detail}</span>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Grounded Web Search Links */}
          <div className="border-t border-slate-400/12 pt-5">
            <div className="flex items-center gap-2">
              <Globe className="h-4 w-4 text-violet-300" aria-hidden="true" />
              <h3 className="font-display text-base font-semibold text-white">
                Reference Links &amp; Search Status
              </h3>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
              {result.searchStatusNote}
            </p>

            {safeSources.length > 0 ? (
              <ul className="mt-3 space-y-2">
                {safeSources.map((src) => (
                  <li key={src.url}>
                    <a
                      href={src.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between gap-2 rounded-lg border border-slate-400/15 bg-slate-950/50 px-3 py-2 text-sm text-violet-200 transition-colors hover:border-violet-400/40 hover:bg-violet-950/35"
                    >
                      <span className="truncate">{src.title}</span>
                      <ExternalLink className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-xs text-slate-500">
                No external links are shown unless genuinely returned by live web search. TruthShield
                AI never invents source URLs.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Scam Warning Signs Checklist */}
      <div className="glass-panel rounded-2xl p-6">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <h3 className="font-display text-lg font-semibold text-white">
              Scam Warning Signs Check
            </h3>
            <p className="mt-1 text-sm text-slate-400">
              Screening across six frequent fraud indicators.{' '}
              <span className="tabular-nums font-medium text-slate-200">
                {detectedScamCount} of {result.scamIndicators.length}
              </span>{' '}
              flagged in this submission.
            </p>
          </div>
          <p className="text-xs font-medium text-amber-200">
            Never share OTPs, passwords, PINs, or banking details.
          </p>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {result.scamIndicators.map((indicator) => (
            <div
              key={indicator.id}
              className={`rounded-xl border p-4 ${
                indicator.detected
                  ? 'border-rose-400/30 bg-rose-950/25'
                  : 'border-slate-400/12 bg-slate-950/35'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <p className="text-sm font-semibold text-slate-100">{indicator.label}</p>
                <span
                  className={`shrink-0 text-xs font-semibold ${
                    indicator.detected ? 'text-rose-300' : 'text-emerald-300'
                  }`}
                >
                  {indicator.detected ? 'Flagged' : 'Clear'}
                </span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-300">{indicator.note}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Static URL Inspection Breakdown */}
      {result.urlInspections.length > 0 && (
        <div className="glass-panel rounded-2xl p-6">
          <div className="flex items-center gap-2">
            <Link2 className="h-5 w-5 text-violet-300" aria-hidden="true" />
            <h3 className="font-display text-lg font-semibold text-white">
              Static URL Structure Inspection
            </h3>
          </div>
          <p className="mt-1 text-xs text-slate-400">
            Links are inspected structurally without opening them directly, protecting you from
            unsafe redirects or tracking pixels.
          </p>

          <div className="mt-4 divide-y divide-slate-400/12">
            {result.urlInspections.map((inspection, idx) => (
              <div key={`${inspection.rawUrl}-${idx}`} className="py-4 first:pt-0 last:pb-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="break-all font-mono text-sm text-slate-100">
                    {inspection.rawUrl}
                  </p>
                  <span
                    className={`text-xs font-semibold ${
                      inspection.riskHint === 'high'
                        ? 'text-rose-300'
                        : inspection.riskHint === 'moderate'
                          ? 'text-amber-300'
                          : 'text-emerald-300'
                    }`}
                  >
                    Structural risk hint: {inspection.riskHint}
                  </span>
                </div>
                <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                  {inspection.signals.map((sig, sIdx) => (
                    <li
                      key={sIdx}
                      className="rounded-lg bg-slate-950/50 px-3 py-2 text-xs text-slate-300"
                    >
                      <span
                        className={`font-semibold ${
                          sig.status === 'warning'
                            ? 'text-rose-300'
                            : sig.status === 'caution'
                              ? 'text-amber-300'
                              : 'text-emerald-300'
                        }`}
                      >
                        {sig.label}:
                      </span>{' '}
                      {sig.detail}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recommended Next Steps */}
      <div className="glass-panel rounded-2xl p-6">
        <h3 className="font-display text-lg font-semibold text-white">
          Recommended Next Steps
        </h3>
        <ol className="mt-3 space-y-2.5">
          {result.recommendedSteps.map((step, idx) => (
            <li key={idx} className="flex items-start gap-3 text-[15px] text-slate-200">
              <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-violet-500/20 font-mono text-xs font-semibold text-violet-200 tabular-nums">
                {idx + 1}
              </span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
