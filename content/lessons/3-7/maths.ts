/** Numbers for lesson 3.7, used by the animations and by facts.ts. */
import { binomialPmf } from "@/lib/quant/binomial";
import type { Rng } from "@/lib/quant/rng";
import { mean } from "@/lib/quant/stats";

/** Nine pizza deliveries, in minutes, sorted. */
export const TIMES = [18, 21, 22, 24, 25, 27, 31, 44, 62];

/** Chance that at least `need` of n draws come from the lowest k of n values. */
const atLeast = (n: number, k: number, need: number) => {
  const p = binomialPmf(n, k / n);
  let s = 0;
  for (let j = need; j <= n; j++) s += p[j];
  return s;
};
/** Exact chances that the median of a resample is the 1st, 2nd, … value. n must be odd. */
export function medianChances(n: number): number[] {
  const below = Array.from({ length: n + 1 }, (_, k) => (k === 0 ? 0 : k === n ? 1 : atLeast(n, k, (n + 1) / 2)));
  return below.slice(1).map((v, i) => v - below[i]);
}
/** Exact chances that the largest value of a resample is the 1st, 2nd, … value. */
export const largestChances = (n: number) => Array.from({ length: n }, (_, k) => ((k + 1) / n) ** n - (k / n) ** n);

/** Spread with division by n: the standard deviation of a draw from the sample itself. */
export const plugIn = (x: ArrayLike<number>) => {
  const m = mean(x);
  let s = 0;
  for (let i = 0; i < x.length; i++) s += (x[i] - m) ** 2;
  return Math.sqrt(s / x.length);
};

/** A series with average 0 and spread 1 in which each day keeps the share phi of the day before. */
export function linked(rng: Rng, n: number, phi: number): Float64Array {
  const x = new Float64Array(n);
  const fresh = Math.sqrt(1 - phi * phi);
  x[0] = rng.normal();
  for (let i = 1; i < n; i++) x[i] = phi * x[i - 1] + fresh * rng.normal();
  return x;
}
/** Exact variance of the average of n linked days, divided by the variance for days that are not linked. */
export function inflation(phi: number, n: number): number {
  let s = 1;
  for (let l = 1; l < n; l++) s += 2 * (1 - l / n) * phi ** l;
  return s;
}
/** What drawing whole blocks of length b keeps of it. */
export const keptByBlocks = (phi: number, b: number) => inflation(phi, b);

/** Exact standard error that the block bootstrap gives for one record, with blocks that may run over the end to the start. */
export function blockError(x: Float64Array, b: number): number {
  const n = x.length;
  const m = mean(x);
  let sum = 0;
  for (let i = 0; i < b; i++) sum += x[i];
  let s = 0;
  for (let i = 0; i < n; i++) {
    s += (sum / b - m) ** 2;
    sum += x[(i + b) % n] - x[i];
  }
  return Math.sqrt(s / n / (n / b));
}
