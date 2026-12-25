import React, { useState } from 'react';
import {
  Database,
  Cpu,
  Layers,
  ShieldCheck,
  ArrowRight,
  FileCode2,
  Terminal,
  Activity,
} from 'lucide-react';

const stages = [
  {
    id: 'data',
    number: '01',
    title: 'MI Guard Data Hygiene',
    subtitle: 'Core Wedge · Pre-Training',
    icon: Database,
    color: 'from-blue-500 to-cyan-500',
    borderColor: 'border-cyan-500/40',
    glowColor: 'shadow-cyan-500/15',
    summary:
      'Runs deduplication alongside PPMI and entropy checks so rare domain edge cases are audited and flagged instead of silently pruned. Emits reproducible files and a dataset SHA-256 hash.',
    inputs: 'Raw JSONL / CSV / text corpus + optional domain glossary',
    outputs: 'curated.jsonl · mi_guard_audit.jsonl · dataset.sha256',
    code: 'moro data build --source ./raw_data.jsonl --mi-guard-threshold 0.85',
    artifacts: ['curated.jsonl', 'mi_guard_audit.jsonl', 'dataset.sha256'],
    docHref: '/features/#data-compiler',
  },
  {
    id: 'preflight',
    number: '02',
    title: 'Pre-Flight VRAM Check',
    subtitle: 'Supporting · Before Launch',
    icon: Cpu,
    color: 'from-sky-500 to-indigo-500',
    borderColor: 'border-sky-500/40',
    glowColor: 'shadow-sky-500/15',
    summary:
      'Estimates weight, optimizer, adapter, and activation memory from model size, quantization, sequence length, and batch size. Flags likely OOM misconfigurations before you burn GPU time.',
    inputs: 'Target base model ID + local GPU specs',
    outputs: 'vram_estimate.json · moro.yaml',
    code: 'moro recipe check --model Qwen/Qwen2.5-7B --stack unsloth',
    artifacts: ['vram_estimate.json', 'moro.yaml'],
    docHref: '/features/#recipe-engine',
  },
  {
    id: 'trainer',
    number: '03',
    title: 'Your Fine-Tuning Stack',
    subtitle: 'Keep TRL / Unsloth / Axolotl',
    icon: Layers,
    color: 'from-purple-500 to-pink-500',
    borderColor: 'border-purple-500/40',
    glowColor: 'shadow-purple-500/15',
    summary:
      'Run the trainer you already trust: TRL, Unsloth, Axolotl, or LLaMA-Factory. MoroAI does not lock you into a custom loop (an optional self-healing QLoRA runner is available if you want it).',
    inputs: 'curated.jsonl + your existing trainer config',
    outputs: 'Trained LoRA adapter or merged checkpoint',
    code: 'python train_unsloth.py --data ./compiled/curated.jsonl --out ./out/adapter',
    artifacts: ['adapter_config.json', 'adapter_model.safetensors'],
    docHref: '/#comparison',
  },
  {
    id: 'audit',
    number: '04',
    title: 'Eval Gate + SHA-256 SBOM',
    subtitle: 'Core Wedge · Post-Training',
    icon: ShieldCheck,
    color: 'from-emerald-500 to-teal-500',
    borderColor: 'border-emerald-500/40',
    glowColor: 'shadow-emerald-500/15',
    summary:
      'Validates checkpoints with deterministic regex/JSON schema assertions and Wasserstein drift checks, then writes a SHA-256 provenance manifest binding dataset → recipe → weights.',
    inputs: 'Adapter checkpoint + eval rules + recipe + dataset hash',
    outputs: 'eval_report.json · drift_summary.json · sbom.json',
    code: 'moro release sbom --data ./compiled --recipe ./moro.yaml --weights ./out/adapter',
    artifacts: ['eval_report.json', 'drift_summary.json', 'sbom.json'],
    docHref: '/features/#governance',
  },
];

export default function ArchitectureDiagram() {
  const [activeStage, setActiveStage] = useState(stages[0]);

  return (
    <section
      className="py-24 sm:py-32 bg-dark-900/60 border-y border-dark-800/80 relative"
      id="architecture"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-xs sm:text-sm font-bold tracking-widest text-moro-400 uppercase bg-moro-500/10 border border-moro-500/20 px-3 py-1 rounded-full mb-4 inline-block">
            Stack-Wrapper Pipeline
          </span>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight mb-6">
            Four Steps Around Your Existing Trainer
          </h2>
          <p className="text-base sm:text-lg text-gray-300 leading-relaxed">
            Click any stage to inspect the exact inputs, output artifacts, and CLI interface that
            connect raw data to an auditable checkpoint.
          </p>
        </div>

        {/* 4-Stage Pipeline Steps */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-8 sm:mb-10">
          {stages.map((stage) => {
            const Icon = stage.icon;
            const isSelected = activeStage.id === stage.id;
            return (
              <button
                key={stage.id}
                type="button"
                onClick={() => setActiveStage(stage)}
                className={`p-4 rounded-xl text-left transition-all duration-200 border flex flex-col justify-between active:scale-[0.98] ${
                  isSelected
                    ? `bg-dark-800/90 ${stage.borderColor} shadow-lg ${stage.glowColor}`
                    : 'bg-dark-950/60 border-dark-800 hover:border-dark-700 hover:bg-dark-900/60'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-mono text-xs font-bold text-gray-500">
                      {stage.number}
                    </span>
                    <div
                      className={`w-7 h-7 rounded-lg bg-gradient-to-br ${stage.color} flex items-center justify-center text-white`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                  </div>
                  <h3 className="font-bold text-xs sm:text-sm text-white leading-tight mb-1">
                    {stage.title}
                  </h3>
                </div>
                <p className="text-[11px] text-gray-400 mt-1">{stage.subtitle}</p>
              </button>
            );
          })}
        </div>

        {/* Detailed Stage Inspector Panel */}
        <div className="rounded-2xl border border-dark-700/80 bg-dark-950/90 p-5 sm:p-8 backdrop-blur-xl shadow-2xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
            {/* Left overview */}
            <div className="lg:col-span-7">
              <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 mb-4">
                <span className="font-mono text-xs sm:text-sm font-bold text-moro-400 bg-moro-500/10 px-2.5 py-1 rounded border border-moro-500/20">
                  STAGE {activeStage.number}
                </span>
                <h3 className="text-xl sm:text-2xl font-extrabold text-white">
                  {activeStage.title}
                </h3>
              </div>
              <p className="text-gray-300 text-sm sm:text-base leading-relaxed mb-6">
                {activeStage.summary}
              </p>

              {/* Input / Output Contracts */}
              <div className="space-y-3 mb-6">
                <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2 text-xs sm:text-sm">
                  <span className="text-gray-500 font-mono font-semibold uppercase w-20 shrink-0">
                    Input:
                  </span>
                  <span className="text-gray-300 font-mono bg-dark-900 px-2.5 py-1 rounded border border-dark-800 break-words">
                    {activeStage.inputs}
                  </span>
                </div>
                <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2 text-xs sm:text-sm">
                  <span className="text-gray-500 font-mono font-semibold uppercase w-20 shrink-0">
                    Output:
                  </span>
                  <span className="text-sky-300 font-mono bg-dark-900 px-2.5 py-1 rounded border border-dark-800 break-words">
                    {activeStage.outputs}
                  </span>
                </div>
              </div>

              {/* Verifiable Artifact Contracts */}
              <div className="flex flex-wrap gap-2 pt-1">
                {activeStage.artifacts.map((art) => (
                  <div
                    key={art}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-dark-900 border border-dark-800 text-xs font-mono text-emerald-400"
                  >
                    <FileCode2 className="w-3.5 h-3.5 shrink-0" />
                    <span>{art}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Right command execution card */}
            <div className="lg:col-span-5 bg-dark-900/90 rounded-xl border border-dark-800 p-5">
              <div className="flex items-center justify-between pb-3 mb-3 border-b border-dark-800 text-xs text-gray-400 font-mono">
                <div className="flex items-center gap-2">
                  <Terminal className="w-4 h-4 text-moro-400" />
                  <span>Example Command</span>
                </div>
                <span className="text-[10px] text-gray-400 bg-dark-950 px-2 py-0.5 rounded border border-dark-800">
                  Local CLI
                </span>
              </div>

              <div className="font-mono text-xs text-gray-300 bg-dark-950 p-3.5 rounded-lg border border-dark-800/80 mb-4 overflow-x-auto">
                <span className="text-emerald-400 select-none mr-2">$</span>
                <span className="text-sky-300">{activeStage.code}</span>
              </div>

              <div className="text-xs text-gray-400 leading-relaxed space-y-2">
                <div className="flex items-center gap-2 text-gray-300 font-semibold">
                  <Activity className="w-3.5 h-3.5 text-moro-400" />
                  <span>Artifact Boundary</span>
                </div>
                <p>
                  Every stage reads and writes plain local files (JSONL, YAML, JSON, SHA-256).
                  You can adopt just MI Guard or just eval + SBOM without migrating the rest of
                  your workflow.
                </p>
              </div>

              <a
                href={activeStage.docHref}
                className="mt-5 w-full py-2.5 px-4 rounded-lg bg-dark-800 hover:bg-dark-700 border border-dark-700 text-xs font-semibold text-white flex items-center justify-center gap-2 transition-colors"
              >
                <span>Inspect Stage Spec</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
