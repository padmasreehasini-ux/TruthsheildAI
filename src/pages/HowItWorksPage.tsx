import { AlertTriangle, ShieldAlert, ShieldCheck, ShieldQuestion } from 'lucide-react';
import { PageId } from '../types';

interface HowItWorksPageProps {
  onNavigate: (page: PageId) => void;
}

const STEPS = [
  {
    num: '01',
    title: 'Submit Text, a Link, or a Screenshot',
    detail:
      'Paste any message, news claim, email, or URL — or upload a screenshot (PNG, JPG, WebP). Client-side checks warn you immediately if text looks like a password, OTP, or card number.',
  },
  {
    num: '02',
    title: 'Inspect Structural & Linguistic Signals',
    detail:
      'Links are parsed safely without visiting them to detect look-alike domains, unencrypted HTTP, shorteners, raw IP hosts, and risky paths. Messages are screened for urgency, impersonation, and fraud patterns.',
  },
  {
    num: '03',
    title: 'AI Analysis with Optional Web Search',
    detail:
      'Our secure backend sends the submission to Google Gemini (never exposing API keys to the browser). When Live Web Search is enabled, real search citations are attached transparently.',
  },
  {
    num: '04',
    title: 'Clear Verdict & Honest Uncertainty',
    detail:
      'Results are explained in plain language with suspicious phrases, evidence points, next steps, and a clear note on what remains uncertain or needs official verification.',
  },
];

export function HowItWorksPage({ onNavigate }: HowItWorksPageProps) {
  return (
    <div className="space-y-14 pt-10 sm:pt-14">
      <section className="max-w-3xl">
        <p className="text-sm font-medium text-violet-300">Methodology &amp; Transparency</p>
        <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
          How TruthShield AI Works
        </h1>
        <p className="mt-4 text-base leading-relaxed text-slate-300 sm:text-lg">
          Understanding how a check is performed helps you make better decisions. TruthShield AI is
          built to inform and explain — never to pretend certainty where evidence is incomplete.
        </p>
      </section>

      <section className="grid gap-5 md:grid-cols-2">
        {STEPS.map((step) => (
          <div key={step.num} className="glass-panel rounded-2xl p-6">
            <span className="font-mono text-sm font-semibold text-violet-300 tabular-nums">
              Step {step.num}
            </span>
            <h2 className="mt-2 font-display text-xl font-bold text-white">{step.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-300 sm:text-[15px]">
              {step.detail}
            </p>
          </div>
        ))}
      </section>

      <section className="space-y-5">
        <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">
          Understanding the Three Verdict Categories
        </h2>
        <div className="grid gap-5 md:grid-cols-3">
          <div className="rounded-2xl border border-emerald-400/30 bg-emerald-950/25 p-6">
            <ShieldCheck className="h-6 w-6 text-emerald-300" aria-hidden="true" />
            <h3 className="mt-3 font-display text-lg font-bold text-emerald-200">
              GREEN — Likely Genuine
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              Content appears straightforward, non-deceptive, and consistent with reliable
              official domains or public sources. Still verify major decisions directly.
            </p>
          </div>

          <div className="rounded-2xl border border-amber-400/30 bg-amber-950/25 p-6">
            <ShieldQuestion className="h-6 w-6 text-amber-300" aria-hidden="true" />
            <h3 className="mt-3 font-display text-lg font-bold text-amber-200">
              YELLOW — Unverified
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              Not enough evidence to confirm or refute, missing context, opinion, satire, or mild
              caution signs. Do not forward or act until confirmed with primary sources.
            </p>
          </div>

          <div className="rounded-2xl border border-rose-400/30 bg-rose-950/25 p-6">
            <ShieldAlert className="h-6 w-6 text-rose-300" aria-hidden="true" />
            <h3 className="mt-3 font-display text-lg font-bold text-rose-200">
              RED — Likely Fake or Scam
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              Strong red flags of fraud, phishing, impersonation, advance-fee demands, or
              contradicting evidence from credible sources. Avoid clicking, replying, or paying.
            </p>
          </div>
        </div>
      </section>

      <section className="glass-panel rounded-2xl p-6 sm:p-8">
        <div className="flex items-start gap-3">
          <AlertTriangle className="mt-0.5 h-6 w-6 shrink-0 text-amber-300" aria-hidden="true" />
          <div>
            <h2 className="font-display text-xl font-bold text-white">
              Limitations of AI Verification
            </h2>
            <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-slate-300 sm:text-[15px]">
              <li>
                Confidence labels (Low, Moderate, High) reflect how strong the visible cues or
                available search references are — they are <strong className="text-white">never a guaranteed mathematical probability of truth</strong>.
              </li>
              <li>
                Brand-new scams, private group rumors, or breaking local events may not yet appear
                in public web search results.
              </li>
              <li>
                If live web search did not return citations, TruthShield AI explicitly tells you
                rather than claiming a source was verified or inventing links.
              </li>
              <li>
                Always confirm urgent banking, medical, legal, or government notices directly with
                the official organization using independently verified contact details.
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-violet-500"
          >
            Try the Verifier
          </button>
          <button
            type="button"
            onClick={() => onNavigate('safety-tips')}
            className="rounded-xl border border-slate-400/25 px-5 py-2.5 text-sm font-medium text-slate-200 hover:bg-white/6"
          >
            Read Safety Tips
          </button>
        </div>
      </section>
    </div>
  );
}
