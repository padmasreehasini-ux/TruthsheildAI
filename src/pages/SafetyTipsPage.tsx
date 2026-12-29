import { useState } from 'react';
import { ExternalLink, ShieldCheck } from 'lucide-react';
import { COMMON_SCAM_GUIDES, OFFICIAL_PORTALS } from '../data/samples';
import { isSafeHttpUrl } from '../utils/storage';

const CATEGORIES = ['All', ...COMMON_SCAM_GUIDES.map((g) => g.category)];

export function SafetyTipsPage() {
  const [selectedCategory, setSelectedCategory] = useState('All');

  const filtered =
    selectedCategory === 'All'
      ? COMMON_SCAM_GUIDES
      : COMMON_SCAM_GUIDES.filter((g) => g.category === selectedCategory);

  return (
    <div className="space-y-14 pt-10 sm:pt-14">
      <section className="max-w-3xl">
        <p className="text-sm font-medium text-violet-300">Everyday Protection Guide</p>
        <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
          Safety Tips &amp; Scam Handbook
        </h1>
        <p className="mt-4 text-base leading-relaxed text-slate-300 sm:text-lg">
          Simple, memorable habits for spotting online scams, phishing traps, and misleading
          forwards — written clearly for readers of every age group.
        </p>
      </section>

      {/* Emergency Response Card */}
      <section className="glass-panel rounded-2xl p-6 sm:p-8">
        <div className="flex items-start gap-3">
          <ShieldCheck className="mt-0.5 h-6 w-6 shrink-0 text-emerald-300" aria-hidden="true" />
          <div>
            <h2 className="font-display text-xl font-bold text-white">
              Already Clicked a Link or Shared Details?
            </h2>
            <ol className="mt-4 grid gap-3 text-sm text-slate-300 sm:grid-cols-2 sm:text-[15px]">
              <li className="glass-subtle rounded-xl p-4">
                <span className="font-semibold text-white">1. Disconnect &amp; stop replying.</span>{' '}
                Do not send follow-up codes or extra "recovery" fees.
              </li>
              <li className="glass-subtle rounded-xl p-4">
                <span className="font-semibold text-white">2. Call your bank directly.</span> Use
                the official number on your card or bank website to freeze cards if money or card
                info was exposed.
              </li>
              <li className="glass-subtle rounded-xl p-4">
                <span className="font-semibold text-white">3. Change reused passwords.</span>{' '}
                Update passwords on affected accounts and enable two-factor authentication.
              </li>
              <li className="glass-subtle rounded-xl p-4">
                <span className="font-semibold text-white">4. Save screenshots &amp; report.</span>{' '}
                Keep non-sensitive evidence to file with your local cybercrime or consumer agency.
              </li>
            </ol>
          </div>
        </div>
      </section>

      {/* Interactive Filter Tabs */}
      <section className="space-y-6">
        <div className="flex flex-wrap items-center gap-1.5 rounded-xl bg-slate-950/60 p-1.5 w-fit">
          {CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`shrink-0 whitespace-nowrap rounded-lg px-3.5 py-1.5 text-sm font-medium transition-colors ${
                  active
                    ? 'bg-violet-600 text-white'
                    : 'text-slate-300 hover:bg-white/6 hover:text-white'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {filtered.map((guide) => (
            <article key={guide.id} className="glass-panel flex flex-col rounded-2xl p-6">
              <p className="text-xs font-medium text-violet-300">{guide.category}</p>
              <h3 className="mt-1.5 font-display text-xl font-bold text-white">{guide.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">{guide.description}</p>

              <div className="mt-5">
                <p className="text-xs font-semibold text-rose-300">Common warning signs</p>
                <ul className="mt-2 space-y-1.5 text-sm text-slate-300">
                  {guide.warningSigns.map((sign) => (
                    <li key={sign} className="flex items-start gap-2">
                      <span aria-hidden="true" className="text-rose-300">·</span>
                      <span>{sign}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <p className="mt-5 border-t border-slate-400/12 pt-4 text-sm text-slate-200">
                <span className="font-semibold text-emerald-300">How to stay safe:</span>{' '}
                {guide.protection}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Official External Reference Portals */}
      <section className="glass-panel rounded-2xl p-6 sm:p-8">
        <h2 className="font-display text-xl font-bold text-white">
          Independent Fact-Checking &amp; Consumer Protection Portals
        </h2>
        <p className="mt-1.5 text-sm text-slate-400">
          When checking high-stakes news or fraud alerts, cross-reference directly with independent
          journalism and official consumer portals.
        </p>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {OFFICIAL_PORTALS.filter((p) => isSafeHttpUrl(p.url)).map((portal) => (
            <a
              key={portal.url}
              href={portal.url}
              target="_blank"
              rel="noopener noreferrer"
              className="glass-subtle flex flex-col justify-between rounded-xl p-4 transition-colors hover:border-violet-400/40 hover:bg-violet-950/30"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <p className="font-display text-sm font-semibold text-white">{portal.name}</p>
                  <ExternalLink className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                </div>
                <p className="mt-1.5 text-xs text-slate-400">{portal.desc}</p>
              </div>
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
