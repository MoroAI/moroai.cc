import React, { useMemo, useState } from 'react';
import {
  FileCheck,
  ShieldCheck,
  ShieldAlert,
  RotateCcw,
  ArrowRight,
  Zap,
} from 'lucide-react';
import { sha256Hex } from '../../utils/wedgeDemo';

type TamperTarget = 'none' | 'data' | 'recipe' | 'weights' | 'eval';

const BASE_PAYLOADS = {
  data: 'curated.jsonl::{"clause":"notice_period","days":90}',
  recipe: 'moro.yaml::base=Qwen2.5-7B;quant=nf4;r=16;lr=2e-4',
  weights: 'adapter_model.safetensors::bytes=v0.1.0-seed42',
  eval: 'eval_rules.yaml::required_keys=["clause","days"];max_drift=0.05',
};

const TAMPERED_PAYLOADS: Record<Exclude<TamperTarget, 'none'>, { value: string; note: string }> = {
  data: {
    value: 'curated.jsonl::{"clause":"notice_period","days":7}',
    note: '1-byte silent change: "90" → "7" in curated.jsonl',
  },
  recipe: {
    value: 'moro.yaml::base=Qwen2.5-7B;quant=nf4;r=16;lr=5e-4',
    note: 'Hyperparameter mutation: lr 2e-4 → 5e-4 in moro.yaml',
  },
  weights: {
    value: 'adapter_model.safetensors::bytes=unverified-swap',
    note: 'Swapped adapter checkpoint binary after evaluation',
  },
  eval: {
    value: 'eval_rules.yaml::required_keys=["clause"];max_drift=0.05',
    note: 'Dropped required JSON schema key "days" from eval gate',
  },
};

const NODE_META = [
  { key: 'data' as const, num: '01', label: 'DATASET', file: 'curated.jsonl' },
  { key: 'recipe' as const, num: '02', label: 'RECIPE', file: 'moro.yaml' },
  { key: 'weights' as const, num: '03', label: 'WEIGHTS', file: 'adapter.safetensors' },
  { key: 'eval' as const, num: '04', label: 'EVAL GATE', file: 'eval_rules.yaml' },
];

export default function SbomTamperPlayground() {
  const [tamper, setTamper] = useState<TamperTarget>('none');

  const expectedHashes = useMemo(() => {
    const data = sha256Hex(BASE_PAYLOADS.data);
    const recipe = sha256Hex(`${data}|${BASE_PAYLOADS.recipe}`);
    const weights = sha256Hex(`${recipe}|${BASE_PAYLOADS.weights}`);
    const evalGate = sha256Hex(`${weights}|${BASE_PAYLOADS.eval}`);
    return { data, recipe, weights, eval: evalGate };
  }, []);

  const currentHashes = useMemo(() => {
    const dPayload = tamper === 'data' ? TAMPERED_PAYLOADS.data.value : BASE_PAYLOADS.data;
    const rPayload = tamper === 'recipe' ? TAMPERED_PAYLOADS.recipe.value : BASE_PAYLOADS.recipe;
    const wPayload = tamper === 'weights' ? TAMPERED_PAYLOADS.weights.value : BASE_PAYLOADS.weights;
    const ePayload = tamper === 'eval' ? TAMPERED_PAYLOADS.eval.value : BASE_PAYLOADS.eval;

    const data = sha256Hex(dPayload);
    const recipe = sha256Hex(`${data}|${rPayload}`);
    const weights = sha256Hex(`${recipe}|${wPayload}`);
    const evalGate = sha256Hex(`${weights}|${ePayload}`);
    return { data, recipe, weights, eval: evalGate };
  }, [tamper]);

  const isIntact = tamper === 'none';

  const shortHash = (h: string) => `${h.slice(0, 10)}…${h.slice(-6)}`;

  return (
    <article className="relative rounded-3xl border border-emerald-500/40 bg-gradient-to-b from-dark-900/90 to-dark-950/95 p-5 sm:p-7 shadow-2xl shadow-emerald-500/10 flex flex-col justify-between">
      {/* Subtle top edge highlight */}
      <div className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-emerald-400/70 to-transparent" />

      <div>
        {/* Wedge Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center text-white shadow-lg shadow-emerald-500/20 shrink-0">
              <FileCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                  02 / 19 · Active Core Wedge
                </span>
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              </div>
              <h3 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
                Eval Gates + SHA-256 SBOM
              </h3>
            </div>
          </div>

          <span className="text-[10px] font-mono uppercase tracking-wider text-gray-300 bg-dark-950 border border-dark-800 px-2.5 py-1 rounded-full">
            Live SHA-256 Chain
          </span>
        </div>

        <p className="text-xs sm:text-sm text-gray-300 leading-relaxed mb-5">
          Click any tamper button below to mutate a single input. Every hash is computed live with
          real <code className="text-emerald-300 font-mono text-xs">SHA-256</code> and cascades
          downstream through the unsigned manifest.
        </p>

        {/* Live Chain Verdict Banner */}
        <div
          aria-live="polite"
          className={`rounded-2xl border p-3.5 mb-4 flex items-center justify-between gap-3 transition-all ${
            isIntact
              ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
              : 'border-red-500/45 bg-red-500/10 text-red-200'
          }`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            {isIntact ? (
              <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
            ) : (
              <ShieldAlert className="w-5 h-5 text-red-400 shrink-0" />
            )}
            <div className="min-w-0">
              <div className="font-mono text-xs font-bold uppercase tracking-wider">
                {isIntact
                  ? 'Chain Verified · SHA-256 Match'
                  : `Tamper Detected · Mismatch at ${NODE_META.find((n) => n.key === tamper)?.label}`}
              </div>
              <div className="text-[11px] opacity-85 truncate">
                {isIntact
                  ? 'data → recipe → weights → eval gate hashes match baseline manifest.'
                  : TAMPERED_PAYLOADS[tamper].note}
              </div>
            </div>
          </div>

          {!isIntact && (
            <button
              type="button"
              onClick={() => setTamper('none')}
              className="px-2.5 py-1.5 rounded-lg bg-dark-950/90 hover:bg-dark-900 border border-dark-700 text-[11px] font-semibold text-white inline-flex items-center gap-1 shrink-0"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset</span>
            </button>
          )}
        </div>

        {/* Chained Hash Nodes */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-4">
          {NODE_META.map((node) => {
            const exp = expectedHashes[node.key];
            const cur = currentHashes[node.key];
            const mismatch = exp !== cur;
            const isSource = tamper === node.key;
            return (
              <div
                key={node.key}
                className={`rounded-xl border p-3 transition-all ${
                  isSource
                    ? 'border-red-500/60 bg-red-500/10'
                    : mismatch
                    ? 'border-amber-500/45 bg-amber-500/[0.07]'
                    : 'border-dark-800 bg-dark-950/75'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-gray-300">
                    {node.num} · {node.label}
                  </span>
                  <span
                    className={`font-mono text-[9px] font-bold uppercase px-1.5 py-0.5 rounded border ${
                      isSource
                        ? 'bg-red-500/20 text-red-200 border-red-500/40'
                        : mismatch
                        ? 'bg-amber-500/20 text-amber-200 border-amber-500/40'
                        : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                    }`}
                  >
                    {isSource ? 'TAMPERED' : mismatch ? 'CASCADE' : 'OK'}
                  </span>
                </div>
                <div className="text-[11px] font-mono text-gray-400 truncate mb-1">
                  {node.file}
                </div>
                <div
                  className={`text-[11px] font-mono font-semibold truncate ${
                    mismatch ? 'text-red-300' : 'text-emerald-300'
                  }`}
                >
                  {shortHash(cur)}
                </div>
                {mismatch && (
                  <div className="text-[10px] font-mono text-gray-500 truncate mt-0.5">
                    exp: {shortHash(exp)}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Tamper Controls */}
        <div className="mb-4">
          <div className="text-[10px] font-mono uppercase tracking-wider text-gray-400 mb-2 flex items-center gap-1.5">
            <Zap className="w-3.5 h-3.5 text-amber-400" />
            <span>Try Breaking the Chain Live</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setTamper(tamper === 'data' ? 'none' : 'data')}
              aria-pressed={tamper === 'data'}
              className={`px-3 py-2 rounded-xl border text-[11px] font-semibold text-left transition-all ${
                tamper === 'data'
                  ? 'border-red-500/60 bg-red-500/15 text-red-200'
                  : 'border-dark-800 bg-dark-950/80 hover:border-red-500/40 text-gray-300 hover:text-white'
              }`}
            >
              Tamper 1 byte in Data
            </button>
            <button
              type="button"
              onClick={() => setTamper(tamper === 'recipe' ? 'none' : 'recipe')}
              aria-pressed={tamper === 'recipe'}
              className={`px-3 py-2 rounded-xl border text-[11px] font-semibold text-left transition-all ${
                tamper === 'recipe'
                  ? 'border-red-500/60 bg-red-500/15 text-red-200'
                  : 'border-dark-800 bg-dark-950/80 hover:border-red-500/40 text-gray-300 hover:text-white'
              }`}
            >
              Mutate Recipe LR
            </button>
            <button
              type="button"
              onClick={() => setTamper(tamper === 'weights' ? 'none' : 'weights')}
              aria-pressed={tamper === 'weights'}
              className={`px-3 py-2 rounded-xl border text-[11px] font-semibold text-left transition-all ${
                tamper === 'weights'
                  ? 'border-red-500/60 bg-red-500/15 text-red-200'
                  : 'border-dark-800 bg-dark-950/80 hover:border-red-500/40 text-gray-300 hover:text-white'
              }`}
            >
              Swap Adapter Weights
            </button>
            <button
              type="button"
              onClick={() => setTamper(tamper === 'eval' ? 'none' : 'eval')}
              aria-pressed={tamper === 'eval'}
              className={`px-3 py-2 rounded-xl border text-[11px] font-semibold text-left transition-all ${
                tamper === 'eval'
                  ? 'border-red-500/60 bg-red-500/15 text-red-200'
                  : 'border-dark-800 bg-dark-950/80 hover:border-red-500/40 text-gray-300 hover:text-white'
              }`}
            >
              Break Eval Rule
            </button>
          </div>
        </div>

        {/* Live Unsigned SBOM Preview */}
        <pre className="p-3.5 rounded-xl border border-dark-800 bg-dark-950 font-mono text-[11px] text-emerald-300 overflow-x-auto leading-relaxed mb-5">
          <code>{`{
  "signing": "unsigned-sha256",
  "signature": null,
  "chain_root_sha256": "${currentHashes.eval.slice(0, 24)}…",
  "verified": ${isIntact ? 'true' : 'false'}${!isIntact ? `,\n  "mismatch_at": "${tamper}"` : ''}
}`}</code>
        </pre>
      </div>

      {/* Footer Links */}
      <div className="pt-4 border-t border-dark-800 flex flex-wrap items-center justify-between gap-3">
        <span className="text-[11px] text-gray-400 font-mono">
          Sign externally (e.g. cosign) if required
        </span>
        <div className="flex items-center gap-4">
          <a
            href="/features/#eval-harness"
            className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-300 hover:text-emerald-200 transition-colors"
          >
            <span>Eval Spec</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
          <a
            href="/features/#governance"
            className="inline-flex items-center gap-1 text-xs font-semibold text-gray-300 hover:text-white transition-colors"
          >
            <span>SBOM Spec</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </article>
  );
}
