import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Menu, ShieldCheck, X } from 'lucide-react';
import { PageId } from '../types';

interface NavbarProps {
  currentPage: PageId;
  onNavigate: (page: PageId) => void;
}

const PRIMARY_LINKS: Array<{ id: PageId; label: string }> = [
  { id: 'home', label: 'Home' },
  { id: 'news', label: 'News Checker' },
  { id: 'scam', label: 'Scam Detector' },
  { id: 'url', label: 'URL Checker' },
];

const MORE_LINKS: Array<{ id: PageId; label: string; desc: string }> = [
  { id: 'how-it-works', label: 'How It Works', desc: 'Method, verdict scale & AI limits' },
  { id: 'safety-tips', label: 'Safety Tips', desc: 'Guides for spotting common scams' },
  { id: 'about', label: 'About Us', desc: 'Mission & verification principles' },
  { id: 'contact', label: 'Contact Us', desc: 'Support & report suspicious content' },
];

export function Navbar({ currentPage, onNavigate }: NavbarProps) {
  const [moreOpen, setMoreOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setMoreOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const isMoreActive = MORE_LINKS.some((link) => link.id === currentPage);

  const navigate = (page: PageId) => {
    setMoreOpen(false);
    setMobileOpen(false);
    onNavigate(page);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-400/12 bg-[#060916]/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Brand wordmark */}
        <button
          type="button"
          onClick={() => navigate('home')}
          className="flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-lg text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 to-indigo-600 text-white shadow-sm shadow-violet-950/50">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
          </span>
          <span className="font-display text-lg font-bold tracking-tight text-white">
            TruthShield AI
          </span>
        </button>

        {/* Zone 2: Clean single-line navigation links */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-6 md:flex">
          {PRIMARY_LINKS.map((link) => {
            const active = currentPage === link.id;
            return (
              <button
                key={link.id}
                type="button"
                onClick={() => navigate(link.id)}
                className={`relative shrink-0 whitespace-nowrap py-1 text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 ${
                  active ? 'text-white' : 'text-slate-300 hover:text-white'
                }`}
              >
                {link.label}
                {active && (
                  <span className="absolute inset-x-0 -bottom-[19px] h-[2px] rounded-full bg-violet-400" />
                )}
              </button>
            );
          })}

          <div ref={dropdownRef} className="relative">
            <button
              type="button"
              onClick={() => setMoreOpen((open) => !open)}
              aria-expanded={moreOpen}
              className={`relative flex shrink-0 items-center gap-1 whitespace-nowrap py-1 text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 ${
                isMoreActive ? 'text-white' : 'text-slate-300 hover:text-white'
              }`}
            >
              Resources
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform duration-150 ${moreOpen ? 'rotate-180' : ''}`}
                aria-hidden="true"
              />
              {isMoreActive && (
                <span className="absolute inset-x-0 -bottom-[19px] h-[2px] rounded-full bg-violet-400" />
              )}
            </button>

            {moreOpen && (
              <div className="glass-panel-strong animate-fade-up absolute right-0 top-10 w-64 rounded-xl p-2 shadow-2xl shadow-black/50">
                {MORE_LINKS.map((link) => (
                  <button
                    key={link.id}
                    type="button"
                    onClick={() => navigate(link.id)}
                    className={`flex w-full flex-col items-start rounded-lg px-3 py-2.5 text-left transition-colors ${
                      currentPage === link.id
                        ? 'bg-violet-500/20 text-white'
                        : 'text-slate-200 hover:bg-white/6'
                    }`}
                  >
                    <span className="text-sm font-medium">{link.label}</span>
                    <span className="text-xs text-slate-400">{link.desc}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </nav>

        {/* Zone 3: Primary action + mobile toggle */}
        <div className="flex shrink-0 items-center gap-3">
          <button
            type="button"
            onClick={() => navigate('home')}
            className="hidden shrink-0 whitespace-nowrap rounded-lg bg-violet-600 px-4 py-2 text-sm font-semibold text-white transition-colors duration-150 hover:bg-violet-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#060916] md:inline-flex"
          >
            Verify Now
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((open) => !open)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-400/20 text-slate-200 transition-colors hover:bg-white/8 md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-slate-400/12 bg-[#080c1e]/98 px-4 pb-5 pt-3 backdrop-blur-xl md:hidden"
        >
          <div className="flex flex-col gap-1">
            {[...PRIMARY_LINKS, ...MORE_LINKS].map((link) => {
              const active = currentPage === link.id;
              return (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => navigate(link.id)}
                  className={`flex min-h-[44px] w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors ${
                    active ? 'bg-violet-500/20 text-white' : 'text-slate-300 hover:bg-white/6 hover:text-white'
                  }`}
                >
                  <span>{link.label}</span>
                  {active && <span className="text-xs text-violet-300">Current</span>}
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}
