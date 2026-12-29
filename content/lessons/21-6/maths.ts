import { normCdf, normPdf } from "@/lib/quant/normal";
import { blackScholes, digital } from "@/lib/quant/options";
import { createRng } from "@/lib/quant/rng";

/** A share at 100 without dividends, interest zero. A contract pays 1 when it first stands at H. */
export const SHARE = 100;
export const YEARS = 100;
export const STEPS = 200;
export const FUTURES = 2000;
export const SHOWN = 40;

export function touches(H: number, sigma: number, seed: number) {
  const rng = createRng(seed);
  const target = Math.log(H / SHARE);
  const dt = YEARS / STEPS;
  const s = sigma * Math.sqrt(dt);
  const paths = Array.from({ length: SHOWN }, () => new Float64Array(STEPS + 1).fill(NaN));
  const end = new Int32Array(SHOWN).fill(-1);
  const share = new Float64Array(STEPS + 1);
  for (let i = 0; i < FUTURES; i++) {
    let x = 0;
    let k = 0;
    if (i < SHOWN) paths[i][0] = SHARE;
    for (k = 1; k <= STEPS; k++) {
      const next = x - (sigma * sigma * dt) / 2 + s * rng.normal();
      // A touch between two looks: the chance of lesson 6.7.
      const chance = next >= target ? 1 : Math.exp((-2 * (target - x) * (target - next)) / (s * s));
      if (rng.uniform() < chance) {
        if (i < SHOWN) {
          paths[i][k] = H;
          end[i] = k;
        }
        break;
      }
      x = next;
      if (i < SHOWN) paths[i][k] = SHARE * Math.exp(x);
    }
    for (let j = k; j <= STEPS; j++) share[j] += 1 / FUTURES;
  }
  return { paths, end, share };
}
/** Chance of a touch within T years, interest zero (lesson 13.2). */
export function chance(H: number, sigma: number, T: number) {
  if (T <= 0) return 0;
  const m = Math.log(H / SHARE);
  const v = sigma * Math.sqrt(T);
  const nu = (-sigma * sigma) / 2;
  return normCdf((-m + nu * T) / v) + (SHARE / H) * normCdf((-m - nu * T) / v);
}

/** Four candidates. Each one gives f(t, x) and its forecast from time s and place x. */
export const CANDIDATES = {
  cube: { label: "B³", f: (_t: number, x: number) => x ** 3, forecast: (s: number, x: number, t: number) => x ** 3 + 3 * x * (t - s) },
  fixed: { label: "B³ − 3tB", f: (t: number, x: number) => x ** 3 - 3 * t * x, forecast: (s: number, x: number) => x ** 3 - 3 * s * x },
  square: { label: "B² − t", f: (t: number, x: number) => x * x - t, forecast: (s: number, x: number) => x * x - s },
  clock: { label: "t·B", f: (t: number, x: number) => t * x, forecast: (_s: number, x: number, t: number) => t * x },
} as const;
export type Candidate = keyof typeof CANDIDATES;
export const TICKS = 60;
export const PATHS = 4000;
/** Paths from 0 through the place x at time 1, and on to time 2. TICKS steps for each half. */
export function through(x: number, which: Candidate, seed: number) {
  const rng = createRng(seed);
  const { f } = CANDIDATES[which];
  const h = 1 / TICKS;
  const shown: Float64Array[] = [];
  const average = new Float64Array(TICKS + 1);
  for (let i = 0; i < PATHS / 2; i++) {
    const free = new Float64Array(TICKS + 1);
    for (let k = 1; k <= TICKS; k++) free[k] = free[k - 1] + Math.sqrt(h) * rng.normal();
    // each path and its mirror image, so that the average has less noise
    for (const sign of [1, -1]) for (let k = 0; k <= TICKS; k++) average[k] += f(1 + k * h, x + sign * free[k]) / PATHS;
    if (i < 30) {
      const before = new Float64Array(TICKS + 1);
      for (let k = 1; k <= TICKS; k++) before[k] = before[k - 1] + Math.sqrt(h) * rng.normal();
      const last = before[TICKS];
      shown.push(Float64Array.from({ length: 2 * TICKS + 1 }, (_, k) => (k <= TICKS ? before[k] + (k / TICKS) * (x - last) : x + free[k - TICKS])));
    }
  }
  return { shown, average };
}

/** Options for one year, interest zero, share at 100. */
export const prices = (sigma: number, K: number) => {
  const c = { S: SHARE, K, T: 1, r: 0, sigma: Math.max(sigma, 1e-4) };
  return { call: blackScholes(c), put: blackScholes({ ...c, kind: "put" }), digital: 100 * digital(c) };
};
/** Density of the logarithm (base e) of the price in a year. */
export const logBell = (y: number, sigma: number) => normPdf((y - Math.log(SHARE) + (sigma * sigma) / 2) / sigma) / sigma;
/** Price of the contract that pays S^p, for a share at 1. */
export const power = (p: number, r: number, sigma: number, T: number) => Math.exp((p - 1) * (r + (p * sigma * sigma) / 2) * T);
/** With a dividend yield q, one at the first touch costs (S/H) to this power. */
export function exponent(r: number, q: number, sigma: number) {
  const a = (sigma * sigma) / 2;
  const b = r - q - a;
  return (-b + Math.sqrt(b * b + 4 * a * r)) / (2 * a);
}
