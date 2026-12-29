import { Clock, ShieldAlert, ShieldCheck, ShieldQuestion, Trash2 } from 'lucide-react';
import { VerificationResult } from '../types';

interface HistorySectionProps {
  history: VerificationResult[];
  activeId?: string;
  onSelect: (item: VerificationResult) => void;
  onClear: () => void;
}

export function HistorySection({ history, activeId, onSelect, onClear }: HistorySectionProps) {
  return (
    <section aria-label="Recently checked history" className="glass-panel rounded-2xl p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Clock className="h-5 w-5 text-violet-300" aria-hidden="true" />
          <div>
            <h2 className="font-display text-lg font-semibold text-white">
              Recently Checked History
            </h2>
            <p className="text-xs text-slate-400">
              Stored privately in your browser only — never saved to an external database.
            </p>
          </div>
        </div>

        {history.length > 0 && (
          <button
            type="button"
            onClick={onClear}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-400/20 px-3 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:bg-white/6 hover:text-white"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            Clear History
          </button>
        )}
      </div>

      {history.length === 0 ? (
        <div className="mt-5 rounded-xl border border-dashed border-slate-400/18 bg-slate-950/35 px-5 py-8 text-center">
          <p className="text-sm text-slate-300">
            Your recent verifications will appear here for quick review.
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Try pasting a message above or select any Demo Example to explore a sample report.
          </p>
        </div>
      ) : (
        <div className="mt-4 divide-y divide-slate-400/10">
          {history.map((item) => {
            const active = item.id === activeId;
            const VerdictIcon =
              item.verdict === 'GREEN'
                ? ShieldCheck
                : item.verdict === 'RED'
                  ? ShieldAlert
                  : ShieldQuestion;
            const colorClass =
              item.verdict === 'GREEN'
                ? 'text-emerald-300'
                : item.verdict === 'RED'
                  ? 'text-rose-300'
                  : 'text-amber-300';

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelect(item)}
                className={`flex w-full items-start justify-between gap-4 rounded-lg px-3 py-3.5 text-left transition-colors ${
                  active ? 'bg-violet-500/15' : 'hover:bg-white/5'
                }`}
              >
                <div className="flex min-w-0 items-start gap-3">
                  <VerdictIcon className={`mt-0.5 h-5 w-5 shrink-0 ${colorClass}`} aria-hidden="true" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-100">
                      {item.inputPreview}
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      <span className={`font-semibold ${colorClass}`}>{item.verdictLabel}</span>
                      <span aria-hidden="true"> · </span>
                      <span>{item.contentCategory}</span>
                      {item.isDemo && (
                        <>
                          <span aria-hidden="true"> · </span>
                          <span className="text-violet-300">Demo</span>
                        </>
                      )}
                    </p>
                  </div>
                </div>
                <span className="shrink-0 text-xs text-slate-500 tabular-nums">
                  {new Date(item.timestamp).toLocaleTimeString(undefined, {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
