#!/usr/bin/env python3
"""
benchmark_mi_guard.py — Reproducible comparison of naive cosine deduplication
vs. cosine deduplication + MI Guard (bigram PPMI proxy) on heavy-tailed compliance data.

What this script ACTUALLY measures:
    - CPU TF-IDF cosine deduplication vs. cosine + bigram PPMI rescue override
    - Wall-clock runtime in milliseconds (time.perf_counter())
    - Tail/rare row retention and explicit failure-case audit (in --smoke mode)
    - Optional lightweight CUDA device sanity probe (--cuda-probe)
    - Unsigned SHA-256 provenance manifest (sbom.json)

What this script does NOT measure yet:
    - Full LLM fine-tuning wall-clock time, training peak VRAM, or downstream Macro-F1 / Tail-F1.
      Wire your own TRL/Unsloth/Axolotl run on the emitted curated JSONL files to measure those.

Usage (zero-dependency offline smoke test):
    python3 benchmark_mi_guard.py --smoke

Usage (public LexGLUE / LEDGAR dataset):
    pip install datasets
    python3 benchmark_mi_guard.py --dataset lex_glue:ledgar --max-rows 5000 --seed 42 --out-dir ./bench_out

Optional CUDA device sanity probe (when PyTorch + CUDA are installed):
    python3 benchmark_mi_guard.py --dataset lex_glue:ledgar --max-rows 5000 --cuda-probe
"""

from __future__ import annotations

import argparse
import collections
import datetime
import hashlib
import json
import math
import pathlib
import platform
import random
import re
import sys
import time
from typing import Dict, List, Optional, Sequence, Tuple

TOKEN_RE = re.compile(r"[a-zA-Z0-9_]+")

# Embedded smoke fixture designed to cross dedup_threshold (0.75) and explicitly
# demonstrate BOTH upside (rare clause rescue) AND failure modes:
# - Common boilerplate clauses (should dedup)
# - Rare legitimate regulatory clauses sharing boilerplate (MI Guard rescues)
# - Failure Case A (false positive): noisy spam stuffing rare domain tokens into boilerplate
# - Failure Case B (false negative): boilerplate differing only by numeric threshold
SMOKE_ROWS: List[Dict[str, object]] = [
    # Common boilerplate cluster (expected dedup)
    {"id": "b1", "label": "governing_law", "is_rare": False, "is_noise": False,
     "text": "This agreement shall be governed by and construed in accordance with the laws of the State of Delaware without regard to conflict of law principles and subject to exclusive venue in Wilmington courts."},
    {"id": "b2", "label": "governing_law", "is_rare": False, "is_noise": False,
     "text": "This agreement shall be governed by and construed in accordance with the laws of the State of Delaware without regard to any conflict of law principles and subject to exclusive venue in Wilmington courts."},
    {"id": "b3", "label": "governing_law", "is_rare": False, "is_noise": False,
     "text": "This agreement is governed by and construed in accordance with the laws of the State of Delaware without regard to conflict of law principles and subject to exclusive venue in Wilmington courts."},
    {"id": "b4", "label": "severability", "is_rare": False, "is_noise": False,
     "text": "If any provision of this agreement is held invalid or unenforceable by a court of competent jurisdiction, the remaining provisions shall remain in full force and effect to the fullest extent permitted by law."},
    {"id": "b5", "label": "severability", "is_rare": False, "is_noise": False,
     "text": "If any provision of this agreement is held invalid or unenforceable by a court of competent jurisdiction, the remaining provisions remain in full force and effect to the fullest extent permitted by law."},
    {"id": "b6", "label": "notices", "is_rare": False, "is_noise": False,
     "text": "All notices required or permitted under this agreement shall be in writing and delivered by courier or registered mail to the addresses listed above and deemed received upon signed delivery."},
    {"id": "b7", "label": "notices", "is_rare": False, "is_noise": False,
     "text": "All notices required or permitted under this agreement shall be in writing and delivered via courier or registered mail to the addresses listed above and deemed received upon signed delivery."},
    {"id": "b8", "label": "waiver", "is_rare": False, "is_noise": False,
     "text": "No failure or delay by either party in exercising any right or remedy under this agreement shall constitute a waiver of that right or remedy."},
    {"id": "b9", "label": "waiver", "is_rare": False, "is_noise": False,
     "text": "No failure or delay by either party in exercising any right or remedy under this agreement shall operate as a waiver of that right or remedy."},
    {"id": "b10", "label": "entire_agreement", "is_rare": False, "is_noise": False,
     "text": "This agreement constitutes the entire agreement between the parties and supersedes all prior understandings and communications relating to the subject matter."},
    # Rare legitimate clauses lexically similar to boilerplate (designed to exceed cosine 0.75)
    {"id": "r1", "label": "rare_pharmacovigilance", "is_rare": True, "is_noise": False,
     "text": "This agreement shall be governed by and construed in accordance with the laws of the State of Delaware without regard to conflict of law principles and subject to exclusive venue in Wilmington courts except EudraVigilance pharmacovigilance dossier."},
    {"id": "r2", "label": "rare_sanctions_carveout", "is_rare": True, "is_noise": False,
     "text": "If any provision of this agreement is held invalid or unenforceable by a court of competent jurisdiction, the remaining provisions shall remain in full force and effect to the fullest extent permitted by law except OFAC SDN escrow."},
    {"id": "r3", "label": "rare_sovereign_subpoena", "is_rare": True, "is_noise": False,
     "text": "All notices required or permitted under this agreement shall be in writing and delivered by courier or registered mail to the addresses listed above and deemed received upon signed delivery except CNIL MLAT subpoena."},
    # Deliberate Failure Case A: noise/spam stuffed with rare unique jargon bigrams inside boilerplate
    {"id": "fp1", "label": "jargon_spam", "is_rare": False, "is_noise": True,
     "text": "This agreement shall be governed by and construed in accordance with the laws of the State of Delaware without regard to conflict of law principles and subject to exclusive venue in Wilmington courts zyxwvuts clicknow pharmacovigilance_spam_404."},
    # Deliberate Failure Case B: numeric-only threshold difference inside boilerplate
    {"id": "fn1", "label": "rare_retention_90d", "is_rare": True, "is_noise": False,
     "text": "All notices required or permitted under this agreement shall be in writing and delivered by courier within 90 calendar days prior to audit termination."},
    {"id": "fn2", "label": "rare_retention_7d", "is_rare": True, "is_noise": False,
     "text": "All notices required or permitted under this agreement shall be in writing and delivered by courier within 7 calendar days prior to audit termination."},
]


def tokenize(text: str) -> List[str]:
    return [tok.lower() for tok in TOKEN_RE.findall(text)]


def sha256_bytes(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def sha256_json(obj: object) -> str:
    canonical = json.dumps(obj, sort_keys=True, ensure_ascii=False, separators=(",", ":")).encode("utf-8")
    return sha256_bytes(canonical)


def build_tfidf_vectors(texts: Sequence[str]) -> List[Dict[str, float]]:
    n_docs = len(texts)
    doc_freq: collections.Counter[str] = collections.Counter()
    tokenized: List[List[str]] = []
    for text in texts:
        toks = tokenize(text)
        tokenized.append(toks)
        for tok in set(toks):
            doc_freq[tok] += 1

    idf = {tok: math.log((n_docs + 1.0) / (df + 1.0)) + 1.0 for tok, df in doc_freq.items()}
    vectors: List[Dict[str, float]] = []
    for toks in tokenized:
        tf = collections.Counter(toks)
        vec = {tok: (count / max(len(toks), 1)) * idf[tok] for tok, count in tf.items()}
        norm = math.sqrt(sum(v * v for v in vec.values())) or 1.0
        vectors.append({tok: v / norm for tok, v in vec.items()})
    return vectors


def cosine_sim(a: Dict[str, float], b: Dict[str, float]) -> float:
    if len(a) > len(b):
        a, b = b, a
    return sum(val * b.get(key, 0.0) for key, val in a.items())


def compute_bigram_ppmi_scores(texts: Sequence[str], smoothing: float = 0.5) -> List[float]:
    """
    Lightweight proxy for MI Guard scoring:
    computes mean top-3 Positive Pointwise Mutual Information (PPMI) across
    adjacent token bigrams, using consistent marginal counts over bigram slots
    (left_counts / right_counts over total_bi) and additive smoothing so rare
    singletons don't explode unboundedly.
    """
    left_counts: collections.Counter[str] = collections.Counter()
    right_counts: collections.Counter[str] = collections.Counter()
    bigram_counts: collections.Counter[Tuple[str, str]] = collections.Counter()
    doc_bigrams: List[List[Tuple[str, str]]] = []
    total_bi = 0

    for text in texts:
        toks = tokenize(text)
        bigrams = list(zip(toks, toks[1:]))
        for left, right in bigrams:
            left_counts[left] += 1
            right_counts[right] += 1
            bigram_counts[(left, right)] += 1
        total_bi += len(bigrams)
        doc_bigrams.append(bigrams)

    if total_bi == 0:
        return [0.0 for _ in texts]

    vocab_size = max(len(left_counts | right_counts), 1)
    denom_bi = total_bi + smoothing * vocab_size
    denom_marg = total_bi + smoothing * vocab_size

    ppmi_cache: Dict[Tuple[str, str], float] = {}
    for (left, right), count in bigram_counts.items():
        p_xy = (count + smoothing) / denom_bi
        p_x = (left_counts[left] + smoothing) / denom_marg
        p_y = (right_counts[right] + smoothing) / denom_marg
        ratio = p_xy / max(p_x * p_y, 1e-12)
        ppmi_cache[(left, right)] = max(0.0, math.log2(ratio))

    scores: List[float] = []
    for bigrams in doc_bigrams:
        if not bigrams:
            scores.append(0.0)
            continue
        unique_scores = sorted((ppmi_cache[bg] for bg in set(bigrams)), reverse=True)
        top_k = unique_scores[:3]
        scores.append(round(sum(top_k) / len(top_k), 4))
    return scores


def run_cosine_dedup(
    vectors: Sequence[Dict[str, float]],
    dedup_threshold: float,
    ppmi_scores: Optional[Sequence[float]] = None,
    mi_guard_threshold: Optional[float] = None,
) -> Tuple[List[int], List[int], List[int]]:
    """
    Greedy cosine deduplication.
    When ppmi_scores and mi_guard_threshold are provided, near-duplicate candidates
    whose PPMI score >= mi_guard_threshold are rescued instead of pruned.

    Returns: (kept_indices, pruned_indices, rescued_indices)
    """
    kept: List[int] = []
    pruned: List[int] = []
    rescued: List[int] = []

    use_guard = ppmi_scores is not None and mi_guard_threshold is not None
    for idx, vec in enumerate(vectors):
        is_dup = False
        for kept_idx in kept:
            if cosine_sim(vec, vectors[kept_idx]) >= dedup_threshold:
                is_dup = True
                break
        if not is_dup:
            kept.append(idx)
        elif use_guard and ppmi_scores[idx] >= mi_guard_threshold:
            kept.append(idx)
            rescued.append(idx)
        else:
            pruned.append(idx)
    return kept, pruned, rescued


def load_lexglue_ledgar(max_rows: int, split: str, seed: int) -> List[Dict[str, object]]:
    try:
        from datasets import load_dataset  # type: ignore
    except ImportError as exc:
        raise SystemExit(
            "Error: --dataset lex_glue:ledgar requires the 'datasets' package.\n"
            "Install with: pip install datasets\n"
            "Or run offline with: python3 benchmark_mi_guard.py --smoke"
        ) from exc

    ds = load_dataset("coastalcph/lex_glue", "ledgar", split=split)
    indices = list(range(len(ds)))
    rng = random.Random(seed)
    rng.shuffle(indices)
    subset_indices = indices[: min(max_rows, len(indices))]
    subset = ds.select(subset_indices)

    label_counts: collections.Counter[int] = collections.Counter(subset["label"])
    # Strict bottom quartile of distinct labels by count (avoids tie inflation)
    labels_by_freq = sorted(label_counts.keys(), key=lambda k: (label_counts[k], k))
    n_rare_labels = max(1, len(labels_by_freq) // 4)
    rare_labels = set(labels_by_freq[:n_rare_labels])

    rows: List[Dict[str, object]] = []
    for orig_idx, item in zip(subset_indices, subset):
        lbl = int(item["label"])
        rows.append(
            {
                "id": f"ledgar_{orig_idx}",
                "label": str(lbl),
                "is_rare": lbl in rare_labels,
                "is_noise": None,  # LEDGAR does not ship ground-truth noise annotations
                "text": str(item["text"]),
            }
        )
    return rows


def probe_hardware(run_cuda_probe: bool) -> Dict[str, object]:
    info: Dict[str, object] = {
        "python": platform.python_version(),
        "platform": platform.platform(),
        "cuda_available": False,
        "gpu_name": None,
        "torch_version": None,
        "cuda_probe_alloc_mb": None,
        "note": (
            "Dedup + PPMI scoring runs on CPU. Pass --cuda-probe with PyTorch+CUDA "
            "only to verify GPU availability; this is NOT a training VRAM benchmark."
        ),
    }
    try:
        import torch  # type: ignore

        info["torch_version"] = torch.__version__
        info["cuda_available"] = bool(torch.cuda.is_available())
        if torch.cuda.is_available():
            info["gpu_name"] = torch.cuda.get_device_name(0)
            if run_cuda_probe:
                torch.cuda.reset_peak_memory_stats(0)
                _ = torch.zeros((256, 256), device="cuda")
                torch.cuda.synchronize(0)
                info["cuda_probe_alloc_mb"] = round(torch.cuda.max_memory_allocated(0) / (1024 * 1024), 3)
                info["note"] = "Sanity allocation probe only (~0.25 MB). Use your TRL/Unsloth/Axolotl run for real training peak VRAM."
    except ImportError:
        pass
    return info


def main() -> int:
    parser = argparse.ArgumentParser(description="Benchmark naive cosine dedup vs. MI Guard (bigram PPMI proxy).")
    parser.add_argument("--smoke", action="store_true", help="Run offline on embedded compliance fixture (stdlib only).")
    parser.add_argument("--dataset", default="lex_glue:ledgar", help="Dataset identifier (default: lex_glue:ledgar).")
    parser.add_argument("--split", default="train", help="Dataset split (default: train).")
    parser.add_argument("--max-rows", type=int, default=2000, help="Max rows to sample for non-smoke runs.")
    parser.add_argument("--seed", type=int, default=42, help="RNG seed for reproducible dataset sampling.")
    parser.add_argument("--dedup-threshold", type=float, default=0.75, help="Cosine similarity threshold for dedup.")
    parser.add_argument("--mi-guard-threshold", type=float, default=None, help="Explicit PPMI rescue threshold (default: corpus percentile).")
    parser.add_argument("--cuda-probe", action="store_true", help="Run lightweight CUDA device sanity probe (not a training benchmark).")
    parser.add_argument("--out-dir", default="./benchmark_out", help="Directory to write summary.json and sbom.json.")
    args = parser.parse_args()

    if args.smoke:
        dataset_name = "embedded_smoke_fixture_v1"
        rows = SMOKE_ROWS
    elif args.dataset == "lex_glue:ledgar":
        dataset_name = f"coastalcph/lex_glue:ledgar:{args.split}[sample={args.max_rows},seed={args.seed}]"
        rows = load_lexglue_ledgar(args.max_rows, args.split, args.seed)
    else:
        raise SystemExit(f"Unsupported dataset: {args.dataset}. Use --smoke or --dataset lex_glue:ledgar.")

    texts = [str(r["text"]) for r in rows]

    t0 = time.perf_counter()
    vectors = build_tfidf_vectors(texts)
    t_vec = (time.perf_counter() - t0) * 1000.0

    # Baseline: naive cosine deduplication
    t1 = time.perf_counter()
    base_kept, base_pruned, _ = run_cosine_dedup(vectors, args.dedup_threshold)
    base_ms = t_vec + (time.perf_counter() - t1) * 1000.0

    # MI Guard: bigram PPMI scoring + cosine dedup with rescue override
    t2 = time.perf_counter()
    ppmi_scores = compute_bigram_ppmi_scores(texts)
    sorted_ppmi = sorted(ppmi_scores)
    default_pct = 0.75
    threshold = (
        args.mi_guard_threshold
        if args.mi_guard_threshold is not None
        else (sorted_ppmi[int(default_pct * (len(sorted_ppmi) - 1))] if sorted_ppmi else 0.0)
    )
    mg_kept, mg_pruned, mg_rescued = run_cosine_dedup(
        vectors, args.dedup_threshold, ppmi_scores=ppmi_scores, mi_guard_threshold=threshold
    )
    mg_ms = t_vec + (time.perf_counter() - t2) * 1000.0

    rare_indices = [i for i, r in enumerate(rows) if r["is_rare"] is True]
    has_noise_labels = any(r["is_noise"] is not None for r in rows)
    noise_indices = [i for i, r in enumerate(rows) if r["is_noise"] is True]
    mg_kept_set = set(mg_kept)
    mg_rescued_set = set(mg_rescued)
    base_kept_set = set(base_kept)

    false_positives_kept = (
        [
            {"id": rows[i]["id"], "label": rows[i]["label"], "ppmi": ppmi_scores[i], "text": str(rows[i]["text"])[:160]}
            for i in noise_indices
            if i in mg_rescued_set
        ]
        if has_noise_labels
        else None
    )
    false_negatives_dropped = [
        {"id": rows[i]["id"], "label": rows[i]["label"], "ppmi": ppmi_scores[i], "text": str(rows[i]["text"])[:160]}
        for i in rare_indices
        if i not in mg_kept_set
    ]

    if args.smoke:
        assert false_positives_kept and len(false_positives_kept) >= 1, (
            "Smoke invariant failed: expected at least 1 jargon-spam false positive to be rescued by MI Guard."
        )
        assert len(false_negatives_dropped) >= 1, (
            "Smoke invariant failed: expected at least 1 numeric-only rare row to be dropped."
        )

    rare_kept_base = sum(1 for i in rare_indices if i in base_kept_set)
    rare_kept_mg = sum(1 for i in rare_indices if i in mg_kept_set)
    hardware = probe_hardware(args.cuda_probe)

    summary = {
        "schema_version": "1.1",
        "mode": "smoke" if args.smoke else "dataset",
        "dataset": dataset_name,
        "seed": args.seed,
        "total_rows": len(rows),
        "rare_rows": len(rare_indices),
        "noise_labels_available": has_noise_labels,
        "noise_rows": len(noise_indices) if has_noise_labels else None,
        "config": {
            "dedup_threshold": args.dedup_threshold,
            "mi_guard_threshold_ppmi": round(threshold, 4),
            "threshold_source": "cli" if args.mi_guard_threshold is not None else f"p{int(default_pct * 100)}_corpus",
            "ppmi_smoothing": 0.5,
            "ppmi_proxy": "mean_top3_adjacent_bigram_ppmi",
        },
        "hardware": hardware,
        "baseline_cosine_dedup": {
            "kept_rows": len(base_kept),
            "pruned_rows": len(base_pruned),
            "rare_rows_retained": rare_kept_base,
            "rare_recall": round(rare_kept_base / max(len(rare_indices), 1), 4),
            "wall_clock_ms": round(base_ms, 3),
        },
        "mi_guard_cosine_dedup": {
            "kept_rows": len(mg_kept),
            "pruned_rows": len(mg_pruned),
            "rescued_rows": len(mg_rescued),
            "rare_rows_retained": rare_kept_mg,
            "rare_recall": round(rare_kept_mg / max(len(rare_indices), 1), 4),
            "wall_clock_ms": round(mg_ms, 3),
            "latency_overhead_ms": round(mg_ms - base_ms, 3),
        },
        "failure_case_audit": {
            "false_positives_kept": false_positives_kept,
            "false_negatives_dropped": false_negatives_dropped,
            "caveat": (
                "Lexical bigram PPMI rescues jargon-heavy spam (false_positives_kept when noise labels exist) "
                "and misses near-duplicate templates differing only by numeric thresholds/dates (false_negatives_dropped)."
            ),
        },
    }

    out_dir = pathlib.Path(args.out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)
    summary_path = out_dir / "summary.json"
    summary_bytes = (json.dumps(summary, indent=2, ensure_ascii=False) + "\n").encode("utf-8")
    summary_path.write_bytes(summary_bytes)

    script_bytes = pathlib.Path(__file__).read_bytes()
    sbom = {
        "schema_version": "1.1",
        "kind": "moroai-benchmark-sbom",
        "signing": "unsigned-sha256",
        "signature": None,
        "generated_at_utc": datetime.datetime.now(datetime.timezone.utc).isoformat(),
        "runtime": {
            "python": hardware["python"],
            "platform": hardware["platform"],
            "torch_version": hardware["torch_version"],
            "gpu_name": hardware["gpu_name"],
        },
        "hashes": {
            "script_sha256": sha256_bytes(script_bytes),
            "raw_texts_sha256": sha256_json(texts),
            "config_sha256": sha256_json(summary["config"]),
            "baseline_kept_ids_sha256": sha256_json([rows[i]["id"] for i in base_kept]),
            "mi_guard_kept_ids_sha256": sha256_json([rows[i]["id"] for i in mg_kept]),
            "summary_sha256": sha256_bytes(summary_bytes),
        },
        "artifacts": {
            "summary": str(summary_path),
        },
    }
    sbom_path = out_dir / "sbom.json"
    sbom_bytes = (json.dumps(sbom, indent=2, ensure_ascii=False) + "\n").encode("utf-8")
    sbom_path.write_bytes(sbom_bytes)

    print("=== MI Guard Benchmark Summary (CPU dedup/PPMI proxy) ===")
    print(f"Dataset              : {dataset_name} ({len(rows)} rows, {len(rare_indices)} rare)")
    print(f"Hardware             : {hardware['gpu_name'] or 'CPU only'} (Python {hardware['python']})")
    print(f"Baseline cosine dedup: kept {len(base_kept)}/{len(rows)}, pruned {len(base_pruned)}, rare retained {rare_kept_base}/{len(rare_indices)} ({summary['baseline_cosine_dedup']['wall_clock_ms']:.2f} ms)")
    print(f"MI Guard (PPMI>={threshold:.2f}) : kept {len(mg_kept)}/{len(rows)}, pruned {len(mg_pruned)}, rescued {len(mg_rescued)}, rare retained {rare_kept_mg}/{len(rare_indices)} ({summary['mi_guard_cosine_dedup']['wall_clock_ms']:.2f} ms)")
    print(f"Latency overhead     : +{summary['mi_guard_cosine_dedup']['latency_overhead_ms']:.2f} ms")
    if false_positives_kept is None:
        print("False positives kept : N/A (dataset has no ground-truth noise labels)")
    else:
        print(f"False positives kept : {len(false_positives_kept)} (jargon-stuffed noise rescued)")
        for fp in false_positives_kept:
            print(f"  - [{fp['id']}] ppmi={fp['ppmi']} :: {fp['text']}...")
    print(f"False negatives drop : {len(false_negatives_dropped)} (rare rows still dropped)")
    for fn in false_negatives_dropped[:10]:
        print(f"  - [{fn['id']}] ppmi={fn['ppmi']} :: {fn['text']}...")
    print(f"Summary written      : {summary_path}")
    print(f"SBOM (unsigned SHA256): {sbom_path}")
    print(f"SBOM summary SHA-256 : {sbom['hashes']['summary_sha256']}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
