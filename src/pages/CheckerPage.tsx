import { AlertTriangle, ShieldAlert } from 'lucide-react';
import {
  DEMO_SAMPLES,
  NEWS_VISUAL_SRC,
  SCAM_VISUAL_SRC,
} from '../data/samples';
import { VerificationMode, VerificationResult } from '../types';
import { VerificationInput } from '../components/VerificationInput';
import { ResultsDashboard } from '../components/ResultsDashboard';

interface CheckerPageProps {
  checkerMode: 'news' | 'scam' | 'url';
  text: string;
  onTextChange: (value: string) => void;
  imagePreview: string | null;
  imageName: string | null;
  onImageSelect: (file: File | null) => void;
  enableLiveSearch: boolean;
  onToggleLiveSearch: (value: boolean) => void;
  onSubmit: () => void;
  isLoading: boolean;
  error: string | null;
  onClearError: () => void;
  currentResult: VerificationResult | null;
  onSelectDemo: (result: VerificationResult, sampleText: string, sampleMode: VerificationMode) => void;
  onReport: (result: VerificationResult) => void;
  resultsAnchorRef: React.RefObject<HTMLDivElement | null>;
}

const PAGE_COPY = {
  news: {
    kicker: 'Fake News & Claim Verification',
    title: 'Fake News Checker',
    subtitle:
      'Paste a news article, viral WhatsApp forward, government alert, or social media post to separate supported facts from unverified rumors.',
    placeholder:
      'Paste the headline, article excerpt, viral forward, or claim you want to check…',
    cta: 'CHECK CLAIM',
    visual: NEWS_VISUAL_SRC,
    visualAlt: 'Abstract faceted crystal prism representing factual clarity',
    guidanceTitle: 'What this checker evaluates',
    guidanceItems: [
      'Identifies absolute or sensationalized phrasing often used in viral rumors',
      'Checks available public sources via Google Search when Live Search is enabled',
      'Clearly labels claims as Likely Genuine, Unverified, or Likely Fake — never guessing',
      'Highlights missing authorship, dates, or citations that require independent checks',
    ],
  },
  scam: {
    kicker: 'Fraud & Social Engineering Analysis',
    title: 'Scam Detector',
    subtitle:
      'Inspect suspicious SMS texts, emails, job offers, online shopping messages, lottery prizes, and WhatsApp forwards for fraud red flags.',
    placeholder:
      'Paste the suspicious text message, email, job offer, investment pitch, or alert…',
    cta: 'ANALYZE SCAM RISK',
    visual: SCAM_VISUAL_SRC,
    visualAlt: 'Frosted glass lock and protective shield symbolizing message security',
    guidanceTitle: 'Six major warning signs we scan for',
    guidanceItems: [
      'Direct or indirect requests for OTPs, PINs, passwords, or CVV codes',
      'Advance-fee payment demands, refundable deposits, or gift card requests',
      'Unrealistic guaranteed crypto, stock, or daily-rating earnings promises',
      'Artificial urgency, account-freeze threats, and bank/agency impersonation',
    ],
  },
  url: {
    kicker: 'Safe Link & Phishing Inspection',
    title: 'URL Safety Checker',
    subtitle:
      'Inspect any suspicious website link structurally without opening it. Detect look-alike branding, URL shorteners, raw IP hosts, and risky endings.',
    placeholder:
      'Paste the website link to inspect (for example: https://example.com/verify)…',
    cta: 'INSPECT URL',
    visual: NEWS_VISUAL_SRC,
    visualAlt: 'Abstract layered glass lens reflecting safe link inspection',
    guidanceTitle: 'How links are safely checked',
    guidanceItems: [
      'We NEVER open or load suspicious URLs in your browser or on our server',
      'Structural analysis checks HTTPS, IP hosts, punycode, "@" tricks, and shorteners',
      'Detects misleading brand keywords placed on unrelated domains or deep subdomains',
      'Remember: HTTPS alone only encrypts traffic — phishing sites often use HTTPS too',
    ],
  },
};

export function CheckerPage({
  checkerMode,
  text,
  onTextChange,
  imagePreview,
  imageName,
  onImageSelect,
  enableLiveSearch,
  onToggleLiveSearch,
  onSubmit,
  isLoading,
  error,
  onClearError,
  currentResult,
  onSelectDemo,
  onReport,
  resultsAnchorRef,
}: CheckerPageProps) {
  const copy = PAGE_COPY[checkerMode];
  const samples = DEMO_SAMPLES.filter((s) => s.mode === checkerMode);

  return (
    <div className="space-y-12 pt-8 sm:pt-12">
      {/* Split Header */}
      <section className="grid items-stretch gap-8 lg:grid-cols-12">
        <div className="flex flex-col justify-center lg:col-span-7">
          <p className="text-sm font-medium text-violet-300">{copy.kicker}</p>
          <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl">
            {copy.title}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-300">
            {copy.subtitle}
          </p>

          <ul className="mt-6 grid gap-2.5 text-sm text-slate-300 sm:grid-cols-2">
            {copy.guidanceItems.map((item) => (
              <li key={item} className="glass-subtle rounded-xl px-3.5 py-2.5 leading-snug">
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative overflow-hidden rounded-2xl border border-slate-400/15 bg-slate-950/60 lg:col-span-5">
          <img
            src={copy.visual}
            alt={copy.visualAlt}
            referrerPolicy="no-referrer"
            className="h-56 w-full object-cover lg:h-full"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#060916]/85 via-[#060916]/20 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-5">
            <p className="text-xs font-medium text-violet-200">{copy.guidanceTitle}</p>
            <p className="mt-1 text-sm text-slate-200">
              Evidence-first checks designed to explain why a message looks safe, uncertain, or
              suspicious.
            </p>
          </div>
        </div>
      </section>

      {/* Prominent safety banner for Scam Detector and URL Checker */}
      {checkerMode === 'scam' && (
        <div
          role="note"
          className="flex items-start gap-3 rounded-2xl border border-rose-400/35 bg-rose-950/35 px-5 py-4 text-sm text-rose-100"
        >
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-rose-300" aria-hidden="true" />
          <p>
            <span className="font-semibold">Important security reminder:</span> Never share
            passwords, OTPs, PINs, card CVVs, or banking details with any caller, SMS sender, or
            website link — even if they claim to be your bank or a government agency.
          </p>
        </div>
      )}

      {checkerMode === 'url' && (
        <div
          role="note"
          className="flex items-start gap-3 rounded-2xl border border-amber-400/35 bg-amber-950/30 px-5 py-4 text-sm text-amber-100"
        >
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" aria-hidden="true" />
          <p>
            <span className="font-semibold">Do not click unknown links to test them.</span> Paste
            the copied link text here instead so we can examine its domain structure safely.
          </p>
        </div>
      )}

      {/* Main Checker Input */}
      <VerificationInput
        mode={checkerMode}
        showModeTabs={false}
        text={text}
        onTextChange={onTextChange}
        imagePreview={imagePreview}
        imageName={imageName}
        onImageSelect={onImageSelect}
        enableLiveSearch={enableLiveSearch}
        onToggleLiveSearch={onToggleLiveSearch}
        onSubmit={onSubmit}
        isLoading={isLoading}
        error={error}
        onClearError={onClearError}
        placeholder={copy.placeholder}
        ctaLabel={copy.cta}
      />

      {/* Mode-specific Demo Samples */}
      {samples.length > 0 && (
        <section>
          <p className="text-sm font-medium text-slate-300">
            Sample demo examples (illustrative previews):
          </p>
          <div className="mt-3 grid gap-4 md:grid-cols-2">
            {samples.map((sample) => (
              <button
                key={sample.id}
                type="button"
                onClick={() => onSelectDemo(sample.result, sample.snippet, sample.mode)}
                className="glass-panel flex flex-col items-start rounded-xl p-5 text-left transition-colors hover:border-violet-400/40 hover:bg-slate-900/75"
              >
                <p className="text-xs text-violet-300">
                  {sample.category} · Demo Sample
                </p>
                <h3 className="mt-1 font-display text-base font-semibold text-white">
                  {sample.title}
                </h3>
                <p className="mt-2 line-clamp-2 font-mono text-xs text-slate-400">
                  {sample.snippet}
                </p>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Active Result Dashboard */}
      <div ref={resultsAnchorRef} className="scroll-mt-24">
        {currentResult && (
          <ResultsDashboard result={currentResult} onReport={onReport} />
        )}
      </div>
    </div>
  );
}
