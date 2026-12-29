import { FormEvent, useState } from 'react';
import { CheckCircle2, Flag, X } from 'lucide-react';
import { ReportEntry, VerificationResult } from '../types';
import { saveReport } from '../utils/storage';

interface ReportModalProps {
  open: boolean;
  onClose: () => void;
  targetResult?: VerificationResult | null;
  onSubmitted?: (entry: ReportEntry) => void;
}

const REPORT_CATEGORIES = [
  'Bank / OTP Impersonation',
  'Phishing Link / Fake Website',
  'Fake Job or Task Offer',
  'Online Shopping Scam',
  'Lottery or Prize Fraud',
  'Investment / Crypto Scam',
  'Misleading News / Rumor',
  'Other Suspicious Content',
];

export function ReportModal({ open, onClose, targetResult, onSubmitted }: ReportModalProps) {
  const [category, setCategory] = useState(REPORT_CATEGORIES[0]);
  const [notes, setNotes] = useState('');
  const [sourcePreview, setSourcePreview] = useState('');
  const [saved, setSaved] = useState(false);

  if (!open) return null;

  const previewText = sourcePreview || targetResult?.inputPreview || '';

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const entry: ReportEntry = {
      id: `rpt_${Date.now()}`,
      createdAt: new Date().toISOString(),
      category,
      verdictAtReport: targetResult?.verdict,
      summary: targetResult?.verdictLabel || 'User-submitted suspicious report',
      notes: notes.trim().slice(0, 800),
      sourcePreview: previewText.trim().slice(0, 220),
    };
    saveReport(entry);
    onSubmitted?.(entry);
    setSaved(true);
    setTimeout(() => {
      setSaved(false);
      setNotes('');
      setSourcePreview('');
      onClose();
    }, 1500);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="report-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
    >
      <div className="glass-panel-strong animate-fade-up w-full max-w-lg rounded-2xl p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-rose-500/20 text-rose-300">
              <Flag className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <h2 id="report-modal-title" className="font-display text-lg font-bold text-white">
                Report Suspicious Content
              </h2>
              <p className="text-xs text-slate-400">
                Do not include passwords, OTPs, or personal bank numbers.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close report dialog"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {saved ? (
          <div className="py-10 text-center">
            <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-400" aria-hidden="true" />
            <p className="mt-3 font-display text-lg font-semibold text-white">
              Report logged locally
            </p>
            <p className="mt-1 text-sm text-slate-400">
              You can review your saved reports anytime on the Contact &amp; Report page.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label htmlFor="report-category" className="block text-sm font-medium text-slate-200">
                Suspicious content type
              </label>
              <select
                id="report-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-400/20 bg-slate-950/80 px-3.5 py-2.5 text-sm text-slate-100 focus:border-violet-400 focus:outline-none"
              >
                {REPORT_CATEGORIES.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="report-preview" className="block text-sm font-medium text-slate-200">
                Snippet or URL (redacted if sensitive)
              </label>
              <input
                id="report-preview"
                type="text"
                value={previewText}
                onChange={(e) => setSourcePreview(e.target.value)}
                placeholder="Paste a non-sensitive summary or suspicious link"
                className="mt-1.5 w-full rounded-xl border border-slate-400/20 bg-slate-950/80 px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-violet-400 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="report-notes" className="block text-sm font-medium text-slate-200">
                Why does this look suspicious?
              </label>
              <textarea
                id="report-notes"
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Example: Sender claimed to be my bank and demanded an OTP within 10 minutes."
                className="mt-1.5 w-full rounded-xl border border-slate-400/20 bg-slate-950/80 px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-violet-400 focus:outline-none"
              />
            </div>

            <p className="text-xs text-slate-400">
              Privacy note: Reports are stored locally in your browser log and are not sent to
              third parties. For real financial fraud or threats, contact your bank or local
              cybercrime authority directly.
            </p>

            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-slate-400/20 px-4 py-2 text-sm font-medium text-slate-300 hover:bg-white/6 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-rose-600 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-rose-500"
              >
                Save Report
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
