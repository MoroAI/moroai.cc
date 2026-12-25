import React from 'react';
import { Layers, Check, Terminal } from 'lucide-react';

const stacks = [
  {
    name: 'TRL (Hugging Face)',
    strengths:
      'Standard Hugging Face SFT, DPO, GRPO, and reward trainers with native Transformers/PEFT integration and active ecosystem maintenance.',
    before:
      'MI Guard data curation, rare edge-case audit log (mi_guard_audit.jsonl), analytical VRAM estimate, and dataset SHA-256.',
    after:
      'Deterministic regex/JSON schema assertions, Wasserstein drift report, and SHA-256 provenance SBOM linking data → recipe → weights.',
  },
  {
    name: 'Unsloth',
    strengths:
      'Fast custom Triton kernels, low-VRAM QLoRA fine-tuning on single GPUs, and built-in GGUF/Ollama export workflows.',
    before:
      'MI Guard curation before tokenization so domain edge cases survive dedup, plus dataset SHA-256 fingerprint and pre-flight check.',
    after:
      'Post-run deterministic eval gates, drift comparison against base model, and verifiable SBOM manifest attached to exported weights.',
  },
  {
    name: 'Axolotl',
    strengths:
      'YAML-driven configs for multi-GPU, FSDP, DeepSpeed, LoRA/full fine-tuning, sequence packing, and rich trainer eval hooks.',
    before:
      'Curated JSONL output with preserved edge-case log and dataset hash pinned alongside your Axolotl YAML config.',
    after:
      'Config + dataset + checkpoint SHA-256 manifest (sbom.json) and deterministic rule assertions before promoting an adapter.',
  },
  {
    name: 'LLaMA-Factory',
    strengths:
      'Broad model family and post-training method coverage with an accessible CLI and Gradio WebUI for fast experimentation.',
    before:
      'Reproducible edge-case-safe dataset curation and pre-run SHA-256 pinning prior to launching WebUI or CLI jobs.',
    after:
      'External deterministic eval gate, distribution drift report, and immutable provenance manifest outside the training UI.',
  },
];

export default function ComparisonTable() {
  return (
    <section className="py-24 sm:py-32 bg-dark-950 relative" id="comparison">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <span className="text-xs sm:text-sm font-bold tracking-widest text-moro-400 uppercase bg-moro-500/10 border border-moro-500/20 px-3 py-1 rounded-full mb-4 inline-flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5" />
            <span>Stack Integration</span>
          </span>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight mb-6">
            Drop-In Reliability &amp; Audit Layer — Not a Replacement
          </h2>
          <p className="text-base sm:text-lg text-gray-300 leading-relaxed">
            TRL, Unsloth, Axolotl, and LLaMA-Factory are mature, widely used training engines. Keep
            the trainer you already run and wrap it with MoroAI for edge-case-safe data hygiene,
            deterministic eval gates, and cryptographic SBOM provenance.
          </p>
        </div>

        {/* Mobile Swipe Cue */}
        <div className="sm:hidden flex items-center justify-between text-[11px] text-gray-400 font-mono mb-3 px-1">
          <span className="text-moro-400">← Swipe horizontally to view full table →</span>
          <span className="bg-dark-900 border border-dark-800 px-2 py-0.5 rounded text-[10px] text-gray-300">
            4 Stacks
          </span>
        </div>

        {/* Integration Table */}
        <div className="overflow-x-auto rounded-2xl border border-dark-800 bg-dark-900/60 shadow-2xl backdrop-blur-xl mb-10">
          <table
            aria-label="How MoroAI integrates with TRL, Unsloth, Axolotl, and LLaMA-Factory"
            className="w-full text-left border-separate border-spacing-0 min-w-[740px]"
          >
            <thead>
              <tr className="bg-dark-900/95 text-xs sm:text-sm">
                <th
                  scope="col"
                  className="py-4 sm:py-5 px-4 sm:px-6 font-semibold text-gray-200 w-[18%] sticky left-0 z-20 bg-dark-950 sm:bg-dark-900/95 border-b border-r border-dark-800"
                >
                  Trainer / Stack
                </th>
                <th
                  scope="col"
                  className="py-4 sm:py-5 px-4 sm:px-6 font-semibold text-gray-300 border-b border-dark-800 w-[28%]"
                >
                  What It Does Best (Keep Using It)
                </th>
                <th
                  scope="col"
                  className="py-4 sm:py-5 px-4 sm:px-6 font-bold text-cyan-300 bg-cyan-500/5 border-b border-x border-dark-800 w-[27%]"
                >
                  Before Training (MoroAI Adds)
                </th>
                <th
                  scope="col"
                  className="py-4 sm:py-5 px-4 sm:px-6 font-bold text-emerald-300 bg-emerald-500/5 border-b border-dark-800 w-[27%]"
                >
                  After Training (MoroAI Adds)
                </th>
              </tr>
            </thead>
            <tbody className="text-xs sm:text-sm">
              {stacks.map((stack) => (
                <tr key={stack.name} className="hover:bg-dark-800/40 transition-colors align-top">
                  <th
                    scope="row"
                    className="py-4 sm:py-5 px-4 sm:px-6 font-bold text-white sticky left-0 z-10 bg-dark-950/95 sm:bg-dark-900/95 border-r border-b border-dark-800/80 whitespace-nowrap"
                  >
                    {stack.name}
                  </th>
                  <td className="py-4 sm:py-5 px-4 sm:px-6 text-gray-300 leading-relaxed border-b border-dark-800/80">
                    {stack.strengths}
                  </td>
                  <td className="py-4 sm:py-5 px-4 sm:px-6 text-gray-300 leading-relaxed bg-cyan-500/[0.03] border-x border-b border-dark-800/80">
                    <div className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                      <span>{stack.before}</span>
                    </div>
                  </td>
                  <td className="py-4 sm:py-5 px-4 sm:px-6 text-gray-300 leading-relaxed bg-emerald-500/[0.03] border-b border-dark-800/80">
                    <div className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{stack.after}</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Wrap Your Existing Script Snippet */}
        <div className="max-w-4xl mx-auto rounded-2xl border border-dark-800 bg-dark-900/70 overflow-hidden shadow-xl">
          <div className="flex items-center justify-between px-4 sm:px-6 py-3 bg-dark-950 border-b border-dark-800 text-xs font-mono text-gray-400">
            <span className="flex items-center gap-2">
              <Terminal className="w-4 h-4 text-moro-400" />
              <span>Wrap Your Existing Script (illustrative example)</span>
            </span>
            <span className="text-gray-500">bash</span>
          </div>
          <pre className="p-4 sm:p-6 bg-dark-950 font-mono text-xs sm:text-[13px] text-sky-300 overflow-x-auto leading-relaxed">
            <code>{`pip install moroai
moro data build --source ./compliance.jsonl --mi-guard --out ./compiled
moro recipe check --model Qwen/Qwen2.5-7B --stack unsloth
python train_unsloth.py --data ./compiled/curated.jsonl --out ./out/adapter  # or axolotl / trl
moro eval gate --adapter ./out/adapter --suite ./eval_rules.yaml && moro release sbom --weights ./out/adapter`}</code>
          </pre>
        </div>
      </div>
    </section>
  );
}
