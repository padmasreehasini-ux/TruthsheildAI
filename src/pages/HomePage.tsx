import { ArrowRight, Link2, Newspaper, ShieldAlert, ShieldCheck } from 'lucide-react';
import {
  COMMON_SCAM_GUIDES,
  DEMO_SAMPLES,
  HERO_VISUAL_SRC,
} from '../data/samples';
import { PageId, VerificationMode, VerificationResult } from '../types';
import { VerificationInput } from '../components/VerificationInput';
import { ResultsDashboard } from '../components/ResultsDashboard';
import { HistorySection } from '../components/HistorySection';

interface HomePageProps {
  mode: VerificationMode;
  onModeChange: (mode: VerificationMode) => void;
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
  history: VerificationResult[];
  onSelectHistory: (item: VerificationResult) => void;
  onClearHistory: () => void;
  onReport: (result: VerificationResult) => void;
  onNavigate: (page: PageId) => void;
  resultsAnchorRef: React.RefObject<HTMLDivElement | null>;
}

export function HomePage({
  mode,
  onModeChange,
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
  history,
  onSelectHistory,
  onClearHistory,
  onReport,
  onNavigate,
  resultsAnchorRef,
}: HomePageProps) {
  return (
    <div className="space-y-16 sm:space-y-20">
      {/* Hero Section */}
      <section className="relative pt-10 sm:pt-14">
        {/* Ambient hero visual backdrop */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 -top-10 -z-10 mx-auto h-[460px] max-w-6xl overflow-hidden rounded-3xl opacity-35"
        >
          <img
            src={HERO_VISUAL_SRC}
            alt=""
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#060916]/35 via-[#060916]/75 to-[#060916]" />
        </div>

        <div className="mx-auto max-w-3xl text-center">
          <p className="text-sm font-medium text-violet-300">
            TruthShield AI · Fake News &amp; Scam Verification
          </p>
          <h1 className="mt-3 font-display text-4xl font-extrabold leading-[1.1] tracking-tight text-white sm:text-5xl lg:text-[56px]">
            Think Before You Trust.
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
            Detect fake news, identify online scams and protect yourself with AI-powered verification.
          </p>
        </div>

        {/* Main Verification Composer */}
        <div className="mx-auto mt-8 max-w-4xl">
          <VerificationInput
            mode={mode}
            onModeChange={onModeChange}
            showModeTabs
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
          />

          {/* Clearly labeled Demo Examples strip */}
          <div className="mt-5">
            <p className="text-xs font-medium text-slate-400">
              Try a sample demo example (illustrative preview):
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {DEMO_SAMPLES.map((sample) => (
                <button
                  key={sample.id}
                  type="button"
                  onClick={() => onSelectDemo(sample.result, sample.snippet, sample.mode)}
                  className="rounded-lg border border-slate-400/18 bg-slate-900/55 px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-violet-400/45 hover:bg-violet-950/40 hover:text-white"
                >
                  {sample.title} · <span className="text-slate-400">Demo</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Active Verification Result Dashboard */}
      <div ref={resultsAnchorRef} className="scroll-mt-24">
        {currentResult && (
          <ResultsDashboard result={currentResult} onReport={onReport} />
        )}
      </div>

      {/* Specialized Verification Tools Grid */}
      <section aria-labelledby="tools-heading">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <h2 id="tools-heading" className="font-display text-2xl font-bold text-white sm:text-3xl">
              Focused Verification Tools
            </h2>
            <p className="mt-1.5 text-sm text-slate-400 sm:text-base">
              Pick the dedicated checker tailored to what you received.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('how-it-works')}
            className="inline-flex shrink-0 items-center gap-1.5 text-sm font-medium text-violet-300 hover:text-violet-200"
          >
            How verification works
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-6 grid gap-5 md:grid-cols-3">
          <button
            type="button"
            onClick={() => onNavigate('news')}
            className="glass-panel group flex h-full flex-col items-start rounded-2xl p-6 text-left transition-all duration-150 hover:border-violet-400/35 hover:bg-slate-900/75"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/20 text-indigo-300">
              <Newspaper className="h-5 w-5" aria-hidden="true" />
            </span>
            <h3 className="mt-4 font-display text-lg font-semibold text-white">
              Fake News Checker
            </h3>
            <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-400">
              Break down news headlines, viral WhatsApp claims, and social media posts into
              verified facts vs. unverified statements.
            </p>
            <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-violet-300 group-hover:text-violet-200">
              Open checker <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('scam')}
            className="glass-panel group flex h-full flex-col items-start rounded-2xl p-6 text-left transition-all duration-150 hover:border-violet-400/35 hover:bg-slate-900/75"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-500/20 text-rose-300">
              <ShieldAlert className="h-5 w-5" aria-hidden="true" />
            </span>
            <h3 className="mt-4 font-display text-lg font-semibold text-white">
              Scam Detector
            </h3>
            <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-400">
              Spot OTP traps, fake job offers, lottery prizes, bank impersonation alerts, and
              urgent payment demands immediately.
            </p>
            <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-violet-300 group-hover:text-violet-200">
              Inspect message <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('url')}
            className="glass-panel group flex h-full flex-col items-start rounded-2xl p-6 text-left transition-all duration-150 hover:border-violet-400/35 hover:bg-slate-900/75"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-300">
              <Link2 className="h-5 w-5" aria-hidden="true" />
            </span>
            <h3 className="mt-4 font-display text-lg font-semibold text-white">
              URL Safety Checker
            </h3>
            <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-400">
              Safely inspect suspicious links for look-alike branding, shorteners, raw IP hosts,
              and phishing structure without opening them.
            </p>
            <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-violet-300 group-hover:text-violet-200">
              Check link <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </span>
          </button>
        </div>
      </section>

      {/* Recently Checked History */}
      <HistorySection
        history={history}
        activeId={currentResult?.id}
        onSelect={onSelectHistory}
        onClear={onClearHistory}
      />

      {/* Quick Educational Section: Common Online Scams */}
      <section aria-labelledby="scams-edu-heading">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <h2 id="scams-edu-heading" className="font-display text-2xl font-bold text-white sm:text-3xl">
              Common Online Scams to Recognize
            </h2>
            <p className="mt-1.5 text-sm text-slate-400 sm:text-base">
              Knowing the pattern makes fraudulent messages easy to pause and dismiss.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('safety-tips')}
            className="inline-flex shrink-0 items-center gap-1.5 text-sm font-medium text-violet-300 hover:text-violet-200"
          >
            View all safety tips
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {COMMON_SCAM_GUIDES.map((guide) => (
            <article key={guide.id} className="glass-panel flex flex-col rounded-2xl p-6">
              <p className="text-xs font-medium text-violet-300">{guide.category}</p>
              <h3 className="mt-1.5 font-display text-lg font-semibold text-white">
                {guide.title}
              </h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-400">
                {guide.description}
              </p>
              <p className="mt-4 border-t border-slate-400/12 pt-3 text-xs leading-relaxed text-slate-300">
                <span className="font-semibold text-emerald-300">Protect yourself:</span>{' '}
                {guide.protection}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Clear Safety Reminder Band */}
      <section className="glass-panel flex flex-col items-start justify-between gap-4 rounded-2xl p-6 sm:flex-row sm:items-center sm:p-7">
        <div className="flex items-start gap-3.5">
          <ShieldCheck className="mt-0.5 h-6 w-6 shrink-0 text-emerald-300" aria-hidden="true" />
          <div>
            <h2 className="font-display text-lg font-semibold text-white">
              Golden Rule of Digital Safety
            </h2>
            <p className="mt-1 max-w-2xl text-sm text-slate-300">
              No bank, government office, delivery service, or employer will ever ask you to share
              your OTP, password, PIN, or banking credentials over SMS, WhatsApp, email, or phone.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('contact')}
          className="shrink-0 whitespace-nowrap rounded-lg border border-slate-400/25 bg-slate-900/70 px-4 py-2.5 text-sm font-medium text-slate-100 transition-colors hover:bg-slate-800"
        >
          Report Suspicious Content
        </button>
      </section>
    </div>
  );
}
