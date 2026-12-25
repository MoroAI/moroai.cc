import React, { useState } from 'react';
import {
  ArrowRight,
  Github,
  Copy,
  Check,
  Shield,
  Database,
  FileCheck,
  Layers,
  FlaskConical,
} from 'lucide-react';
import InteractiveTerminal from './InteractiveTerminal';

export default function Hero() {
  const [copied, setCopied] = useState(false);

  const copyInstall = () => {
    try {
      navigator.clipboard?.writeText('pip install moroai');
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <section className="relative min-h-screen pt-32 pb-24 flex flex-col items-center justify-center overflow-hidden bg-dark-950">
      {/* Dynamic ambient backgrounds */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_-10%,rgba(14,165,233,0.16),rgba(255,255,255,0))]" />
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b18_1px,transparent_1px),linear-gradient(to_bottom,#1e293b18_1px,transparent_1px)] bg-[size:32px_32px] pointer-events-none" />

      {/* Subtle gradient orbs */}
      <div className="absolute top-1/4 left-1/12 w-96 h-96 bg-moro-500/10 rounded-full blur-3xl pointer-events-none animate-float" />
      <div
        className="absolute bottom-1/4 right-1/12 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl pointer-events-none animate-float"
        style={{ animationDelay: '-3s' }}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        {/* Release Pill Badge */}
        <a
          href="/#comparison"
          className="inline-flex flex-wrap items-center justify-center gap-2 px-4 py-2 rounded-full bg-dark-900/90 border border-moro-500/30 text-moro-300 text-xs sm:text-sm font-medium mb-8 backdrop-blur-md shadow-lg shadow-moro-500/10 hover:border-moro-400/50 transition-colors"
        >
          <span className="w-2 h-2 rounded-full bg-moro-400" />
          <span className="font-mono text-gray-200">v0.1.0</span>
          <span className="text-gray-500">·</span>
          <span className="text-gray-300">Apache-2.0</span>
          <span className="text-gray-500">·</span>
          <span className="font-semibold text-moro-400">Works with TRL, Unsloth &amp; Axolotl</span>
          <ArrowRight className="w-3.5 h-3.5 text-moro-400" />
        </a>

        {/* Hero Headline */}
        <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-white mb-6 max-w-5xl mx-auto leading-[1.1]">
          Data Hygiene &amp; Audit Provenance{' '}
          <br className="hidden sm:inline" />
          <span className="bg-gradient-to-r from-moro-400 via-sky-300 to-purple-400 bg-clip-text text-transparent">
            for Your Fine-Tuning Stack.
          </span>
        </h1>

        {/* Subhead */}
        <p className="text-lg sm:text-xl text-gray-300 max-w-3xl mx-auto mb-10 leading-relaxed font-normal">
          <code className="text-moro-300 bg-dark-900 border border-dark-800 px-1.5 py-0.5 rounded font-mono text-base sm:text-lg">
            pip install moroai
          </code>{' '}
          adds <strong className="text-white">MI Guard</strong> data curation (avoiding silent loss of rare domain edge cases),{' '}
          <strong className="text-white">pre-flight VRAM checks</strong>,{' '}
          <strong className="text-white">deterministic eval + drift gates</strong>, and a{' '}
          <strong className="text-white">SHA-256 provenance SBOM</strong> linking{' '}
          <span className="font-mono text-sky-300 text-base sm:text-lg">data → recipe → weights</span>{' '}
          on top of TRL, Unsloth, or Axolotl — without replacing your trainer.
        </p>

        {/* CTA Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-8">
          <a
            href="/benchmarks/"
            className="w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-moro-500 to-sky-600 hover:from-moro-400 hover:to-sky-500 text-white rounded-xl font-semibold text-base shadow-xl shadow-moro-500/25 hover:shadow-moro-500/40 hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 flex items-center justify-center gap-2 group"
          >
            <FlaskConical className="w-4 h-4" />
            <span>Inspect Benchmark Protocol</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </a>

          <a
            href="/docs/getting-started/quickstart/"
            className="w-full sm:w-auto px-8 py-4 bg-dark-900/90 hover:bg-dark-800 text-white rounded-xl font-semibold text-base border border-dark-700 hover:border-dark-600 transition-all duration-200 flex items-center justify-center gap-2 shadow-lg"
          >
            <span>Quickstart</span>
          </a>

          <a
            href="https://github.com/moroai/moro"
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto px-6 py-4 bg-transparent hover:bg-dark-900 text-gray-300 hover:text-white rounded-xl font-semibold text-base border border-dark-800 hover:border-dark-700 transition-all duration-200 flex items-center justify-center gap-2"
          >
            <Github className="w-5 h-5" />
            <span>GitHub</span>
          </a>
        </div>

        {/* Quick Install Copy Snippet */}
        <div className="flex items-center justify-center mb-12">
          <div className="inline-flex items-center gap-3 bg-dark-900/90 border border-dark-800 px-4 py-2.5 rounded-xl font-mono text-sm text-gray-300 shadow-inner">
            <span className="text-moro-400 select-none">$</span>
            <span>pip install moroai</span>
            <button
              onClick={copyInstall}
              className="p-1 rounded-md text-gray-400 hover:text-white hover:bg-dark-800 transition-colors ml-2"
              title="Copy install command"
              aria-label="Copy install command"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Feature Badges */}
        <div className="grid grid-cols-2 lg:flex lg:flex-wrap items-center justify-center gap-2 sm:gap-3 mb-12 sm:mb-16 max-w-4xl mx-auto">
          <div className="flex items-center gap-1.5 sm:gap-2 px-3 sm:px-3.5 py-1.5 rounded-lg bg-dark-900/70 border border-dark-800 text-[11px] sm:text-sm text-gray-300">
            <Database className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-cyan-400 shrink-0" />
            <span className="truncate">MI Guard Data Hygiene</span>
          </div>
          <div className="flex items-center gap-1.5 sm:gap-2 px-3 sm:px-3.5 py-1.5 rounded-lg bg-dark-900/70 border border-dark-800 text-[11px] sm:text-sm text-gray-300">
            <FileCheck className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-400 shrink-0" />
            <span className="truncate">SHA-256 Provenance SBOM</span>
          </div>
          <div className="flex items-center gap-1.5 sm:gap-2 px-3 sm:px-3.5 py-1.5 rounded-lg bg-dark-900/70 border border-dark-800 text-[11px] sm:text-sm text-gray-300">
            <Shield className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-400 shrink-0" />
            <span className="truncate">Deterministic Eval + Drift</span>
          </div>
          <div className="flex items-center gap-1.5 sm:gap-2 px-3 sm:px-3.5 py-1.5 rounded-lg bg-dark-900/70 border border-dark-800 text-[11px] sm:text-sm text-gray-300">
            <Layers className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-purple-400 shrink-0" />
            <span className="truncate">Wraps TRL / Unsloth / Axolotl</span>
          </div>
        </div>

        {/* Interactive Multi-Tab Terminal Demo */}
        <div className="max-w-4xl mx-auto text-left w-full">
          <InteractiveTerminal />
        </div>
      </div>
    </section>
  );
}
