import { normCdf, normInv } from "@/lib/quant/normal";
import { createRng } from "@/lib/quant/rng";

/** The share of the lesson: 8% a year on average, watched for ten years. */
export const MU = 0.08;
export const YEARS = 10;
export const MONTHS = 120;
export const OWNERS = 1000;

export const average = (t: number, mu = MU) => Math.exp(mu * t);
export const middle = (t: number, vol: number, mu = MU) => Math.exp((mu - (vol * vol) / 2) * t);
/** Share of all the money that the richest tenth holds. */
export const richest = (t: number, vol: number) => (vol * t > 0 ? normCdf(vol * Math.sqrt(t) - normInv(0.9)) : 0.1);
/** Chance that a share stands above `level` times its start after t years. */
export const above = (level: number, t: number, vol: number, mu = MU) => normCdf(((mu - (vol * vol) / 2) * t - Math.log(level)) / (vol * Math.sqrt(t)));

export interface Owners {
  paths: Float64Array[];
  /** for each month: the money of the 1,000 owners, from the poorest to the richest */
  sorted: Float64Array[];
}

export function owners(vol: number, seed: number): Owners {
  const rng = createRng(seed);
  const h = YEARS / MONTHS;
  const paths = Array.from({ length: OWNERS }, () => {
    const s = new Float64Array(MONTHS + 1);
    s[0] = 1;
    for (let i = 1; i <= MONTHS; i++) s[i] = s[i - 1] * Math.exp((MU - (vol * vol) / 2) * h + vol * Math.sqrt(h) * rng.normal());
    return s;
  });
  return { paths, sorted: Array.from({ length: MONTHS + 1 }, (_, i) => Float64Array.from(paths, (s) => s[i]).sort()) };
}

/** Bees after a good and after a bad summer, as a multiple of before. */
export const GOOD = 1.5;
export const BAD = 0.6;
export const SUMMERS = 20;

/** Typical growth in a year for n keepers who share equally every autumn. */
export function sharedGrowth(n: number): number {
  let sum = 0;
  let chance = 0.5 ** n;
  for (let k = 0; k <= n; k++) {
    sum += chance * Math.log((k * GOOD + (n - k) * BAD) / n);
    chance *= (n - k) / (k + 1);
  }
  return Math.exp(sum) - 1;
}

export interface Bees {
  /** the luck of each summer for each keeper */
  luck: number[][];
  alone: Float64Array[];
  shared: Float64Array;
}

export function bees(n: number, seed: number): Bees {
  const rng = createRng(seed);
  // twenty draws a summer, whatever n is, so that another keeper does not change the luck of the others
  const luck = Array.from({ length: SUMMERS }, () => Array.from({ length: 20 }, () => (rng.uniform() < 0.5 ? GOOD : BAD)).slice(0, n));
  const alone = Array.from({ length: n }, (_, k) => {
    const x = new Float64Array(SUMMERS + 1);
    x[0] = 100;
    luck.forEach((summer, i) => (x[i + 1] = x[i] * summer[k]));
    return x;
  });
  const shared = new Float64Array(SUMMERS + 1);
  shared[0] = 100;
  luck.forEach((summer, i) => (shared[i + 1] = (shared[i] * summer.reduce((a, b) => a + b, 0)) / n));
  return { luck, alone, shared };
}

export const LEVELS = 6;
export const VOL = 0.4;

/** End values after ten years with 1, 2, 4, up to 64 steps, on the same noise. */
export function endings(seed: number, count = 4000): { rough: Float64Array[]; exact: Float64Array } {
  const rng = createRng(seed);
  const n = 2 ** LEVELS;
  const rough = Array.from({ length: LEVELS + 1 }, () => new Float64Array(count));
  const exact = new Float64Array(count);
  const noise = new Float64Array(n + 1);
  for (let i = 0; i < count; i++) {
    for (let k = 1; k <= n; k++) noise[k] = noise[k - 1] + Math.sqrt(YEARS / n) * rng.normal();
    for (let level = 0; level <= LEVELS; level++) {
      const skip = n / 2 ** level;
      let s = 1;
      for (let k = skip; k <= n; k += skip) s *= 1 + (MU * YEARS * skip) / n + VOL * (noise[k] - noise[k - skip]);
      rough[level][i] = s;
    }
    exact[i] = Math.exp((MU - VOL ** 2 / 2) * YEARS + VOL * noise[n]);
  }
  return { rough, exact };
}

/** Density of the price after ten years, start 1. */
export const density = (s: number, vol = VOL, t = YEARS) => {
  if (s <= 0) return 0;
  const sd = vol * Math.sqrt(t);
  const z = (Math.log(s) - (MU - (vol * vol) / 2) * t) / sd;
  return Math.exp((-z * z) / 2) / (s * sd * Math.sqrt(2 * Math.PI));
};
