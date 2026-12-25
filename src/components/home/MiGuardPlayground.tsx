import React, { useMemo, useState } from 'react';
import {
  Database,
  ShieldCheck,
  Scissors,
  AlertTriangle,
  ArrowRight,
  Sliders,
} from 'lucide-react';
import { evaluateMiGuardDemo, type DemoStatus } from '../../utils/wedgeDemo';

function renderHighlighted(text: string, tokens: string[]) {
  if (!tokens.length) return text;
  const escaped = tokens.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const re = new RegExp(`(\\b(?:${escaped.join('|')})\\b)`, 'gi');
  return text.split(re).map((part, idx) => {
    const hit = tokens.some((t) => t.toLowerCase() === part.toLowerCase());
    return hit ? (
      <mark
        key={idx}
        className="px-1 py-0.5 rounded bg-cyan-500/20 text-cyan-200 border border-cyan-400/30 font-semibold"
      >
        {part}
      </mark>
    ) : (
      <React.Fragment key={idx}>{part}</React.Fragment>
    );
  });
}

const STATUS_STYLE: Record<DemoStatus, { label: string; cls: string }> = {
  KEPT: {
    label: 'KEPT',
    cls: 'bg-sky-500/10 text-sky-300 border-sky-500/30',
  },
  PRUNED: {
    label: 'PRUNED',
    cls: 'bg-dark-800 text-gray-400 border-dark-700',
  },
  RESCUED: {
    label: 'RESCUED',
    cls: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40',
  },
  FALSE_POSITIVE: {
    label: '⚠ FALSE POS',
    cls: 'bg-amber-500/15 text-amber-300 border-amber-500/40',
  },
  FALSE_NEGATIVE: {
    label: '⚠ FALSE NEG',
    cls: 'bg-red-500/15 text-red-300 border-red-500/40',
  },
};

export default function MiGuardPlayground() {
  const [miGuardEnabled, setMiGuardEnabled] = useState(true);
  const [dedupThreshold, setDedupThreshold] = useState(0.75);

  const result = useMemo(
    () => evaluateMiGuardDemo(dedupThreshold, miGuardEnabled),
    [dedupThreshold, miGuardEnabled],
  );

  return (
    <article className="relative rounded-3xl border border-cyan-500/40 bg-gradient-to-b from-dark-900/90 to-dark-950/95 p-5 sm:p-7 shadow-2xl shadow-cyan-500/10 flex flex-col justify-between">
      {/* Subtle top edge highlight */}
      <div className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-cyan-400/70 to-transparent" />

      <div>
        {/* Wedge Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center text-white shadow-lg shadow-cyan-500/20 shrink-0">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-cyan-300">
                  01 / 19 · Active Core Wedge
                </span>
                <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
              </div>
              <h3 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
                MI Guard Data Hygiene
              </h3>
            </div>
          </div>

          <span className="text-[10px] font-mono uppercase tracking-wider text-gray-300 bg-dark-950 border border-dark-800 px-2.5 py-1 rounded-full">
            Live TF-IDF + PPMI
          </span>
        </div>

        <p className="text-xs sm:text-sm text-gray-300 leading-relaxed mb-5">
          Toggle MI Guard and drag the cosine threshold. This runs real client-side TF-IDF cosine
          similarity and smoothed bigram PPMI — including <strong className="text-white">both failure cases</strong>.
        </p>

        {/* Interactive Controls */}
        <div className="rounded-2xl border border-dark-800 bg-dark-950/80 p-3.5 sm:p-4 mb-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div
              role="group"
              aria-label="Deduplication mode"
              className="inline-flex rounded-xl bg-dark-900 border border-dark-800 p-1 gap-1"
            >
              <button
                type="button"
                onClick={() => setMiGuardEnabled(false)}
                aria-pressed={!miGuardEnabled}
                className={`px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-semibold inline-flex items-center gap-1.5 transition-all ${
                  !miGuardEnabled
                    ? 'bg-red-500/20 text-red-200 border border-red-500/40'
                    : 'text-gray-400 hover:text-white border border-transparent'
                }`}
              >
                <Scissors className="w-3.5 h-3.5 shrink-0" />
                <span>Naive Cosine</span>
              </button>
              <button
                type="button"
                onClick={() => setMiGuardEnabled(true)}
                aria-pressed={miGuardEnabled}
                className={`px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-semibold inline-flex items-center gap-1.5 transition-all ${
                  miGuardEnabled
                    ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/50'
                    : 'text-gray-400 hover:text-white border border-transparent'
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                <span>+ MI Guard</span>
              </button>
            </div>

            <div className="text-[11px] font-mono text-gray-400">
              PPMI rescue ≥ <span className="text-cyan-300 font-semibold">{result.ppmiThreshold}</span>
            </div>
          </div>

          <label className="block">
            <div className="flex items-center justify-between text-[11px] sm:text-xs font-mono text-gray-400 mb-1.5">
              <span className="inline-flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5 text-cyan-400" />
                <span>Cosine Dedup Threshold</span>
              </span>
              <span className="text-white font-bold">{dedupThreshold.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min={0.55}
              max={0.95}
              step={0.05}
              value={dedupThreshold}
              onChange={(e) => setDedupThreshold(Number(e.target.value))}
              aria-label="Cosine deduplication threshold"
              className="w-full h-1.5 bg-dark-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
            />
          </label>
        </div>

        {/* Live Counters */}
        <div
          aria-live="polite"
          className="grid grid-cols-3 gap-2 mb-4 text-center"
        >
          <div className="rounded-xl border border-dark-800 bg-dark-950/70 py-2.5 px-2">
            <div className="text-lg sm:text-xl font-black text-white font-mono">
              {result.rareSaved}/{result.rareTotal}
            </div>
            <div className="text-[10px] font-mono uppercase tracking-wider text-gray-400">
              Rare Saved
            </div>
          </div>
          <div className="rounded-xl border border-dark-800 bg-dark-950/70 py-2.5 px-2">
            <div className="text-lg sm:text-xl font-black text-amber-300 font-mono">
              {result.falsePositives}
            </div>
            <div className="text-[10px] font-mono uppercase tracking-wider text-gray-400">
              Spam Kept (FP)
            </div>
          </div>
          <div className="rounded-xl border border-dark-800 bg-dark-950/70 py-2.5 px-2">
            <div className="text-lg sm:text-xl font-black text-red-300 font-mono">
              {result.falseNegatives}
            </div>
            <div className="text-[10px] font-mono uppercase tracking-wider text-gray-400">
              Rare Lost (FN)
            </div>
          </div>
        </div>

        {/* Live Corpus Rows */}
        <ul className="space-y-2 mb-5 max-h-[21rem] overflow-y-auto pr-1" aria-label="Interactive MI Guard corpus rows">
          {result.rows.map((row) => {
            const st = STATUS_STYLE[row.status];
            const isDimmed = row.status === 'PRUNED';
            return (
              <li
                key={row.id}
                className={`rounded-xl border p-2.5 transition-all text-xs ${
                  row.status === 'RESCUED'
                    ? 'border-emerald-500/35 bg-emerald-500/[0.06]'
                    : row.status === 'FALSE_POSITIVE'
                    ? 'border-amber-500/35 bg-amber-500/[0.05]'
                    : row.status === 'FALSE_NEGATIVE'
                    ? 'border-red-500/35 bg-red-500/[0.05]'
                    : isDimmed
                    ? 'border-dark-800/70 bg-dark-950/40 opacity-70'
                    : 'border-dark-800 bg-dark-950/70'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-1.5 mb-1">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="font-mono text-[10px] font-bold text-gray-400 shrink-0">
                      {row.id}
                    </span>
                    <span className="text-[10px] font-semibold text-gray-300 truncate">
                      {row.tag}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="font-mono text-[10px] text-gray-500">
                      cos {row.maxSim.toFixed(2)} · ppmi {row.ppmi.toFixed(2)}
                    </span>
                    <span
                      className={`text-[9px] font-mono font-bold uppercase tracking-wider px-1.5 py-0.5 rounded border ${st.cls}`}
                    >
                      {st.label}
                    </span>
                  </div>
                </div>
                <p
                  className={`text-[11px] leading-snug line-clamp-2 ${
                    isDimmed ? 'line-through text-gray-500' : 'text-gray-300'
                  }`}
                >
                  {renderHighlighted(row.text, row.highlightTokens)}
                </p>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Footer Note & Links */}
      <div className="pt-4 border-t border-dark-800 flex flex-wrap items-center justify-between gap-3">
        <span className="text-[11px] text-gray-400 inline-flex items-center gap-1.5">
          <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
          <span>Embedded fixture (7 rows) · same math as CLI script</span>
        </span>
        <div className="flex items-center gap-4">
          <a
            href="/benchmarks/"
            className="inline-flex items-center gap-1 text-xs font-semibold text-cyan-300 hover:text-cyan-200 transition-colors"
          >
            <span>Benchmark Protocol</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
          <a
            href="/features/#data-compiler"
            className="inline-flex items-center gap-1 text-xs font-semibold text-gray-300 hover:text-white transition-colors"
          >
            <span>Spec</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </article>
  );
}
