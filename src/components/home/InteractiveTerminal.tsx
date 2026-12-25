// src/components/home/InteractiveTerminal.tsx
import { useEffect, useRef, useState } from 'react';
import { Terminal as TerminalIcon } from 'lucide-react';

const SCRIPT: [string, string[]][] = [
  [
    'moro data build --source ./compliance.jsonl --mi-guard',
    ['[example] wrote ./compiled/curated.jsonl, ./compiled/mi_guard_audit.jsonl, ./compiled/dataset.sha256'],
  ],
  [
    'moro recipe check --model Qwen/Qwen2.5-7B --stack unsloth',
    ['[example] analytical VRAM estimate generated → ./moro.yaml (pre-flight check, not a guarantee)'],
  ],
  [
    'python train_unsloth.py --data ./compiled/curated.jsonl',
    ['[your trainer] run TRL, Unsloth, Axolotl, or LLaMA-Factory as usual'],
  ],
  [
    'moro eval gate --adapter ./out/adapter --suite ./eval_rules.yaml',
    ['[example] deterministic rule checks + Wasserstein drift report → ./eval_report.json'],
  ],
  [
    'moro release sbom --data ./compiled --recipe ./moro.yaml --weights ./out/adapter',
    ['[example] SHA-256 manifest linking data → recipe → weights → ./sbom.json'],
  ],
];

const HELP: Record<string, string[]> = {
  'moro --version': ['moroai 0.1.0 (scope-frozen release — see /changelog/)'],
  'moro doctor': [
    '[example] checks local python, torch, CUDA/MPS availability, and disk headroom',
    '[example] no outbound telemetry sockets opened by default',
  ],
  'moro data build --source ./compliance.jsonl --mi-guard': [
    '[example] runs dedup + PPMI MI Guard, writes curated.jsonl, mi_guard_audit.jsonl, dataset.sha256',
  ],
  'moro recipe check': [
    '[example] estimates activation + optimizer + weight memory before launch (verify peak on your GPU)',
  ],
  'moro eval gate': [
    '[example] runs deterministic regex/JSON assertions and distribution drift check against baseline',
  ],
  'moro release sbom': [
    '[example] hashes dataset, recipe, eval report, and adapter weights into sbom.json',
  ],
  help: [
    'Available commands in this simulated preview (illustrative output only):',
    '  • moro --version',
    '  • moro doctor',
    '  • moro data build --source ./compliance.jsonl --mi-guard',
    '  • moro recipe check',
    '  • moro eval gate',
    '  • moro release sbom',
    '  • clear',
  ],
  clear: [],
};

export default function InteractiveTerminal() {
  const [lines, setLines] = useState<{ p: string; text: string; kind: 'cmd' | 'out' }[]>([]);
  const [typed, setTyped] = useState('');
  const [live, setLive] = useState(false);
  const [input, setInput] = useState('');
  const bodyRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Autoplay typewriter demo until user intervenes
  useEffect(() => {
    if (live) return;
    let ci = 0;
    let ch = 0;
    let cancelled = false;

    const tick = () => {
      if (cancelled || live) return;
      if (ci >= SCRIPT.length) {
        setLines((l) => [
          ...l,
          { p: '', text: '─'.repeat(45), kind: 'out' },
          { p: '', text: 'Illustrative workflow complete. Type "help" to inspect commands.', kind: 'out' },
        ]);
        setLive(true);
        return;
      }
      const [cmd, outs] = SCRIPT[ci];
      if (ch < cmd.length) {
        setTyped(cmd.slice(0, ++ch));
        setTimeout(tick, 28);
        return;
      }
      setLines((l) => [
        ...l,
        { p: '$', text: cmd, kind: 'cmd' },
        ...outs.map((t) => ({ p: '', text: t, kind: 'out' as const })),
      ]);
      setTyped('');
      ch = 0;
      ci += 1;
      setTimeout(tick, 380);
    };

    const timer = setTimeout(tick, 500);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [live]);

  useEffect(() => {
    bodyRef.current?.scrollTo({ top: 99999, behavior: 'smooth' });
  }, [lines, typed]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const cmd = input.trim();
    if (!cmd) return;
    setLive(true);
    setInput('');

    if (cmd === 'clear') {
      setLines([]);
      return;
    }

    const out = HELP[cmd] ?? [
      `simulated shell: unknown command "${cmd}". Type "help" for available preview commands.`,
    ];
    setLines((l) => [
      ...l,
      { p: '$', text: cmd, kind: 'cmd' },
      ...out.map((t) => ({ p: '', text: t, kind: 'out' as const })),
    ]);
  };

  const handleTerminalClick = () => {
    setLive(true);
    setTimeout(() => inputRef.current?.focus(), 50);
  };

  return (
    <div
      onClick={handleTerminalClick}
      className="rounded-2xl overflow-hidden border border-dark-700/80 bg-dark-900/95 shadow-2xl shadow-moro-500/10 backdrop-blur-xl text-left cursor-text group"
    >
      {/* Terminal Title Bar */}
      <div className="flex items-center justify-between px-4 py-3 bg-dark-950 border-b border-dark-800 gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-3 h-3 rounded-full bg-red-500/80 shrink-0" />
          <span className="w-3 h-3 rounded-full bg-yellow-500/80 shrink-0" />
          <span className="w-3 h-3 rounded-full bg-emerald-500/80 shrink-0" />
          <span className="ml-2 sm:ml-3 text-[11px] sm:text-xs font-mono text-gray-400 flex items-center gap-1.5 truncate">
            <TerminalIcon className="w-3.5 h-3.5 text-moro-400 shrink-0" />
            <span className="truncate">moro — illustrative CLI workflow (example output)</span>
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="text-[10px] font-mono text-gray-500 bg-dark-900 px-2 py-0.5 rounded border border-dark-800 hidden sm:inline">
            {live ? 'Simulated Shell' : 'Autoplay (click to type)'}
          </span>
          <span className={`w-2 h-2 rounded-full ${live ? 'bg-emerald-400' : 'bg-moro-400 animate-pulse'}`} />
        </div>
      </div>

      {/* Terminal Screen */}
      <div
        ref={bodyRef}
        aria-live="polite"
        className="bg-dark-950/95 p-4 sm:p-6 font-mono text-xs sm:text-[13px] leading-relaxed min-h-[16rem] max-h-80 sm:h-80 overflow-y-auto"
      >
        {lines.map((l, i) => (
          <p
            key={i}
            className={`my-1 break-words ${
              l.kind === 'cmd'
                ? 'text-white font-semibold'
                : l.text.startsWith('[example]')
                ? 'text-sky-300'
                : l.text.startsWith('[your trainer]')
                ? 'text-emerald-400'
                : l.text.startsWith('Illustrative')
                ? 'text-moro-300 font-semibold'
                : 'text-gray-400'
            }`}
          >
            {l.p && <span className="text-emerald-400 mr-2 font-bold">{l.p}</span>}
            {l.text}
          </p>
        ))}

        {live ? (
          <form onSubmit={submit} className="flex items-center mt-2">
            <span className="text-emerald-400 mr-2 font-bold select-none">$</span>
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder='type "help" or "moro release sbom"'
              aria-label="Simulated terminal command input"
              className="flex-1 bg-transparent outline-none text-white caret-moro-400 placeholder-gray-600 font-mono text-xs sm:text-[13px]"
            />
          </form>
        ) : (
          <p className="text-white mt-1 break-words">
            <span className="text-emerald-400 mr-2 font-bold select-none">$</span>
            {typed}
            <span className="animate-pulse text-moro-400 font-bold">▊</span>
          </p>
        )}
      </div>

      {/* Terminal Footer Bar */}
      <div className="px-4 py-2 bg-dark-950 border-t border-dark-800 text-[11px] text-gray-500 font-mono flex flex-wrap items-center justify-between gap-2">
        <span>Output labels are illustrative schema examples, not measured benchmark results.</span>
        <a href="/benchmarks/" className="text-moro-400 hover:text-moro-300 transition-colors">
          See benchmark harness →
        </a>
      </div>
    </div>
  );
}
