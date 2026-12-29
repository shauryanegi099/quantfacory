/**
 * The simulations behind the scenes. Every function is pure: the same seed and
 * parameters always give the same numbers, so a scene can move backwards in time.
 */
import { distribution } from "@/lib/quant/distributions";
import { createRng, mixSeed } from "@/lib/quant/rng";

// ---------------------------------------------------------------- running averages

export interface AveragesSpec {
  dist: string;
  paths: number;
  n: number;
  seed: number;
}

export interface Averages {
  /** sample sizes at which every running average is recorded */
  sizes: Float64Array;
  /** paths × sizes, row by row */
  values: Float32Array;
  paths: number;
}

/** Sample sizes from 1 to n, evenly spaced on a log scale, without repeats. */
export function logSizes(n: number, count = 260): Float64Array {
  const set = new Set<number>([1, n]);
  for (let i = 0; i < count; i++) set.add(Math.round(n ** (i / (count - 1))));
  return Float64Array.from([...set].sort((a, b) => a - b));
}

export function runningAverages({ dist, paths, n, seed }: AveragesSpec): Averages {
  const d = distribution(dist);
  const sizes = logSizes(n);
  const values = new Float32Array(paths * sizes.length);
  for (let p = 0; p < paths; p++) {
    const rng = createRng(mixSeed(seed, p));
    let sum = 0;
    let next = 0;
    for (let i = 1; i <= n; i++) {
      sum += d.sample(rng);
      if (i === sizes[next]) values[p * sizes.length + next++] = sum / i;
    }
  }
  return { sizes, values, paths };
}

// ---------------------------------------------------------------- coin flips

function popcount(x: number): number {
  x -= (x >>> 1) & 0x55555555;
  x = (x & 0x33333333) + ((x >>> 2) & 0x33333333);
  return Math.imul((x + (x >>> 4)) & 0x0f0f0f0f, 0x01010101) >>> 24;
}

/**
 * Many coin-flip walks, stored as bits with running counts, so the position after
 * any number of flips is found at once. Changing n re-uses the same flips.
 */
export class CoinWalks {
  private words: Uint32Array;
  private before: Int32Array;
  private perWalk: number;

  constructor(
    readonly walks: number,
    readonly maxFlips: number,
    seed: number,
  ) {
    this.perWalk = Math.ceil(maxFlips / 32) + 1;
    this.words = new Uint32Array(walks * this.perWalk);
    this.before = new Int32Array(walks * this.perWalk);
    for (let w = 0; w < walks; w++) {
      const rng = createRng(mixSeed(seed, w));
      let heads = 0;
      for (let j = 0; j < this.perWalk; j++) {
        const at = w * this.perWalk + j;
        this.words[at] = rng.bits();
        this.before[at] = heads;
        heads += popcount(this.words[at]);
      }
    }
  }

  /** Heads minus tails after k flips. */
  position(walk: number, k: number): number {
    const at = walk * this.perWalk + (k >>> 5);
    const rest = k & 31;
    const heads = this.before[at] + (rest ? popcount(this.words[at] & ((1 << rest) - 1)) : 0);
    return 2 * heads - k;
  }

  /** The rescaled path W_n(t) = S(nt)/√n, joined by straight lines between flips. */
  scaled(walk: number, n: number, t: number): number {
    const at = Math.min(n * t, n);
    const k = Math.min(Math.floor(at), n - 1);
    const a = this.position(walk, k);
    return (a + (at - k) * (this.position(walk, k + 1) - a)) / Math.sqrt(n);
  }
}

// ---------------------------------------------------------------- Brownian paths

/** Brownian motion at `steps` + 1 equally spaced times on [0, T]. */
export function brownianPath(steps: number, T: number, seed: number): Float64Array {
  const rng = createRng(seed);
  const s = Math.sqrt(T / steps);
  const b = new Float64Array(steps + 1);
  for (let i = 1; i <= steps; i++) b[i] = b[i - 1] + s * rng.normal();
  return b;
}

/**
 * Cut points for a refinement slider. At level L + f there are 2^L equal pieces,
 * and the first fraction f of them have been halved. Indices are into a path with
 * 2^maxLevel steps.
 */
export function partition(level: number, maxLevel: number): number[] {
  const L = Math.min(Math.floor(level), maxLevel);
  const pieces = 2 ** L;
  const size = 2 ** (maxLevel - L);
  const split = L === maxLevel ? 0 : Math.round((level - L) * pieces);
  const cuts = [0];
  for (let i = 0; i < pieces; i++) {
    if (i < split) cuts.push(i * size + size / 2);
    cuts.push((i + 1) * size);
  }
  return cuts;
}

export function variation(path: Float64Array, cuts: number[]): { squared: number; absolute: number } {
  let squared = 0;
  let absolute = 0;
  for (let i = 1; i < cuts.length; i++) {
    const d = path[cuts[i]] - path[cuts[i - 1]];
    squared += d * d;
    absolute += Math.abs(d);
  }
  return { squared, absolute };
}

// ---------------------------------------------------------------- Itô's lemma

export interface ItoFunction {
  id: string;
  /** TeX */
  name: string;
  f: (x: number) => number;
  df: (x: number) => number;
  d2f: (x: number) => number;
}

export const ITO_FUNCTIONS: ItoFunction[] = [
  { id: "square", name: "B^2", f: (x) => x * x, df: (x) => 2 * x, d2f: () => 2 },
  { id: "exp", name: "e^{B}", f: Math.exp, df: Math.exp, d2f: Math.exp },
  { id: "sin", name: "\\sin B", f: Math.sin, df: Math.cos, d2f: (x) => -Math.sin(x) },
];

export interface ItoTerms {
  path: Float64Array;
  /** f(B) itself */
  actual: Float64Array;
  /** running sum of f'(B)ΔB, using the left end of each step */
  first: Float64Array;
  /** running sum of ½f''(B)(ΔB)² */
  second: Float64Array;
  /** running sum of ½f''(B)Δt, what the second sum settles to */
  limit: Float64Array;
}

/** Splits the change in f(B) into its first- and second-order parts, step by step. */
export function itoTerms(fn: ItoFunction, steps: number, T: number, seed: number, fineSteps = 4096): ItoTerms {
  // Every step count reads the same fine path, so changing the slider refines one path.
  const fine = brownianPath(fineSteps, T, seed);
  const stride = fineSteps / steps;
  if (!Number.isInteger(stride)) throw new Error("steps must divide fineSteps");
  const path = Float64Array.from({ length: steps + 1 }, (_, i) => fine[i * stride]);
  const actual = path.map(fn.f);
  const first = new Float64Array(steps + 1);
  const second = new Float64Array(steps + 1);
  const limit = new Float64Array(steps + 1);
  const dt = T / steps;
  for (let i = 0; i < steps; i++) {
    const d = path[i + 1] - path[i];
    first[i + 1] = first[i] + fn.df(path[i]) * d;
    second[i + 1] = second[i] + 0.5 * fn.d2f(path[i]) * d * d;
    limit[i + 1] = limit[i] + 0.5 * fn.d2f(path[i]) * dt;
  }
  return { path, actual, first, second, limit };
}

// ---------------------------------------------------------------- martingale fan

/** Possible futures leaving one point: `count` Brownian continuations over `steps` steps. */
export function futures(start: number, count: number, steps: number, T: number, seed: number): Float64Array[] {
  return Array.from({ length: count }, (_, i) => brownianPath(steps, T, mixSeed(seed, i)).map((b) => start + b));
}

// ---------------------------------------------------------------- insurance year

export interface InsuranceYear {
  /** when each policy has its claim, as a share of the year. 2 means never */
  when: Float32Array;
  /** claim times in order */
  times: Float32Array;
}

export function insuranceYear(policies: number, chance: number, seed: number): InsuranceYear {
  const rng = createRng(seed);
  const when = new Float32Array(policies).fill(2);
  for (let i = 0; i < policies; i++) if (rng.uniform() < chance) when[i] = rng.uniform();
  return { when, times: when.filter((t) => t <= 1).sort() };
}

/** How many sorted times are at or before t. */
export function countBefore(times: ArrayLike<number>, t: number): number {
  let lo = 0;
  let hi = times.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (times[mid] <= t) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

// ---------------------------------------------------------------- stock paths

export interface MarketSpec {
  S: number;
  r: number;
  sigma: number;
  T: number;
  paths: number;
  steps: number;
  seed: number;
}

/** Stock prices under Q, paths × (steps + 1), row by row. Exact at every time shown. */
export function stockPaths({ S, r, sigma, T, paths, steps, seed }: MarketSpec): Float32Array {
  const out = new Float32Array(paths * (steps + 1));
  const dt = T / steps;
  for (let p = 0; p < paths; p++) {
    const rng = createRng(mixSeed(seed, p));
    let x = Math.log(S);
    out[p * (steps + 1)] = S;
    for (let i = 1; i <= steps; i++) {
      x += (r - 0.5 * sigma * sigma) * dt + sigma * Math.sqrt(dt) * rng.normal();
      out[p * (steps + 1) + i] = Math.exp(x);
    }
  }
  return out;
}

// ---------------------------------------------------------------- when averages fail

export type FailureKind = "none" | "heavy" | "shared" | "change";

export interface Failure {
  sizes: Float64Array;
  /** runs × sizes */
  means: Float32Array;
  /** 1.96 s/√m, the range each run claims for itself */
  claimed: Float32Array;
  runs: number;
  /** the number being estimated at the end. NaN when there is none */
  truth: number;
  /** draws up to and including this one still come from the old world, with mean 0 */
  changeAt: number;
}

export const SHARED_RHO = 0.1;
export const TAIL_INDEX = 1.5;

export function failingAverages(kind: FailureKind, runs: number, n: number, seed: number): Failure {
  const sizes = kind === "change" ? Float64Array.from({ length: 251 }, (_, i) => Math.max(2, Math.round((n * i) / 250))) : logSizes(n).filter((m) => m >= 2);
  const means = new Float32Array(runs * sizes.length);
  const claimed = new Float32Array(runs * sizes.length);
  for (let r = 0; r < runs; r++) {
    const rng = createRng(mixSeed(seed, r));
    const shock = kind === "shared" ? Math.sqrt(SHARED_RHO) * rng.normal() : 0;
    let sum = 0;
    let squares = 0;
    let next = 0;
    for (let i = 1; i <= n; i++) {
      const x =
        kind === "none"
          ? Math.tan(Math.PI * (rng.uniform() - 0.5))
          : kind === "heavy"
            ? rng.uniform() ** (-1 / TAIL_INDEX)
            : kind === "shared"
              ? shock + Math.sqrt(1 - SHARED_RHO) * rng.normal()
              : rng.normal() + (i > n / 2 ? 1 : 0);
      sum += x;
      squares += x * x;
      if (i === sizes[next]) {
        const at = r * sizes.length + next++;
        means[at] = sum / i;
        claimed[at] = 1.96 * Math.sqrt(Math.max(squares / i - (sum / i) ** 2, 0) / (i - 1));
      }
    }
  }
  const truth = { none: NaN, heavy: TAIL_INDEX / (TAIL_INDEX - 1), shared: 0, change: 1 }[kind];
  return { sizes, means, claimed, runs, truth, changeAt: kind === "change" ? n / 2 : 0 };
}

/** Share of runs whose claimed 95% range holds the truth, at one sample size. */
export function honesty(f: Failure, at: number): number {
  let hits = 0;
  const truth = f.sizes[at] <= f.changeAt ? 0 : f.truth;
  for (let r = 0; r < f.runs; r++) if (Math.abs(f.means[r * f.sizes.length + at] - truth) <= f.claimed[r * f.sizes.length + at]) hits++;
  return hits / f.runs;
}
