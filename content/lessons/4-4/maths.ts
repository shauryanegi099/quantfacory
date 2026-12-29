import { normCdf } from "@/lib/quant/normal";
import type { Rng } from "@/lib/quant/rng";

/** Chance of exactly n events when `mean` are expected. */
export function poisson(n: number, mean: number): number {
  let p = Math.exp(-mean);
  for (let k = 1; k <= n; k++) p *= mean / k;
  return p;
}

/** n events fall at random in a stretch of length 1. Chance that at least two lie closer than d. */
export const pairGiven = (n: number, d: number) => (n < 2 ? 0 : 1 - Math.max(0, 1 - (n - 1) * d) ** n);

/** The same when the number of events is random with this mean. */
export function pairChance(mean: number, d: number): number {
  let sum = 0;
  for (let n = 2; n < mean + 12 * Math.sqrt(mean) + 20; n++) sum += poisson(n, mean) * pairGiven(n, d);
  return sum;
}

export const wait = (rng: Rng, rate: number) => -Math.log(1 - rng.uniform()) / rate;

/** Arrival times up to `end`. stages = 1 gives a Poisson process. With more stages, each gap is a sum of short waits, so gaps are more even. */
export function arrivals(rng: Rng, rate: number, end: number, stages = 1): number[] {
  const out: number[] = [];
  let t = 0;
  let left = 1 + Math.floor(rng.uniform() * stages);
  for (;;) {
    for (; left > 0; left--) t += wait(rng, rate * stages);
    if (t > end) return out;
    out.push(t);
    left = stages;
  }
}

/** Jumps in the price: how many a year, and the average and spread of one log jump. */
export const JUMPS = { rate: 2, mean: -0.04, sd: 0.03 };
export const meanSquare = JUMPS.mean ** 2 + JUMPS.sd ** 2;
export const jumpMean = (years: number) => JUMPS.rate * years * JUMPS.mean;
export const jumpSd = (years: number) => Math.sqrt(JUMPS.rate * years * meanSquare);

/** Chance that jumps plus calm normal moves with volatility `calm` end below x. */
export function below(x: number, years: number, calm = 0): number {
  let sum = 0;
  for (let n = 0; n < 90; n++) {
    const sd = Math.sqrt(calm ** 2 * years + n * JUMPS.sd ** 2);
    const inside = sd === 0 ? (x >= 0 ? 1 : 0) : normCdf((x - n * JUMPS.mean) / sd);
    sum += poisson(n, JUMPS.rate * years) * inside;
  }
  return sum;
}
