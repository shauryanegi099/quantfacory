import { createRng, mixSeed } from "@/lib/quant/rng";

/** The market of this lesson: 20% a year, days of six hours, and a price that bounces between buyers and sellers. */
export const SIGMA = 0.2;
export const YEAR = 252;
export const DAY = 21_600; // seconds
export const HALF = 0.0002; // half of the gap between the prices for buyers and for sellers
export const DAILY = SIGMA / Math.sqrt(YEAR);

/** Yearly volatility that a sum of squares shows on average, with one price every `every` seconds. */
export const measured = (every: number, half = HALF) => Math.sqrt((DAILY ** 2 + 2 * (DAY / every) * half ** 2) * YEAR);

export interface Tape {
  /** log price second by second, day after day, without and with the bounce */
  fair: Float64Array;
  seen: Float64Array;
  days: number;
}

export function tape(days: number, seed: number, half = HALF): Tape {
  const rng = createRng(mixSeed(seed, 64));
  const step = DAILY / Math.sqrt(DAY);
  const n = days * DAY;
  const fair = new Float64Array(n + 1);
  const seen = new Float64Array(n + 1);
  for (let i = 0; i <= n; i++) {
    if (i) fair[i] = fair[i - 1] + step * rng.normal();
    seen[i] = fair[i] + (rng.uniform() < 0.5 ? half : -half);
  }
  return { fair, seen, days };
}

/** Yearly volatility from the squares of the moves over `every` seconds. */
export function realised(path: Float64Array, days: number, every: number) {
  let [sum, used] = [0, 0];
  for (let i = every; i < path.length; i += every) {
    sum += (path[i] - path[i - every]) ** 2;
    used += every;
  }
  return Math.sqrt(((sum * DAY) / used) * YEAR);
}
