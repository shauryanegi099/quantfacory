import { createRng, mixSeed } from "@/lib/quant/rng";

export type Point = [number, number];

/** Repeated integrals of a path of straight pieces in two dimensions, levels 1 to `levels`, one after the other. */
export function signature(x: ArrayLike<number>, y: ArrayLike<number>, levels: number): Float64Array {
  const size = (k: number) => 2 ** k;
  let S = Array.from({ length: levels + 1 }, (_, k) => new Float64Array(size(k)));
  S[0][0] = 1;
  const piece = Array.from({ length: levels + 1 }, (_, k) => new Float64Array(size(k)));
  piece[0][0] = 1;
  for (let i = 1; i < x.length; i++) {
    const move = [x[i] - x[i - 1], y[i] - y[i - 1]];
    for (let k = 1; k <= levels; k++) for (let a = 0; a < size(k); a++) piece[k][a] = (piece[k - 1][a >> 1] * move[a & 1]) / k;
    const next = Array.from({ length: levels + 1 }, (_, k) => new Float64Array(size(k)));
    for (let k = 0; k <= levels; k++) {
      for (let j = 0; j <= k; j++) {
        const right = size(k - j);
        for (let a = 0; a < size(j); a++) for (let b = 0; b < right; b++) next[k][a * right + b] += S[j][a] * piece[k - j][b];
      }
    }
    S = next;
  }
  return Float64Array.from(S.slice(1).flatMap((row) => Array.from(row)));
}

export type Walk = "east" | "north" | "stairs" | "loop";
const WALKS: Record<Walk, Point[]> = {
  east: [[0, 0], [3, 0], [3, 2]],
  north: [[0, 0], [0, 2], [3, 2]],
  stairs: [[0, 0], [1, 0], [1, 1], [2, 1], [2, 2], [3, 2]],
  loop: [[0, 0], [3, 0], [3, 2], [0, 2], [0, 0], [3, 0], [3, 2]],
};

/** The walk up to the part t of its length. */
export function walkUntil(walk: Walk, t: number): Point[] {
  const all = WALKS[walk];
  const long = all.slice(1).map((p, i) => Math.abs(p[0] - all[i][0]) + Math.abs(p[1] - all[i][1]));
  let left = t * long.reduce((a, b) => a + b, 0);
  const out: Point[] = [all[0]];
  for (let i = 0; i < long.length; i++) {
    const part = Math.min(1, left / long[i]);
    out.push([all[i][0] + part * (all[i + 1][0] - all[i][0]), all[i][1] + part * (all[i + 1][1] - all[i][1])]);
    if (part < 1) break;
    left -= long[i];
  }
  return out;
}

const BARS = 78;
/** One day of two shares; the first one leads the second by `lead` bars, or follows it if this is negative. */
export function twoShares(lead: number, seed: number) {
  const rng = createRng(seed);
  const common = Array.from({ length: BARS + 20 }, () => rng.normal());
  const a = new Float64Array(BARS + 1);
  const b = new Float64Array(BARS + 1);
  const area = new Float64Array(BARS + 1);
  const scale = 1 / Math.sqrt(BARS);
  for (let i = 1; i <= BARS; i++) {
    const da = scale * (0.8 * common[i + 10] + 0.6 * rng.normal());
    const db = scale * (0.8 * common[i + 10 - lead] + 0.6 * rng.normal());
    area[i] = area[i - 1] + 0.5 * (a[i - 1] * db - b[i - 1] * da);
    a[i] = a[i - 1] + da;
    b[i] = b[i - 1] + db;
  }
  return { a, b, area };
}

/** Areas at the end of many days, added up from the first one. */
export function manyDays(lead: number, seed: number, days: number): Float64Array {
  let sum = 0;
  return Float64Array.from({ length: days }, (_, d) => (sum += twoShares(lead, mixSeed(seed, d)).area[BARS]));
}

/** Least squares by the normal equations, with a tiny ridge. */
function solve(rows: Float64Array[], y: Float64Array): Float64Array {
  const n = rows[0].length;
  const M = Array.from({ length: n }, () => new Float64Array(n + 1));
  rows.forEach((r, i) => {
    for (let a = 0; a < n; a++) {
      for (let b = a; b < n; b++) M[a][b] += r[a] * r[b];
      M[a][n] += r[a] * y[i];
    }
  });
  for (let a = 0; a < n; a++) {
    M[a][a] += 1e-7 * rows.length;
    for (let b = 0; b < a; b++) M[a][b] = M[b][a];
  }
  for (let a = 0; a < n; a++) {
    for (let b = a + 1; b < n; b++) {
      const f = M[b][a] / M[a][a];
      if (f !== 0) for (let c = a; c <= n; c++) M[b][c] -= f * M[a][c];
    }
  }
  const w = new Float64Array(n);
  for (let a = n - 1; a >= 0; a--) {
    let v = M[a][n];
    for (let b = a + 1; b < n; b++) v -= M[a][b] * w[b];
    w[a] = v / M[a][a];
  }
  return w;
}

const DAYS = 30;
const LEARN = 1500;
const TEST = 400;
export const MOST = 5;

function draw(count: number, seed: number): Float64Array[] {
  const rng = createRng(seed);
  const step = 0.1 / Math.sqrt(DAYS);
  return Array.from({ length: count }, () => {
    const S = new Float64Array(DAYS + 1).fill(100);
    for (let i = 1; i <= DAYS; i++) S[i] = S[i - 1] * Math.exp(step * rng.normal() - (step * step) / 2);
    return S;
  });
}

const mean = (v: ArrayLike<number>) => Array.from(v).reduce((a, b) => a + b, 0) / v.length;
export type Pay = "average" | "end" | "fall";
const PAYS: Record<Pay, (S: Float64Array) => number> = {
  average: (S) => Math.max(mean(S) - 100, 0),
  end: (S) => Math.max(S[DAYS] - 100, 0),
  fall: (S) => Math.max(...S) - S[DAYS],
};

let shared: { learn: Float64Array[]; test: Float64Array[]; A: Float64Array[]; B: Float64Array[] } | null = null;
function numbers() {
  if (shared) return shared;
  const clock = Float64Array.from({ length: DAYS + 1 }, (_, i) => i / DAYS);
  const learn = draw(LEARN, 31);
  const test = draw(TEST, 32);
  const row = (S: Float64Array) => Float64Array.from([1, ...signature(clock, S.map((v) => (v - 100) / 10), MOST)]);
  shared = { learn, test, A: learn.map(row), B: test.map(row) };
  return shared;
}

export interface Learned {
  truth: Float64Array;
  /** Values of the rule for the test paths, for level 1, 2, ... */
  rule: Float64Array[];
  explained: number[];
}

/** Learns a linear rule on the numbers of the signature and tests it on new paths. */
export function learned(pay: Pay): Learned {
  const { learn, test, A, B } = numbers();
  const y = Float64Array.from(learn, PAYS[pay]);
  const truth = Float64Array.from(test, PAYS[pay]);
  const spread = (v: Float64Array) => {
    const m = mean(v);
    return mean(v.map((x) => (x - m) ** 2));
  };
  const rule = Array.from({ length: MOST }, (_, l) => {
    const use = 2 ** (l + 2) - 1;
    const w = solve(A.map((r) => r.subarray(0, use)), y);
    return Float64Array.from(B, (r) => w.reduce((s, v, k) => s + v * r[k], 0));
  });
  return { truth, rule, explained: rule.map((v) => 1 - spread(truth.map((x, i) => x - v[i])) / spread(truth)) };
}
