import { FormEvent, useState } from 'react';
import { CheckCircle2, Flag, Mail, MessageSquare } from 'lucide-react';
import { ReportEntry } from '../types';

interface ContactPageProps {
  reports: ReportEntry[];
  onOpenReportModal: () => void;
}

export function ContactPage({ reports, onOpenReportModal }: ContactPageProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('General Question');
  const [message, setMessage] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!name.trim() || !message.trim()) {
      setFormError('Please provide your name and a brief message.');
      return;
    }
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setFormError('Please enter a valid email address or leave it blank.');
      return;
    }
    setSubmitted(true);
    setName('');
    setEmail('');
    setMessage('');
  };

  return (
    <div className="space-y-12 pt-10 sm:pt-14">
      <section className="max-w-3xl">
        <p className="text-sm font-medium text-violet-300">Support &amp; Community Safety</p>
        <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
          Contact Us &amp; Report Scams
        </h1>
        <p className="mt-4 text-base leading-relaxed text-slate-300 sm:text-lg">
          Send feedback on a verification result, ask a question about digital safety, or log a
          suspicious message in your personal report list.
        </p>
      </section>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Contact Form */}
        <section className="glass-panel rounded-2xl p-6 sm:p-7 lg:col-span-7">
          <div className="flex items-center gap-2.5">
            <MessageSquare className="h-5 w-5 text-violet-300" aria-hidden="true" />
            <h2 className="font-display text-xl font-bold text-white">Send a Message</h2>
          </div>

          {submitted ? (
            <div className="mt-6 rounded-xl border border-emerald-400/30 bg-emerald-950/30 p-6 text-center">
              <CheckCircle2 className="mx-auto h-9 w-9 text-emerald-300" aria-hidden="true" />
              <h3 className="mt-3 font-display text-lg font-semibold text-white">
                Feedback recorded locally
              </h3>
              <p className="mt-1.5 text-sm text-slate-300">
                Thank you for reaching out. In this standalone workspace, contact messages are
                handled client-side and never transmitted to external servers.
              </p>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="mt-4 rounded-lg border border-slate-400/25 px-4 py-2 text-sm font-medium text-slate-100 hover:bg-white/6"
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="contact-name" className="block text-sm font-medium text-slate-200">
                    Your Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Alex Rivera"
                    className="mt-1.5 w-full rounded-xl border border-slate-400/20 bg-slate-950/75 px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-violet-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="contact-email" className="block text-sm font-medium text-slate-200">
                    Email (optional)
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="mt-1.5 w-full rounded-xl border border-slate-400/20 bg-slate-950/75 px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-violet-400 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="contact-topic" className="block text-sm font-medium text-slate-200">
                  Topic
                </label>
                <select
                  id="contact-topic"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-slate-400/20 bg-slate-950/75 px-3.5 py-2.5 text-sm text-slate-100 focus:border-violet-400 focus:outline-none"
                >
                  <option>General Question</option>
                  <option>Feedback on a Verification Result</option>
                  <option>Accessibility Suggestion</option>
                  <option>Educational Resource Request</option>
                </select>
              </div>

              <div>
                <label htmlFor="contact-message" className="block text-sm font-medium text-slate-200">
                  Message
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share your feedback or question. Never include passwords, OTPs, or banking numbers."
                  className="mt-1.5 w-full rounded-xl border border-slate-400/20 bg-slate-950/75 px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-violet-400 focus:outline-none"
                />
              </div>

              {formError && (
                <p role="alert" className="text-sm text-rose-300">
                  {formError}
                </p>
              )}

              <button
                type="submit"
                className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-violet-600 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-violet-500"
              >
                Send Message
              </button>
            </form>
          )}
        </section>

        {/* Report Suspicious Content & Local Log */}
        <section className="flex flex-col gap-6 lg:col-span-5">
          <div className="glass-panel rounded-2xl p-6">
            <div className="flex items-center gap-2.5">
              <Flag className="h-5 w-5 text-rose-300" aria-hidden="true" />
              <h2 className="font-display text-lg font-bold text-white">
                Log Suspicious Content
              </h2>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              Spotted a scam text, fake job offer, or phishing website? Save a redacted summary to
              your browser’s personal report log for reference.
            </p>
            <button
              type="button"
              onClick={onOpenReportModal}
              className="mt-4 inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-rose-500"
            >
              <Flag className="h-4 w-4" aria-hidden="true" />
              Report Suspicious Content
            </button>
          </div>

          <div className="glass-panel flex-1 rounded-2xl p-6">
            <div className="flex items-center gap-2.5">
              <Mail className="h-5 w-5 text-violet-300" aria-hidden="true" />
              <h2 className="font-display text-lg font-bold text-white">
                Saved Local Reports ({reports.length})
              </h2>
            </div>
            {reports.length === 0 ? (
              <p className="mt-3 text-sm text-slate-400">
                No reports saved yet. When you report a result or suspicious message, it appears
                here for your reference.
              </p>
            ) : (
              <ul className="mt-4 divide-y divide-slate-400/12">
                {reports.slice(0, 6).map((entry) => (
                  <li key={entry.id} className="py-3 first:pt-0 last:pb-0">
                    <p className="text-sm font-medium text-slate-100">{entry.category}</p>
                    {entry.sourcePreview && (
                      <p className="mt-0.5 truncate font-mono text-xs text-slate-400">
                        {entry.sourcePreview}
                      </p>
                    )}
                    {entry.notes && (
                      <p className="mt-1 text-xs text-slate-300">{entry.notes}</p>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
