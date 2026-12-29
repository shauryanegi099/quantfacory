import { brownianPath, partition } from "@/lib/engine/sims";
import { createRng } from "@/lib/quant/rng";

/** Price of a tonne above Monday's price, on six evenings. */
export const WEEK = [0, 2, 1, 4, 2, 3];

export type Rule = "left" | "middle" | "right";
/** How far through the move the position is read: before it, half of it, after it. */
export const SHARE: Record<Rule, number> = { left: 0, middle: 0.5, right: 1 };

/** Position for each move, when it is read at a share of the move, and what each move earns. */
export function moves(x: ArrayLike<number>, share: number): { held: number[]; gain: number[]; total: number[] } {
  const held: number[] = [];
  const gain: number[] = [];
  const total = [0];
  for (let i = 0; i + 1 < x.length; i++) {
    held.push(x[i] + share * (x[i + 1] - x[i]));
    gain.push(held[i] * (x[i + 1] - x[i]));
    total.push(total[i] + gain[i]);
  }
  return { held, gain, total };
}

export const MAX = 12;
export const FINE = 2 ** MAX;
/** One level less than the fine path, so that every piece has a middle. */
export const LAST_LEVEL = MAX - 1;

/** Sum of position times move for ∫B dB, with the position read at the start, the middle or the end of each piece of time. */
export function sums(path: Float64Array, level: number): Record<Rule, number> & { pieces: number } {
  const cuts = partition(level, MAX);
  const out = { left: 0, middle: 0, right: 0, pieces: cuts.length - 1 };
  for (let i = 0; i + 1 < cuts.length; i++) {
    const [a, b] = [cuts[i], cuts[i + 1]];
    const d = path[b] - path[a];
    out.left += path[a] * d;
    out.middle += path[(a + b) / 2] * d;
    out.right += path[b] * d;
  }
  return out;
}

export const onePath = (seed: number) => brownianPath(FINE, 1, seed);

/** The trend follower: 10 shares for every unit the price stands above its start, spread of the price 20 a year. */
export const PER_UNIT = 10;
export const SPREAD = 20;
export const SCALE = PER_UNIT * SPREAD ** 2;
/** Gain when trading all the time, for a move of B over a year. */
export const exactGain = (B: number) => (SCALE * (B * B - 1)) / 2;

/** Difference to trading all the time, for traders with 1, 2, 4, … trades a year. */
export function followers(count: number, levels: number, seed: number): { first: Float64Array; errors: Float64Array[] } {
  const n = 2 ** levels;
  const rng = createRng(seed);
  const s = 1 / Math.sqrt(n);
  const errors = Array.from({ length: levels + 1 }, () => new Float64Array(count));
  const x = new Float64Array(n + 1);
  let first = x;
  for (let i = 0; i < count; i++) {
    for (let k = 1; k <= n; k++) x[k] = x[k - 1] + s * rng.normal();
    const exact = exactGain(x[n]);
    for (let level = 0; level <= levels; level++) {
      const stride = 2 ** (levels - level);
      let sum = 0;
      for (let k = 0; k < n; k += stride) sum += x[k] * (x[k + stride] - x[k]);
      errors[level][i] = SCALE * sum - exact;
    }
    if (i === 0) first = Float64Array.from(x);
  }
  return { first, errors };
}
