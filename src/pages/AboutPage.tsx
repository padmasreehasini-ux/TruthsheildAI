import { Eye, Lock, Scale, ShieldCheck } from 'lucide-react';
import { HERO_VISUAL_SRC } from '../data/samples';
import { PageId } from '../types';

interface AboutPageProps {
  onNavigate: (page: PageId) => void;
}

const PRINCIPLES = [
  {
    icon: Scale,
    title: 'Evidence Over Assumptions',
    text: 'Content is never labeled "fake" without clear indicators or credible contradicting evidence. Uncertain claims stay transparently marked as Unverified.',
  },
  {
    icon: Eye,
    title: 'No Invented Sources',
    text: 'External reference links appear only when genuinely returned by live web search. When live search cannot run, TruthShield AI tells you plainly.',
  },
  {
    icon: Lock,
    title: 'Privacy by Design',
    text: 'Your verification history stays strictly in your own browser storage. Submissions are analyzed statelessly and never retained in a user profile database.',
  },
  {
    icon: ShieldCheck,
    title: 'Accessible for Every Age Group',
    text: 'Findings avoid dense cybersecurity jargon, translating risk signals into calm, step-by-step guidance that families and older adults can read easily.',
  },
];

export function AboutPage({ onNavigate }: AboutPageProps) {
  return (
    <div className="space-y-14 pt-10 sm:pt-14">
      <section className="grid items-stretch gap-8 lg:grid-cols-12">
        <div className="flex flex-col justify-center lg:col-span-7">
          <p className="text-sm font-medium text-violet-300">About TruthShield AI</p>
          <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
            Clearer Verification for Everyday Digital Life
          </h1>
          <p className="mt-4 text-base leading-relaxed text-slate-300 sm:text-lg">
            Misleading forwards, cloned shopping links, fake job messages, and urgent bank texts
            move faster than ever. TruthShield AI was created to give ordinary people a calm,
            transparent second look before clicking, forwarding, or paying.
          </p>
          <p className="mt-4 text-sm leading-relaxed text-slate-400">
            Rather than acting as a black-box oracle, TruthShield AI explains the exact phrases,
            domain structures, and search findings behind every assessment — and highlights its own
            uncertainty whenever evidence is incomplete.
          </p>
        </div>

        <div className="relative overflow-hidden rounded-2xl border border-slate-400/15 bg-slate-950/60 lg:col-span-5">
          <img
            src={HERO_VISUAL_SRC}
            alt="Translucent smoked glass shields representing digital protection"
            referrerPolicy="no-referrer"
            className="h-60 w-full object-cover lg:h-full"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#060916]/75 to-transparent" />
        </div>
      </section>

      <section>
        <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">
          Our Core Principles
        </h2>
        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          {PRINCIPLES.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="glass-panel rounded-2xl p-6">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500/20 text-violet-300">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 font-display text-lg font-semibold text-white">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">{item.text}</p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="glass-panel flex flex-col items-start justify-between gap-4 rounded-2xl p-6 sm:flex-row sm:items-center sm:p-8">
        <div>
          <h2 className="font-display text-xl font-bold text-white">
            Have feedback or a suspicious message to flag?
          </h2>
          <p className="mt-1 text-sm text-slate-300">
            Visit our Contact &amp; Report page or start checking a message right away.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-violet-500"
          >
            Start Verifying
          </button>
          <button
            type="button"
            onClick={() => onNavigate('contact')}
            className="rounded-xl border border-slate-400/25 px-5 py-2.5 text-sm font-medium text-slate-200 hover:bg-white/6"
          >
            Contact Us
          </button>
        </div>
      </section>
    </div>
  );
}
