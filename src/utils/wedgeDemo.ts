// src/utils/wedgeDemo.ts
// Pure, zero-dependency, synchronous client-side helpers for the homepage
// Wedge 01 (MI Guard) and Wedge 02 (SHA-256 SBOM) interactive playgrounds.
// Algorithmic parity with public/downloads/benchmark_mi_guard.py.

// ---------------------------------------------------------------------------
// 1. Synchronous FIPS 180-4 SHA-256 (works in SSR, HTTP, HTTPS, and Playwright)
// ---------------------------------------------------------------------------
const K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
]);

function rotr(x: number, n: number): number {
  return (x >>> n) | (x << (32 - n));
}

function utf8Bytes(str: string): Uint8Array {
  if (typeof TextEncoder !== 'undefined') {
    return new TextEncoder().encode(str);
  }
  const out: number[] = [];
  for (let i = 0; i < str.length; i++) {
    let c = str.charCodeAt(i);
    if (c < 0x80) out.push(c);
    else if (c < 0x800) out.push(0xc0 | (c >> 6), 0x80 | (c & 0x3f));
    else out.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 0x3f), 0x80 | (c & 0x3f));
  }
  return new Uint8Array(out);
}

export function sha256Hex(input: string): string {
  const bytes = utf8Bytes(input);
  const bitLen = bytes.length * 8;
  const paddedLen = Math.ceil((bytes.length + 9) / 64) * 64;
  const buf = new Uint8Array(paddedLen);
  buf.set(bytes);
  buf[bytes.length] = 0x80;
  const view = new DataView(buf.buffer);
  const hi = Math.floor(bitLen / 0x100000000);
  const lo = bitLen >>> 0;
  view.setUint32(paddedLen - 8, hi, false);
  view.setUint32(paddedLen - 4, lo, false);

  let h0 = 0x6a09e667;
  let h1 = 0xbb67ae85;
  let h2 = 0x3c6ef372;
  let h3 = 0xa54ff53a;
  let h4 = 0x510e527f;
  let h5 = 0x9b05688c;
  let h6 = 0x1f83d9ab;
  let h7 = 0x5be0cd19;
  const w = new Uint32Array(64);

  for (let offset = 0; offset < paddedLen; offset += 64) {
    for (let i = 0; i < 16; i++) {
      w[i] = view.getUint32(offset + i * 4, false);
    }
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
      const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
    }

    let a = h0;
    let b = h1;
    let c = h2;
    let d = h3;
    let e = h4;
    let f = h5;
    let g = h6;
    let h = h7;

    for (let i = 0; i < 64; i++) {
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + S1 + ch + K[i] + w[i]) >>> 0;
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) >>> 0;

      h = g;
      g = f;
      f = e;
      e = (d + temp1) >>> 0;
      d = c;
      c = b;
      b = a;
      a = (temp1 + temp2) >>> 0;
    }

    h0 = (h0 + a) >>> 0;
    h1 = (h1 + b) >>> 0;
    h2 = (h2 + c) >>> 0;
    h3 = (h3 + d) >>> 0;
    h4 = (h4 + e) >>> 0;
    h5 = (h5 + f) >>> 0;
    h6 = (h6 + g) >>> 0;
    h7 = (h7 + h) >>> 0;
  }

  return [h0, h1, h2, h3, h4, h5, h6, h7]
    .map((n) => n.toString(16).padStart(8, '0'))
    .join('');
}

// ---------------------------------------------------------------------------
// 2. Real Client-Side TF-IDF Cosine + Smoothed Bigram PPMI Engine
// ---------------------------------------------------------------------------
export interface DemoRow {
  id: string;
  tag: string;
  isRare: boolean;
  isNoise: boolean;
  highlightTokens: string[];
  text: string;
}

export const HOMEPAGE_FIXTURE: DemoRow[] = [
  {
    id: 'b1',
    tag: 'Boilerplate',
    isRare: false,
    isNoise: false,
    highlightTokens: [],
    text: 'This agreement shall be governed by and construed in accordance with the laws of the State of Delaware without regard to conflict of law principles and exclusive venue in Wilmington courts.',
  },
  {
    id: 'b2',
    tag: 'Duplicate',
    isRare: false,
    isNoise: false,
    highlightTokens: [],
    text: 'This agreement shall be governed by and construed in accordance with the laws of the State of Delaware without regard to any conflict of law principles and exclusive venue in Wilmington courts.',
  },
  {
    id: 'r1',
    tag: 'Rare Regulatory',
    isRare: true,
    isNoise: false,
    highlightTokens: ['EudraVigilance', 'pharmacovigilance'],
    text: 'This agreement shall be governed by and construed in accordance with the laws of the State of Delaware without regard to conflict of law principles and exclusive venue in Wilmington courts except EudraVigilance pharmacovigilance dossier.',
  },
  {
    id: 'r2',
    tag: 'Rare Sanctions',
    isRare: true,
    isNoise: false,
    highlightTokens: ['OFAC', 'SDN'],
    text: 'This agreement shall be governed by and construed in accordance with the laws of the State of Delaware without regard to conflict of law principles and exclusive venue in Wilmington courts except OFAC SDN escrow.',
  },
  {
    id: 'fp1',
    tag: 'Jargon Spam (Failure A)',
    isRare: false,
    isNoise: true,
    highlightTokens: ['zyxwvuts', 'clicknow', 'spam_404'],
    text: 'This agreement shall be governed by and construed in accordance with the laws of the State of Delaware without regard to conflict of law principles and exclusive venue in Wilmington courts zyxwvuts clicknow spam_404.',
  },
  {
    id: 'fn1',
    tag: 'Numeric Anchor',
    isRare: true,
    isNoise: false,
    highlightTokens: ['90'],
    text: 'All notices required under this agreement shall be delivered in writing by courier within 90 calendar days prior to audit termination.',
  },
  {
    id: 'fn2',
    tag: 'Numeric Diff (Failure B)',
    isRare: true,
    isNoise: false,
    highlightTokens: ['7'],
    text: 'All notices required under this agreement shall be delivered in writing by courier within 7 calendar days prior to audit termination.',
  },
];

const TOKEN_RE = /[a-zA-Z0-9_]+/g;

function tokenize(text: string): string[] {
  return (text.match(TOKEN_RE) ?? []).map((t) => t.toLowerCase());
}

function buildTfidfVectors(texts: string[]): Map<string, number>[] {
  const n = texts.length;
  const df = new Map<string, number>();
  const tokenized = texts.map((t) => tokenize(t));

  for (const toks of tokenized) {
    for (const uniqueTok of new Set(toks)) {
      df.set(uniqueTok, (df.get(uniqueTok) ?? 0) + 1);
    }
  }

  const idf = new Map<string, number>();
  df.forEach((count, tok) => {
    idf.set(tok, Math.log((n + 1) / (count + 1)) + 1);
  });

  return tokenized.map((toks) => {
    const tf = new Map<string, number>();
    for (const tok of toks) tf.set(tok, (tf.get(tok) ?? 0) + 1);
    const vec = new Map<string, number>();
    let sumSq = 0;
    tf.forEach((count, tok) => {
      const w = (count / Math.max(toks.length, 1)) * (idf.get(tok) ?? 1);
      vec.set(tok, w);
      sumSq += w * w;
    });
    const norm = Math.sqrt(sumSq) || 1;
    vec.forEach((val, key) => vec.set(key, val / norm));
    return vec;
  });
}

function cosineSim(a: Map<string, number>, b: Map<string, number>): number {
  const [small, big] = a.size <= b.size ? [a, b] : [b, a];
  let sum = 0;
  small.forEach((val, key) => {
    const bv = big.get(key);
    if (bv !== undefined) sum += val * bv;
  });
  return sum;
}

function computeBigramPpmi(texts: string[], smoothing = 0.5): number[] {
  const left = new Map<string, number>();
  const right = new Map<string, number>();
  const bi = new Map<string, number>();
  const vocab = new Set<string>();
  const docBigrams: string[][] = [];
  let totalBi = 0;

  for (const text of texts) {
    const toks = tokenize(text);
    const pairs: string[] = [];
    for (let i = 0; i < toks.length - 1; i++) {
      const l = toks[i];
      const r = toks[i + 1];
      const key = `${l}\u0000${r}`;
      left.set(l, (left.get(l) ?? 0) + 1);
      right.set(r, (right.get(r) ?? 0) + 1);
      bi.set(key, (bi.get(key) ?? 0) + 1);
      vocab.add(l);
      vocab.add(r);
      pairs.push(key);
      totalBi++;
    }
    docBigrams.push(pairs);
  }

  if (totalBi === 0) return texts.map(() => 0);
  const denom = totalBi + smoothing * Math.max(vocab.size, 1);

  const ppmiMap = new Map<string, number>();
  bi.forEach((count, key) => {
    const [l, r] = key.split('\u0000');
    const pxy = (count + smoothing) / denom;
    const px = ((left.get(l) ?? 0) + smoothing) / denom;
    const py = ((right.get(r) ?? 0) + smoothing) / denom;
    const ratio = pxy / Math.max(px * py, 1e-12);
    ppmiMap.set(key, Math.max(0, Math.log2(ratio)));
  });

  return docBigrams.map((pairs) => {
    if (pairs.length === 0) return 0;
    const uniqueScores = Array.from(new Set(pairs))
      .map((k) => ppmiMap.get(k) ?? 0)
      .sort((a, b) => b - a);
    const topK = uniqueScores.slice(0, 3);
    return Number((topK.reduce((acc, v) => acc + v, 0) / topK.length).toFixed(2));
  });
}

export type DemoStatus = 'KEPT' | 'PRUNED' | 'RESCUED' | 'FALSE_POSITIVE' | 'FALSE_NEGATIVE';

export interface EvaluatedRow extends DemoRow {
  maxSim: number;
  ppmi: number;
  isDup: boolean;
  status: DemoStatus;
}

export interface DemoEvaluation {
  rows: EvaluatedRow[];
  ppmiThreshold: number;
  boilerplatePruned: number;
  rareSaved: number;
  rareTotal: number;
  falsePositives: number;
  falseNegatives: number;
}

export function evaluateMiGuardDemo(
  dedupThreshold: number,
  miGuardEnabled: boolean,
): DemoEvaluation {
  const texts = HOMEPAGE_FIXTURE.map((r) => r.text);
  const vectors = buildTfidfVectors(texts);
  const ppmis = computeBigramPpmi(texts);

  const sortedPpmis = [...ppmis].sort((a, b) => a - b);
  // Same p75 percentile rule as benchmark_mi_guard.py: rescues r1/r2 and jargon spam (fp1),
  // while the numeric-only diff (fn2) still falls below threshold and is dropped.
  const ppmiThreshold = sortedPpmis[Math.floor(0.75 * (sortedPpmis.length - 1))] ?? 0;

  const keptIndices: number[] = [];
  const rows: EvaluatedRow[] = [];

  for (let i = 0; i < HOMEPAGE_FIXTURE.length; i++) {
    const row = HOMEPAGE_FIXTURE[i];
    let maxSim = 0;
    for (const kIdx of keptIndices) {
      const sim = cosineSim(vectors[i], vectors[kIdx]);
      if (sim > maxSim) maxSim = sim;
    }

    const isDup = keptIndices.length > 0 && maxSim >= dedupThreshold;
    let status: DemoStatus = 'KEPT';

    if (!isDup) {
      keptIndices.push(i);
      status = 'KEPT';
    } else if (miGuardEnabled && ppmis[i] >= ppmiThreshold) {
      keptIndices.push(i);
      status = row.isNoise ? 'FALSE_POSITIVE' : 'RESCUED';
    } else {
      status = row.isRare ? 'FALSE_NEGATIVE' : 'PRUNED';
    }

    rows.push({
      ...row,
      maxSim: Number(maxSim.toFixed(2)),
      ppmi: ppmis[i],
      isDup,
      status,
    });
  }

  return {
    rows,
    ppmiThreshold: Number(ppmiThreshold.toFixed(2)),
    boilerplatePruned: rows.filter((r) => !r.isRare && !r.isNoise && r.status === 'PRUNED').length,
    rareSaved: rows.filter((r) => r.isRare && (r.status === 'KEPT' || r.status === 'RESCUED')).length,
    rareTotal: rows.filter((r) => r.isRare).length,
    falsePositives: rows.filter((r) => r.status === 'FALSE_POSITIVE').length,
    falseNegatives: rows.filter((r) => r.status === 'FALSE_NEGATIVE').length,
  };
}
