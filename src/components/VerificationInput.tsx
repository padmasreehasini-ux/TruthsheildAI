import { ChangeEvent, DragEvent, useRef, useState } from 'react';
import {
  AlertTriangle,
  Globe,
  ImagePlus,
  Loader2,
  Lock,
  SearchCheck,
  ShieldAlert,
  Trash2,
  X,
} from 'lucide-react';
import { VerificationMode } from '../types';
import { detectSensitiveData } from '../utils/storage';

interface VerificationInputProps {
  mode: VerificationMode;
  onModeChange?: (mode: VerificationMode) => void;
  showModeTabs?: boolean;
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
  placeholder?: string;
  ctaLabel?: string;
}

const MODE_OPTIONS: Array<{ id: VerificationMode; label: string }> = [
  { id: 'auto', label: 'Auto-Detect' },
  { id: 'news', label: 'News Claim' },
  { id: 'scam', label: 'Scam Message' },
  { id: 'url', label: 'Website URL' },
];

const ACCEPTED_TYPES = ['image/png', 'image/jpeg', 'image/webp'];
const MAX_FILE_BYTES = 5 * 1024 * 1024;

export function VerificationInput({
  mode,
  onModeChange,
  showModeTabs = true,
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
  placeholder = 'Paste a news article, WhatsApp forward, SMS message, email, social media post, or suspicious website URL…',
  ctaLabel = 'VERIFY NOW',
}: VerificationInputProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const sensitiveWarnings = text.trim() ? detectSensitiveData(text) : [];

  const handleFile = (file: File | undefined) => {
    setUploadError(null);
    if (!file) return;
    if (!ACCEPTED_TYPES.includes(file.type)) {
      setUploadError('Please upload a PNG, JPG, or WebP screenshot.');
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      setUploadError('Image exceeds 5 MB. Please choose a smaller screenshot.');
      return;
    }
    onImageSelect(file);
  };

  const onFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    handleFile(e.target.files?.[0]);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const onDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    handleFile(e.dataTransfer.files?.[0]);
  };

  return (
    <div
      className="glass-panel-strong relative overflow-hidden rounded-2xl p-5 shadow-2xl shadow-black/35 sm:p-7"
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={onDrop}
    >
      {/* Active analysis scanning bar */}
      {isLoading && (
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[3px] overflow-hidden bg-violet-950/60">
          <div className="animate-scan-sweep h-full w-2/5 bg-gradient-to-r from-transparent via-violet-400 to-transparent" />
        </div>
      )}

      {/* Mode segmented tabs */}
      {showModeTabs && onModeChange && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div
            role="tablist"
            aria-label="Verification focus"
            className="inline-flex flex-wrap gap-1 rounded-xl bg-slate-950/65 p-1"
          >
            {MODE_OPTIONS.map((option) => {
              const active = mode === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onModeChange(option.id)}
                  className={`shrink-0 whitespace-nowrap rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 sm:text-sm ${
                    active
                      ? 'bg-violet-600 text-white shadow-sm'
                      : 'text-slate-300 hover:bg-white/6 hover:text-white'
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>

          <span className="flex items-center gap-1.5 text-xs text-slate-400">
            <Lock className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
            Do not paste passwords, OTPs, or card numbers
          </span>
        </div>
      )}

      {!showModeTabs && (
        <div className="mb-3 flex items-center gap-1.5 text-xs text-slate-400">
          <Lock className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
          Privacy reminder: never paste passwords, OTPs, PINs, or private banking details.
        </div>
      )}

      {/* Textarea */}
      <div
        className={`relative rounded-xl border transition-colors duration-150 ${
          dragging
            ? 'border-violet-400 bg-violet-950/35'
            : 'border-slate-400/18 bg-[#060a18]/75 focus-within:border-violet-400/70'
        }`}
      >
        <label htmlFor={`verify-input-${mode}`} className="sr-only">
          Content or URL to verify
        </label>
        <textarea
          id={`verify-input-${mode}`}
          value={text}
          onChange={(e) => {
            if (error) onClearError();
            onTextChange(e.target.value);
          }}
          rows={5}
          maxLength={12000}
          placeholder={placeholder}
          className="w-full resize-y bg-transparent px-4 py-3.5 text-[15px] leading-relaxed text-slate-100 placeholder:text-slate-500 focus:outline-none sm:text-base"
        />

        {text.length > 0 && (
          <div className="flex items-center justify-between border-t border-slate-400/10 px-4 py-2 text-xs text-slate-500">
            <span className="tabular-nums">{text.length.toLocaleString()} / 12,000 characters</span>
            <button
              type="button"
              onClick={() => onTextChange('')}
              className="inline-flex items-center gap-1 text-slate-400 transition-colors hover:text-slate-200"
            >
              <Trash2 className="h-3 w-3" aria-hidden="true" />
              Clear text
            </button>
          </div>
        )}
      </div>

      {/* Image Upload Preview */}
      {imagePreview && (
        <div className="mt-3 flex items-center justify-between gap-4 rounded-xl border border-violet-400/25 bg-violet-950/25 p-3">
          <div className="flex min-w-0 items-center gap-3">
            <img
              src={imagePreview}
              alt="Uploaded screenshot preview for verification"
              className="h-14 w-20 shrink-0 rounded-lg object-cover border border-slate-400/20"
            />
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-slate-100">
                {imageName || 'Screenshot attached'}
              </p>
              <p className="text-xs text-slate-400">
                Ready for visual &amp; text analysis
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onImageSelect(null)}
            aria-label="Remove attached screenshot"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-400/20 text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Client-side sensitive data warning */}
      {sensitiveWarnings.length > 0 && (
        <div
          role="alert"
          className="mt-3 flex items-start gap-2.5 rounded-xl border border-amber-400/35 bg-amber-950/30 px-4 py-3 text-sm text-amber-200"
        >
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" aria-hidden="true" />
          <p>
            <span className="font-semibold">Privacy alert:</span> Your text appears to include a{' '}
            {sensitiveWarnings.join(' and ')}. Please remove private codes, passwords, or card
            numbers before verifying.
          </p>
        </div>
      )}

      {/* Validation or API Errors */}
      {(uploadError || error) && (
        <div
          role="alert"
          className="mt-3 flex items-start justify-between gap-3 rounded-xl border border-rose-400/35 bg-rose-950/35 px-4 py-3 text-sm text-rose-200"
        >
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-300" aria-hidden="true" />
            <span>{uploadError || error}</span>
          </div>
          <button
            type="button"
            onClick={() => {
              setUploadError(null);
              onClearError();
            }}
            aria-label="Dismiss error"
            className="text-rose-300 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Action Bar */}
      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={onFileChange}
            className="sr-only"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isLoading}
            className="inline-flex min-h-[42px] shrink-0 items-center gap-2 whitespace-nowrap rounded-lg border border-slate-400/20 bg-slate-900/60 px-3.5 py-2 text-sm font-medium text-slate-200 transition-colors hover:border-violet-400/40 hover:bg-slate-800/70 disabled:opacity-50"
          >
            <ImagePlus className="h-4 w-4 text-violet-300" aria-hidden="true" />
            Upload Screenshot
          </button>

          <button
            type="button"
            role="switch"
            aria-checked={enableLiveSearch}
            onClick={() => onToggleLiveSearch(!enableLiveSearch)}
            disabled={isLoading}
            className={`inline-flex min-h-[42px] shrink-0 items-center gap-2 whitespace-nowrap rounded-lg border px-3.5 py-2 text-sm font-medium transition-colors disabled:opacity-50 ${
              enableLiveSearch
                ? 'border-violet-400/45 bg-violet-500/15 text-violet-100'
                : 'border-slate-400/15 bg-slate-900/40 text-slate-400 hover:text-slate-200'
            }`}
          >
            <Globe className="h-4 w-4" aria-hidden="true" />
            Web Search: {enableLiveSearch ? 'On' : 'Off'}
          </button>
        </div>

        <button
          type="button"
          onClick={onSubmit}
          disabled={isLoading}
          className="inline-flex min-h-[46px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-7 py-2.5 text-sm font-bold tracking-wide text-white shadow-lg shadow-violet-950/50 transition-all duration-150 hover:from-violet-500 hover:to-indigo-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0b1024] disabled:cursor-not-allowed disabled:opacity-70"
        >
          {isLoading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              Analyzing…
            </>
          ) : (
            <>
              <SearchCheck className="h-4 w-4" aria-hidden="true" />
              {ctaLabel}
            </>
          )}
        </button>
      </div>

      {/* Loading Status Message */}
      {isLoading && (
        <div className="mt-4 flex items-center gap-3 rounded-xl border border-violet-400/20 bg-violet-950/25 px-4 py-3 text-sm text-violet-100">
          <Loader2 className="h-4 w-4 shrink-0 animate-spin text-violet-300" aria-hidden="true" />
          <span>
            Reviewing claims, scam warning signs, link patterns
            {enableLiveSearch ? ', and checking live web references…' : '…'}
          </span>
        </div>
      )}
    </div>
  );
}
