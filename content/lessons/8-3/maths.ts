import { normCdf } from "@/lib/quant/normal";
import { createRng, mixSeed } from "@/lib/quant/rng";

/** Share of a gap that is left after a time. */
export const left = (pull: number, t: number) => Math.exp(-pull * t);
/** Standard deviation after a time, from a fixed start. Without pull it grows for ever. */
export const spread = (pull: number, luck: number, t: number) => luck * Math.sqrt(pull > 0 ? (1 - Math.exp(-2 * pull * t)) / (2 * pull) : t);
export const halfLife = (pull: number) => Math.LN2 / pull;

/** Exact path of dX = pull (level − X) dt + luck dB on equal steps. */
function follow(normal: () => number, start: number, level: number, pull: number, luck: number, h: number, steps: number): Float64Array {
  const [keep, shock] = [left(pull, h), spread(pull, luck, h)];
  const x = new Float64Array(steps + 1);
  x[0] = start;
  for (let i = 1; i <= steps; i++) x[i] = level + keep * (x[i - 1] - level) + shock * normal();
  return x;
}

/** The cabin: usual temperature, hours watched, steps. */
export const LEVEL = 20;
export const HOURS = 12;
export const TICKS = 240;

export function cabins(pull: number, luck: number, start: number, seed: number, count = 600): Float64Array[] {
  const rng = createRng(seed);
  return Array.from({ length: count }, () => follow(rng.normal, start, LEVEL, pull, luck, HOURS / TICKS, TICKS));
}

/** Two gaps with the same long-run spread and different speeds. Time in years of 252 days. */
export const FAST = 8;
export const SLOW = 1;
export const WIDTH = 0.5;
export const DAYS = 126;

/** Chance that a gap opened at m long-run standard deviations has touched its level within a time. */
export const touched = (m: number, pull: number, t: number) => (t > 0 ? 2 * normCdf(-m / Math.sqrt(Math.exp(2 * pull * t) - 1)) : 0);

export interface Gap {
  x: Float64Array;
  /** first day on which the gap is closed */
  closed: number;
}

export function gaps(pull: number, m: number, seed: number, count: number): Gap[] {
  const rng = createRng(mixSeed(seed, pull));
  const h = 1 / 252;
  const luck = WIDTH * Math.sqrt(2 * pull);
  return Array.from({ length: count }, () => {
    const x = follow(rng.normal, m * WIDTH, 0, pull, luck, h, DAYS);
    let closed = Infinity;
    for (let i = 1; i <= DAYS && closed === Infinity; i++) {
      // a touch between two closes counts too: chance for a Brownian path that is tied down at both ends
      if (x[i] <= 0 || rng.uniform() < Math.exp((-2 * x[i - 1] * x[i]) / (luck * luck * h))) closed = i;
    }
    return { x, closed };
  });
}

export interface Record {
  x: Float64Array;
  /** speed found by regressing each day on the day before, and the level that comes with it */
  pull: number;
  level: number;
}

/** Many people each get a record of daily gaps and measure the speed of return. */
export function records(pull: number, years: number, seed: number, count: number): Record[] {
  const rng = createRng(seed);
  const days = Math.round(252 * years);
  return Array.from({ length: count }, () => {
    const x = follow(rng.normal, pull > 0 ? WIDTH * rng.normal() : 0, 0, pull, 2, 1 / 252, days);
    let [a, b, aa, ab] = [0, 0, 0, 0];
    for (let i = 0; i < days; i++) {
      a += x[i];
      b += x[i + 1];
      aa += x[i] * x[i];
      ab += x[i] * x[i + 1];
    }
    const slope = (ab - (a * b) / days) / (aa - (a * a) / days);
    return { x, pull: slope < 1 ? -Math.log(slope) * 252 : 0, level: slope < 1 ? (b - slope * a) / days / (1 - slope) : NaN };
  });
}
