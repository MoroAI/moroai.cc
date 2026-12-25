import React from 'react';
import {
  FlaskConical,
  Download,
  ArrowRight,
  AlertTriangle,
  Cpu,
  FileCode2,
} from 'lucide-react';

const failureModes = [
  'Balanced or uniform datasets where rare classes do not exist (dedup overhead offers no tail-recall upside).',
  'Noisy OCR, corrupted text, or spam containing rare domain tokens (PPMI can mistakenly rescue junk).',
  'Boilerplate templates differing only by numeric thresholds or dates (lexical PPMI misses numeric-only diffs).',
  'Pure tone, style, or chat-formatting adaptation where rare factual edge cases are not the objective.',
];

export default function BenchmarkSection() {
  return (
    <section
      className="py-24 sm:py-32 bg-dark-900/40 border-y border-dark-800/80 relative overflow-hidden"
      id="benchmark"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Status Banner */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="inline-flex flex-wrap items-center justify-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-mono uppercase tracking-wider mb-6">
            <FlaskConical className="w-3.5 h-3.5 shrink-0" />
            <span>Reproducible Benchmark Harness · First Named-GPU Run Pending</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight mb-5">
            Zero Synthetic Numbers.{' '}
            <span className="bg-gradient-to-r from-amber-300 via-sky-300 to-moro-400 bg-clip-text text-transparent">
              One Honest Benchmark.
            </span>
          </h2>
          <p className="text-base sm:text-lg text-gray-300 leading-relaxed">
            Instead of fabricated testimonials or cherry-picked metrics, we publish the exact
            harness comparing naive cosine deduplication against cosine + MI Guard on a public,
            heavy-tailed compliance dataset — including where MI Guard fails.
          </p>
        </div>

        {/* Two-column summary */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-10">
          {/* Experiment Spec */}
          <div className="lg:col-span-7 rounded-2xl border border-dark-700/80 bg-dark-950/90 p-6 sm:p-8 shadow-xl flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2.5 text-xs font-mono uppercase tracking-wider text-moro-400 mb-4">
                <Cpu className="w-4 h-4" />
                <span>Experiment Protocol</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-bold text-white mb-4">
                Cosine Dedup vs. MI Guard on <code className="text-sky-300">LexGLUE / LEDGAR</code>
              </h3>
              <p className="text-sm text-gray-300 leading-relaxed mb-6">
                Measures CPU TF-IDF cosine deduplication vs. cosine + bigram PPMI rescue on
                heavy-tailed legal/compliance clauses. Every run logs exact CLI commands,
                wall-clock milliseconds (<code className="text-sky-300 font-mono text-xs">time.perf_counter()</code>),
                rare-clause retention, failure cases, and an unsigned SHA-256 manifest. Full LLM
                fine-tuning peak VRAM and Macro-F1 / Tail-F1 require running your TRL/Unsloth/Axolotl
                trainer on the emitted splits.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs mb-6">
                <div className="p-3.5 rounded-xl bg-dark-900 border border-dark-800">
                  <span className="text-gray-500 font-mono uppercase block mb-1">Dataset</span>
                  <span className="text-white font-semibold">coastalcph/lex_glue</span>
                  <span className="text-gray-400 block mt-0.5">LEDGAR clause split</span>
                </div>
                <div className="p-3.5 rounded-xl bg-dark-900 border border-dark-800">
                  <span className="text-gray-500 font-mono uppercase block mb-1">Hardware</span>
                  <span className="text-white font-semibold">Single Named GPU</span>
                  <span className="text-gray-400 block mt-0.5">Status: pending run</span>
                </div>
                <div className="p-3.5 rounded-xl bg-dark-900 border border-dark-800">
                  <span className="text-gray-500 font-mono uppercase block mb-1">Offline Check</span>
                  <span className="text-white font-semibold">Stdlib --smoke mode</span>
                  <span className="text-gray-400 block mt-0.5">No GPU or deps required</span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-dark-800">
              <a
                href="/benchmarks/"
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-moro-500 to-sky-600 hover:from-moro-400 hover:to-sky-500 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-all"
              >
                <span>View Full Benchmark Protocol</span>
                <ArrowRight className="w-4 h-4" />
              </a>
              <a
                href="/downloads/benchmark_mi_guard.py"
                download
                className="px-5 py-2.5 rounded-xl bg-dark-900 hover:bg-dark-800 border border-dark-700 text-gray-200 text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors"
              >
                <Download className="w-4 h-4 text-moro-400" />
                <span>Download benchmark_mi_guard.py</span>
              </a>
            </div>
          </div>

          {/* Where MI Guard Does Not Help */}
          <div className="lg:col-span-5 rounded-2xl border border-red-500/25 bg-dark-950/90 p-6 sm:p-8 shadow-xl flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-red-400 mb-4">
                <AlertTriangle className="w-4 h-4" />
                <span>Where MI Guard Does Not Help</span>
              </div>
              <ul className="space-y-3 text-sm text-gray-300 leading-relaxed mb-6">
                {failureModes.map((mode) => (
                  <li key={mode} className="flex items-start gap-2.5">
                    <span className="text-red-400 font-bold shrink-0 mt-0.5">•</span>
                    <span>{mode}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-4 border-t border-dark-800 text-xs text-gray-400 flex items-start gap-2">
              <FileCode2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>
                The script outputs explicit <code className="text-gray-200">false_positives_kept</code> and{' '}
                <code className="text-gray-200">false_negatives_dropped</code> arrays alongside a
                SHA-256 provenance manifest.
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
