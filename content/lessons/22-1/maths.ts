import { normCdf } from "@/lib/quant/normal";
import { createRng, mixSeed } from "@/lib/quant/rng";

/** Rates of the example, continuous and per year. */
export const NOMINAL = 0.04;
export const REAL = 0.015;
/** How inflation moves in the example: pull per year, luck per root of a year. */
export const PULL = 0.4;
export const LUCK = 0.012;

/** Log growth of the price index over the years, month by month, for one possible future. */
export function indexPath(years: number, mean: number, luck: number, seed: number): Float64Array {
  const steps = years * 12;
  const dt = 1 / 12;
  const rng = createRng(seed);
  const keep = Math.exp(-PULL * dt);
  const sd = luck * Math.sqrt((1 - keep * keep) / (2 * PULL));
  const out = new Float64Array(steps + 1);
  let rate = mean;
  for (let i = 1; i <= steps; i++) {
    const next = mean + (rate - mean) * keep + sd * rng.normal();
    out[i] = out[i - 1] + ((rate + next) / 2) * dt;
    rate = next;
  }
  return out;
}

export const indexPaths = (n: number, years: number, mean: number, luck: number, seed: number) => Array.from({ length: n }, (_, p) => indexPath(years, mean, luck, mixSeed(seed, p)));

/** Standard deviation of the log growth of the index over T years. */
export const spread = (T: number, luck = LUCK) => (luck / PULL) * Math.sqrt(T - (2 * (1 - Math.exp(-PULL * T))) / PULL + (1 - Math.exp(-2 * PULL * T)) / (2 * PULL));

/** Average of max(100 − 100·a·R, 0), where the log of R is normal. The money the promise "at least 100" pays. */
export function floorPays(a: number, mean: number, sd: number): number {
  const d = (-Math.log(a) - mean) / sd;
  return 100 * (normCdf(d) - a * Math.exp(mean + (sd * sd) / 2) * normCdf(d - sd));
}

/** Made-up season: what each month adds to the log of the index, January first. The twelve numbers add up to 0. */
export const SEASON = [-0.006, 0.003, 0.003, 0.003, 0.001, 0, -0.003, 0.001, 0, 0.001, -0.002, -0.001];

/** Extra yearly inflation from the season, over `months` months that begin after month `last` (1 = January). */
export function seasonEffect(last: number, months: number): number {
  let sum = 0;
  for (let i = 0; i < months; i++) sum += SEASON[(last + i) % 12];
  return sum / (months / 12);
}
