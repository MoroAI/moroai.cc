import React, { useState } from 'react';
import {
  Lock,
  Cpu,
  Zap,
  RefreshCcw,
  Rocket,
  LayoutDashboard,
  LineChart,
  Boxes,
  GitBranch,
  Terminal,
  Activity,
  Server,
  Shield,
  Sliders,
  Key,
  Layers,
  Database,
  FileCheck,
  Radio,
  Wrench,
  ArrowRight,
  Sparkles,
} from 'lucide-react';

type VaultTier = 'supporting' | 'soon';
type FilterMode = 'all17' | 'supporting' | 'soon' | 'map19';

interface SubsystemEntry {
  num: string;
  name: string;
  tier: VaultTier | 'core';
  icon: React.ComponentType<{ className?: string }>;
  short: string;
  whyGated: string;
  unlockGate: string;
  docHref: string;
}

const CORE_WEDGE_ENTRIES: SubsystemEntry[] = [
  {
    num: '01',
    name: 'MI Guard Data Hygiene',
    tier: 'core',
    icon: Database,
    short: 'Edge-case-safe curation (PPMI + cosine)',
    whyGated: 'Not gated — active Core Wedge 01.',
    unlockGate: 'Live now. Benchmark run pending on LexGLUE / LEDGAR.',
    docHref: '/benchmarks/',
  },
  {
    num: '02',
    name: 'Eval Gates + SHA-256 SBOM',
    tier: 'core',
    icon: FileCheck,
    short: 'Deterministic assertions, drift & manifest',
    whyGated: 'Not gated — active Core Wedge 02.',
    unlockGate: 'Live now. Used for independent audit provenance.',
    docHref: '/features/#governance',
  },
];

const VAULTED_17: SubsystemEntry[] = [
  {
    num: '03',
    name: 'Pre-Flight VRAM Audit',
    tier: 'supporting',
    icon: Cpu,
    short: 'Analytical memory check',
    whyGated: 'Helpful check before launching a job, but secondary to data hygiene and audit provenance. Always verify peak VRAM on your actual GPU.',
    unlockGate: 'Shipped as supporting utility in v0.1.0.',
    docHref: '/features/#recipe-engine',
  },
  {
    num: '04',
    name: 'OOM Auto-Recovery Wrapper',
    tier: 'supporting',
    icon: Zap,
    short: '5-step escalation fallback',
    whyGated: 'Useful only if you run Moro’s built-in QLoRA loop instead of TRL, Unsloth, or Axolotl. Scope-frozen while we focus on the trainer-agnostic wedge.',
    unlockGate: 'Shipped as supporting fallback in v0.1.0.',
    docHref: '/features/#training-engine',
  },
  {
    num: '05',
    name: 'DPO Feedback Flywheel',
    tier: 'soon',
    icon: RefreshCcw,
    short: 'Preference pair mining',
    whyGated: 'Premature until teams trust data curation and deterministic eval gates first. TRL already offers mature DPO/GRPO trainers.',
    unlockGate: 'Gate A: External benchmark validation · or Gate B: Real audit workflow usage',
    docHref: '/docs/concepts/flywheel/',
  },
  {
    num: '06',
    name: 'GGUF / Ollama Exporter',
    tier: 'soon',
    icon: Rocket,
    short: 'Quantize & local deploy',
    whyGated: 'Unsloth and llama.cpp already handle GGUF/Ollama export cleanly — no reason to duplicate mature tooling right now.',
    unlockGate: 'Gate A: External benchmark validation · or Gate B: Real audit workflow usage',
    docHref: '/docs/deployment/ollama/',
  },
  {
    num: '07',
    name: 'Mission Control Web UI',
    tier: 'soon',
    icon: LayoutDashboard,
    short: 'Local React dashboard',
    whyGated: 'Polished dashboards are expensive to maintain and don’t differentiate a solo v0.1.0 project. CLI + JSON artifacts come first.',
    unlockGate: 'Gate A: External benchmark validation · or Gate B: Real audit workflow usage',
    docHref: '/docs/concepts/dashboard/',
  },
  {
    num: '08',
    name: 'Experiment Analytics',
    tier: 'soon',
    icon: LineChart,
    short: 'Cross-run comparisons',
    whyGated: 'Engineers already use Weights & Biases, MLflow, or TensorBoard. Moro emits plain JSON so existing trackers stay in charge.',
    unlockGate: 'Gate A: External benchmark validation · or Gate B: Real audit workflow usage',
    docHref: '/docs/cli/analytics/',
  },
  {
    num: '09',
    name: 'Lineage Graph Ledger',
    tier: 'soon',
    icon: GitBranch,
    short: 'SQLite DAG tracking',
    whyGated: 'A flat SHA-256 SBOM manifest handles core audit traceability without locking teams into a custom SQLite graph database.',
    unlockGate: 'Gate B: Real multi-run audit workflow requiring graph queries',
    docHref: '/docs/concepts/lineage-graphs/',
  },
  {
    num: '10',
    name: 'Plugin Entry-Points',
    tier: 'soon',
    icon: Boxes,
    short: 'Custom Python hooks',
    whyGated: 'Premature abstraction before external contributors ask for plugin APIs around the core wedges.',
    unlockGate: 'Gate A: 20+ external engineers engaging with the benchmark / repo',
    docHref: '/docs/cli/plugins/',
  },
  {
    num: '11',
    name: 'Background Services Daemon',
    tier: 'soon',
    icon: Server,
    short: 'Queue workers & daemons',
    whyGated: 'Adds operational complexity most single-GPU engineers do not want. Plain synchronous CLI runs are easier to audit.',
    unlockGate: 'Gate B: Real production workflow requiring unattended queuing',
    docHref: '/docs/cli/services/',
  },
  {
    num: '12',
    name: 'REST API Server',
    tier: 'soon',
    icon: Layers,
    short: 'Local HTTP endpoints',
    whyGated: 'Frozen until real callers need HTTP orchestration instead of importing the CLI or Python modules directly.',
    unlockGate: 'Gate B: Real audit workflow integrating over HTTP',
    docHref: '/docs/api/rest/',
  },
  {
    num: '13',
    name: 'WebSocket Telemetry Pipe',
    tier: 'soon',
    icon: Radio,
    short: 'Streaming run metrics',
    whyGated: 'Only exists to feed the optional web UI. Frozen alongside Mission Control.',
    unlockGate: 'Gate A / B: Only after Mission Control demand is proven',
    docHref: '/docs/api/websocket/',
  },
  {
    num: '14',
    name: 'Regex PII Pre-Scanner',
    tier: 'soon',
    icon: Key,
    short: 'Basic redaction helper',
    whyGated: 'Regex redaction is helpful hygiene but never a compliance guarantee. Dedicated tools (e.g. Presidio) belong in regulated stacks.',
    unlockGate: 'Gate B: Scoped only as an explicit pre-flight helper inside MI Guard',
    docHref: '/docs/guides/privacy/',
  },
  {
    num: '15',
    name: 'Wasserstein Drift Monitor',
    tier: 'soon',
    icon: Activity,
    short: 'Embedding shift checks',
    whyGated: 'Part of the broader eval story, kept frozen on new features until deterministic assertions prove real-world adoption.',
    unlockGate: 'Gate B: Real audit workflow requesting drift thresholds',
    docHref: '/docs/concepts/drift-detection/',
  },
  {
    num: '16',
    name: 'Adversarial Typo Stress',
    tier: 'soon',
    icon: Shield,
    short: 'Perturbation test harness',
    whyGated: 'Secondary eval layer behind exact schema/regex assertions. Kept frozen until core benchmark feedback comes in.',
    unlockGate: 'Gate A: External benchmark feedback requesting robustness tests',
    docHref: '/docs/concepts/eval-harness/',
  },
  {
    num: '17',
    name: 'Docker & K8s Manifests',
    tier: 'soon',
    icon: Wrench,
    short: 'Container deployment specs',
    whyGated: 'Maintained docs only — container orchestration isn’t differentiated while v0.1.0 is proving MI Guard and SBOM value.',
    unlockGate: 'Gate B: Real deployment workflow requiring containers',
    docHref: '/docs/deployment/kubernetes/',
  },
  {
    num: '18',
    name: 'Template Project Scaffolder',
    tier: 'soon',
    icon: Terminal,
    short: 'moro init templates',
    whyGated: 'Convenience boilerplate. Wrapping existing TRL/Unsloth/Axolotl repos directly matters more than scaffolding new folders.',
    unlockGate: 'Gate A / B: Expand only if users ask for more starter templates',
    docHref: '/docs/cli/init/',
  },
  {
    num: '19',
    name: 'Auto-Hyperparam Presets',
    tier: 'soon',
    icon: Sliders,
    short: 'GPU tier config profiles',
    whyGated: 'Mature trainers already maintain vetted model-specific recipes. Frozen to keep attention on verifiable curation & provenance.',
    unlockGate: 'Gate A: External benchmark adoption',
    docHref: '/docs/cli/recipe/',
  },
];

export default function SubsystemVault() {
  const [filter, setFilter] = useState<FilterMode>('all17');
  const [selected, setSelected] = useState<SubsystemEntry>(VAULTED_17[2]); // DPO Flywheel default X-ray

  const visibleEntries =
    filter === 'map19'
      ? [...CORE_WEDGE_ENTRIES, ...VAULTED_17]
      : filter === 'supporting'
      ? VAULTED_17.filter((e) => e.tier === 'supporting')
      : filter === 'soon'
      ? VAULTED_17.filter((e) => e.tier === 'soon')
      : VAULTED_17;

  return (
    <div className="mt-16 sm:mt-20 rounded-3xl border border-dark-800 bg-dark-900/50 p-5 sm:p-8 lg:p-10 backdrop-blur-xl shadow-2xl">
      {/* Vault Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8 pb-6 border-b border-dark-800">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-[11px] font-mono font-bold uppercase tracking-wider mb-3">
            <Lock className="w-3.5 h-3.5 shrink-0" />
            <span>The Other 17 of 19 Subsystems · Scope Vault</span>
          </div>
          <h3 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight mb-2">
            We Built 19 Modules.{' '}
            <span className="text-gray-400">We Froze 17 on Purpose.</span>
          </h3>
          <p className="text-sm text-gray-400 leading-relaxed">
            Click any module below to X-ray why it is intentionally gated right now, what unlocks
            it, and where its v0.1.0 reference doc lives.
          </p>
        </div>

        {/* Filter Controls */}
        <div
          role="group"
          aria-label="Filter subsystems"
          className="flex flex-wrap gap-2 shrink-0"
        >
          {[
            { id: 'all17' as const, label: 'Vaulted (17)' },
            { id: 'supporting' as const, label: 'Supporting (2)' },
            { id: 'soon' as const, label: 'Frozen / Soon (15)' },
            { id: 'map19' as const, label: 'Full 19 Map' },
          ].map((btn) => (
            <button
              key={btn.id}
              type="button"
              onClick={() => setFilter(btn.id)}
              aria-pressed={filter === btn.id}
              className={`px-3 py-1.5 rounded-xl border text-xs font-mono font-semibold transition-all ${
                filter === btn.id
                  ? btn.id === 'map19'
                    ? 'bg-cyan-500/20 text-cyan-200 border-cyan-400/50'
                    : 'bg-dark-800 text-white border-dark-600'
                  : 'bg-dark-950/70 text-gray-400 border-dark-800 hover:text-white hover:border-dark-700'
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Split: Blueprint Grid + Inline X-Ray Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Compact Interactive Tile Matrix */}
        <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
          {visibleEntries.map((item) => {
            const Icon = item.icon;
            const isSelected = selected.num === item.num;
            const isCore = item.tier === 'core';
            const isSupporting = item.tier === 'supporting';

            return (
              <button
                key={item.num}
                type="button"
                onClick={() => setSelected(item)}
                aria-pressed={isSelected}
                className={`group text-left p-3 rounded-xl border transition-all duration-200 flex flex-col justify-between min-h-[5.75rem] ${
                  isCore
                    ? isSelected
                      ? 'border-cyan-400 bg-cyan-500/15 shadow-lg shadow-cyan-500/15'
                      : 'border-cyan-500/50 bg-cyan-500/10 hover:border-cyan-400'
                    : isSelected
                    ? 'border-amber-400/60 bg-dark-800/90 shadow-lg'
                    : isSupporting
                    ? 'border-sky-500/30 bg-dark-950/80 hover:border-sky-400/50'
                    : 'border-dark-800 bg-dark-950/60 hover:border-dark-600 hover:bg-dark-900/70 opacity-80 hover:opacity-100'
                }`}
              >
                <div className="flex items-center justify-between gap-1 mb-2">
                  <span
                    className={`font-mono text-[10px] font-bold ${
                      isCore
                        ? 'text-cyan-300'
                        : isSupporting
                        ? 'text-sky-400'
                        : 'text-gray-500'
                    }`}
                  >
                    {item.num}
                  </span>
                  {isCore ? (
                    <Sparkles className="w-3.5 h-3.5 text-cyan-300 shrink-0" />
                  ) : isSupporting ? (
                    <Icon className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                  ) : (
                    <Lock className="w-3 h-3 text-gray-500 group-hover:text-amber-300 transition-colors shrink-0" />
                  )}
                </div>

                <div>
                  <div
                    className={`text-xs font-bold leading-tight mb-1 ${
                      isCore ? 'text-white' : isSelected ? 'text-white' : 'text-gray-300'
                    }`}
                  >
                    {item.name}
                  </div>
                  <div
                    className={`font-mono text-[9px] uppercase tracking-wider ${
                      isCore
                        ? 'text-cyan-300 font-bold'
                        : isSupporting
                        ? 'text-sky-400'
                        : 'text-gray-500'
                    }`}
                  >
                    {isCore ? 'CORE WEDGE' : isSupporting ? 'SUPPORTING' : 'SOON · FROZEN'}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Inline X-Ray Inspector Panel */}
        <aside
          aria-live="polite"
          className="lg:col-span-4 rounded-2xl border border-dark-700 bg-dark-950/90 p-5 sm:p-6 shadow-xl flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between gap-2 pb-3 mb-4 border-b border-dark-800">
              <span className="font-mono text-xs font-bold text-gray-400">
                MODULE {selected.num} / 19
              </span>
              <span
                className={`font-mono text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${
                  selected.tier === 'core'
                    ? 'bg-cyan-500/15 text-cyan-300 border-cyan-400/40'
                    : selected.tier === 'supporting'
                    ? 'bg-sky-500/15 text-sky-300 border-sky-500/30'
                    : 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                }`}
              >
                {selected.tier === 'core'
                  ? 'Active Core Wedge'
                  : selected.tier === 'supporting'
                  ? 'v0.1.0 Supporting'
                  : 'Frozen · Soon'}
              </span>
            </div>

            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-xl bg-dark-900 border border-dark-800 flex items-center justify-center text-moro-400 shrink-0">
                <selected.icon className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-lg font-extrabold text-white leading-tight">
                  {selected.name}
                </h4>
                <p className="text-xs text-gray-400">{selected.short}</p>
              </div>
            </div>

            <div className="space-y-4 mt-4 text-xs sm:text-sm">
              <div>
                <div className="font-mono text-[10px] uppercase tracking-wider text-gray-500 font-bold mb-1">
                  Why It&apos;s {selected.tier === 'core' ? 'Active' : 'Gated Right Now'}
                </div>
                <p className="text-gray-300 leading-relaxed">{selected.whyGated}</p>
              </div>

              <div className="rounded-xl border border-dark-800 bg-dark-900/70 p-3">
                <div className="font-mono text-[10px] uppercase tracking-wider text-amber-300 font-bold mb-1">
                  Unlock Condition
                </div>
                <p className="text-xs text-gray-300 leading-relaxed">{selected.unlockGate}</p>
              </div>
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-dark-800 flex items-center justify-between gap-2">
            <a
              href={selected.docHref}
              className="w-full py-2.5 px-4 rounded-xl bg-dark-800 hover:bg-dark-700 border border-dark-700 text-xs font-semibold text-white inline-flex items-center justify-center gap-2 transition-colors"
            >
              <span>Inspect Reference Doc</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </aside>
      </div>
    </div>
  );
}
