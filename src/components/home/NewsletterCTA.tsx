import React, { useState } from 'react';
import {
  Mail,
  ArrowRight,
  Check,
  Github,
  FlaskConical,
  Terminal,
  AlertCircle,
} from 'lucide-react';

export default function NewsletterCTA() {
  const [email, setEmail] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'confirm' | 'dup' | 'rate_limited' | 'error'>('idle');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setStatus('loading');
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email, topic: 'newsletter', website: honeypot }),
      });
      const data = (await res.json().catch(() => ({}))) as any;

      if (res.status === 429) {
        setStatus('rate_limited');
        return;
      }

      if (!res.ok) {
        setStatus('error');
        return;
      }

      if (data.status === 'already_subscribed') {
        setStatus('dup');
      } else {
        setStatus('confirm');
      }
    } catch (err) {
      console.error('Newsletter subscription error:', err);
      setStatus('error');
    }
  };

  return (
    <section className="py-24 sm:py-32 bg-dark-950 relative overflow-hidden">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="rounded-3xl border border-dark-700/80 bg-gradient-to-b from-dark-900/90 to-dark-950/90 p-8 sm:p-14 text-center backdrop-blur-2xl shadow-2xl shadow-moro-500/10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-moro-500/10 border border-moro-500/20 text-moro-400 text-xs font-semibold uppercase tracking-wider mb-6">
            <FlaskConical className="w-3.5 h-3.5" />
            <span>Benchmark Updates</span>
          </div>

          <h2 className="text-3xl sm:text-5xl font-black text-white tracking-tight mb-6">
            Get Notified When the First Named-GPU Benchmark Drops
          </h2>
          <p className="text-base sm:text-lg text-gray-300 max-w-2xl mx-auto mb-10 leading-relaxed">
            One email when the first <code className="text-sky-300 font-mono text-sm sm:text-base">LexGLUE / LEDGAR</code>{' '}
            single-GPU run, raw failure cases, and SHA-256 manifest are published. No marketing drip.
          </p>

          {/* Form / Status Messages */}
          {status === 'confirm' ? (
            <div className="inline-flex items-center gap-3 px-6 py-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 font-medium animate-fade-in">
              <Check className="w-5 h-5 text-emerald-400 shrink-0" />
              <span>Confirmation sent. Check your inbox to confirm.</span>
            </div>
          ) : status === 'dup' ? (
            <div className="inline-flex items-center gap-3 px-6 py-4 rounded-xl bg-sky-500/10 border border-sky-500/30 text-sky-300 font-medium animate-fade-in">
              <Check className="w-5 h-5 text-sky-400 shrink-0" />
              <span>You are already subscribed.</span>
            </div>
          ) : (
            <div>
              <form
                onSubmit={handleSubmit}
                className="flex flex-col sm:flex-row items-center justify-center gap-3 max-w-md mx-auto mb-3"
              >
                {/* Honeypot field for bot mitigation */}
                <input
                  type="text"
                  name="website"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                  tabIndex={-1}
                  autoComplete="off"
                  className="hidden"
                  aria-hidden="true"
                />

                <div className="relative w-full">
                  <Mail className="w-5 h-5 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="email"
                    required
                    placeholder="name@company.com"
                    aria-label="Email address for benchmark release notification"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={status === 'loading'}
                    className="w-full pl-12 pr-4 py-3.5 rounded-xl bg-dark-950 border border-dark-700 text-white placeholder-gray-500 focus:outline-none focus:border-moro-500 focus:ring-1 focus:ring-moro-500 text-sm transition-all disabled:opacity-50"
                  />
                </div>
                <button
                  type="submit"
                  disabled={status === 'loading'}
                  className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-gradient-to-r from-moro-500 to-sky-600 hover:from-moro-400 hover:to-sky-500 text-white font-semibold text-sm shadow-lg shadow-moro-500/25 transition-all flex items-center justify-center gap-2 shrink-0 hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50"
                >
                  <span>{status === 'loading' ? 'Subscribing…' : 'Notify me'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>

              {status === 'rate_limited' && (
                <p className="text-xs text-amber-400 flex items-center justify-center gap-1.5 mt-2">
                  <AlertCircle className="w-3.5 h-3.5" />
                  Too many attempts from this IP. Please try again later.
                </p>
              )}

              {status === 'error' && (
                <p className="text-xs text-red-400 flex items-center justify-center gap-1.5 mt-2">
                  <AlertCircle className="w-3.5 h-3.5" />
                  Could not complete request. Please verify your email address and try again.
                </p>
              )}
            </div>
          )}

          {/* Secondary Actions */}
          <div className="pt-8 mt-6 border-t border-dark-800 flex flex-wrap items-center justify-center gap-6 text-sm text-gray-400">
            <a
              href="https://github.com/moroai/moro/issues"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 hover:text-white transition-colors"
            >
              <Github className="w-4 h-4 text-gray-400" />
              <span>Critique or submit a run on GitHub Issues</span>
            </a>
            <span className="text-dark-700 hidden sm:inline">•</span>
            <a
              href="/benchmarks/"
              className="flex items-center gap-2 text-moro-400 hover:text-moro-300 font-medium transition-colors"
            >
              <FlaskConical className="w-4 h-4" />
              <span>Benchmark Protocol</span>
            </a>
            <span className="text-dark-700 hidden sm:inline">•</span>
            <a
              href="/docs/getting-started/quickstart/"
              className="flex items-center gap-2 hover:text-white transition-colors"
            >
              <Terminal className="w-4 h-4 text-gray-400" />
              <span>Quickstart Guide</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
