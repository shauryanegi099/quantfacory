/** Exact numbers for lesson 2.4, used by the animations and by facts.ts. */
import { binomialPmf } from "@/lib/quant/binomial";

/** Chance that exactly k of n people draw their own name. */
export function ownNames(n: number, k: number): number {
  if (k > n) return 0;
  let nobody = 0;
  let term = 1;
  for (let j = 0; j <= n - k; j++) {
    nobody += term;
    term /= -(j + 1);
  }
  let ways = 1;
  for (let j = 2; j <= k; j++) ways *= j;
  return nobody / ways;
}

export interface Law {
  values: number[];
  chance: number[];
  mean: number;
  variance: number;
}
/** Average and variance of a list of values with their probabilities. */
export function law(values: number[], chance: number[]): Law {
  const mean = values.reduce((s, v, i) => s + v * chance[i], 0);
  return { values, chance, mean, variance: values.reduce((s, v, i) => s + (v - mean) ** 2 * chance[i], 0) };
}

/** Days a parcel is late: mostly 0, 1 or 2, and `far` days with a chance of `share`. */
export const parcels = (far: number, share: number) => law([0, 1, 2, far], [...[5, 2, 2].map((w) => (w * (1 - share)) / 9), share]);

export const DAYS = 21;
export const MONTHS = 12;
const LIMIT = 0.01;
const WILD = 0.05;
/** Bad days in a year of 12 months of 21 days. One month in 20 is wild. The chance over all days stays 1%. */
export function badDays(wildChance: number) {
  const calm = (LIMIT - WILD * wildChance) / (1 - WILD);
  const [a, b] = [binomialPmf(DAYS, wildChance), calm > 0 ? binomialPmf(DAYS, calm) : Float64Array.from({ length: DAYS + 1 }, (_, k) => (k ? 0 : 1))];
  const month = a.map((v, k) => WILD * v + (1 - WILD) * b[k]);
  let year: number[] = [1];
  for (let m = 0; m < MONTHS; m++) {
    const next = new Array<number>(year.length + DAYS).fill(0);
    for (let i = 0; i < year.length; i++) for (let k = 0; k <= DAYS; k++) next[i + k] += year[i] * month[k];
    year = next;
  }
  const { mean, variance } = law(year.map((_, k) => k), year);
  return { calm, wild: WILD, pmf: year, mean, sd: Math.sqrt(variance), atLeast: (k: number) => 1 - year.slice(0, k).reduce((s, v) => s + v, 0) };
}

/** The bakery: a cake costs 1 and sells for 3. */
export const DEMAND = law([40, 50, 60, 70], [0.2, 0.3, 0.3, 0.2]);
export const bakery = (baked: number) => DEMAND.values.reduce((s, d, i) => s + DEMAND.chance[i] * (3 * Math.min(d, baked) - baked), 0);
