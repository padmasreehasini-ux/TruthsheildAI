import { ShieldCheck } from 'lucide-react';
import { PageId } from '../types';

interface FooterProps {
  onNavigate: (page: PageId) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  const linkClass =
    'text-sm text-slate-400 transition-colors hover:text-slate-100 focus-visible:outline-none focus-visible:underline';

  return (
    <footer className="mt-20 border-t border-slate-400/12 bg-[#050814]/80">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="flex items-center gap-2.5 text-left"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 to-indigo-600 text-white">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="font-display text-lg font-bold tracking-tight text-white">
                TruthShield AI
              </span>
            </button>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-400">
              An AI-assisted verification tool designed to help everyday readers spot suspicious
              messages, evaluate viral claims, and inspect links before trusting or sharing.
            </p>
            <p className="mt-3 max-w-sm text-xs leading-relaxed text-slate-500">
              AI assessments are guidance, not guarantees. Never paste passwords, OTPs, PINs, or
              private financial information into any verification form.
            </p>
          </div>

          <div className="md:col-span-3 md:col-start-7">
            <h3 className="font-display text-sm font-semibold text-slate-200">Verification Tools</h3>
            <ul className="mt-4 space-y-2.5">
              <li><button type="button" onClick={() => onNavigate('home')} className={linkClass}>Home Scanner</button></li>
              <li><button type="button" onClick={() => onNavigate('news')} className={linkClass}>Fake News Checker</button></li>
              <li><button type="button" onClick={() => onNavigate('scam')} className={linkClass}>Scam Detector</button></li>
              <li><button type="button" onClick={() => onNavigate('url')} className={linkClass}>URL Checker</button></li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <h3 className="font-display text-sm font-semibold text-slate-200">Resources &amp; Trust</h3>
            <ul className="mt-4 space-y-2.5">
              <li><button type="button" onClick={() => onNavigate('how-it-works')} className={linkClass}>How It Works</button></li>
              <li><button type="button" onClick={() => onNavigate('safety-tips')} className={linkClass}>Safety Tips</button></li>
              <li><button type="button" onClick={() => onNavigate('about')} className={linkClass}>About Us</button></li>
              <li><button type="button" onClick={() => onNavigate('contact')} className={linkClass}>Contact &amp; Report</button></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-slate-400/10 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} TruthShield AI. History stays stored only in your browser.</p>
          <p>Verify critical news and financial notices with official organizations.</p>
        </div>
      </div>
    </footer>
  );
}
