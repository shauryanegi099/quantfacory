import { normCdf } from "@/lib/quant/normal";
import { createRng } from "@/lib/quant/rng";

/** How many units a rule holds, when the price stands b above its start at time t. */
export const RULES: Record<string, { label: string; hold: (b: number, t: number) => number; squared: (t: number) => number }> = {
  always: { label: "always 1", hold: () => 1, squared: (t) => t },
  above: { label: "2 above the start, 0 below", hold: (b) => (b > 0 ? 2 : 0), squared: (t) => 2 * t },
  follow: { label: "follows the price", hold: (b) => 2 * b, squared: (t) => 2 * t * t },
};

export const STEPS = 240;

/** Gains of one rule on many prices without direction. One row of STEPS + 1 values per path. */
export function gains(rule: string, count: number, seed: number) {
  const rng = createRng(seed);
  const s = 1 / Math.sqrt(STEPS);
  const { hold } = RULES[rule];
  const total: Float64Array[] = [];
  const price = new Float64Array(STEPS + 1);
  const held = new Float64Array(STEPS + 1);
  for (let k = 0; k < count; k++) {
    const g = new Float64Array(STEPS + 1);
    let b = 0;
    for (let i = 0; i < STEPS; i++) {
      const units = hold(b, i / STEPS);
      const move = s * rng.normal();
      g[i + 1] = g[i] + units * move;
      b += move;
      if (k === 0) {
        held[i] = units;
        price[i + 1] = b;
      }
    }
    total.push(g);
  }
  held[STEPS] = held[STEPS - 1];
  return { total, price, held };
}

export const PIECES = 8;
export type Position = "flat" | "follow" | "peek";
/** Average of term i times term j, where a term is position times move, over the first 1, 2, 4, … paths. */
export function products(position: Position, levels: number, seed: number): { grids: Float64Array[]; diagonal: number[]; all: number[] } {
  const rng = createRng(seed);
  const s = 1 / Math.sqrt(PIECES);
  const sum = new Float64Array(PIECES * PIECES);
  const term = new Float64Array(PIECES);
  const grids: Float64Array[] = [];
  const diagonal: number[] = [];
  const all: number[] = [];
  for (let k = 1; k <= 2 ** levels; k++) {
    let b = 0;
    for (let i = 0; i < PIECES; i++) {
      const move = s * rng.normal();
      term[i] = (position === "flat" ? 1 : position === "follow" ? 1.5 * b : 1.5 * (b + move)) * move;
      b += move;
    }
    for (let i = 0; i < PIECES; i++) for (let j = 0; j < PIECES; j++) sum[i * PIECES + j] += term[i] * term[j];
    if (Number.isInteger(Math.log2(k))) {
      const grid = sum.map((v) => v / k);
      grids.push(grid);
      diagonal.push(range8.reduce((a, i) => a + grid[i * PIECES + i], 0));
      all.push(grid.reduce((a, v) => a + v, 0));
    }
  }
  return { grids, diagonal, all };
}
const range8 = Array.from({ length: PIECES }, (_, i) => i);
/** The same averages over all paths, worked out by hand. */
export const exactDiagonal: Record<Position, number> = {
  flat: 1,
  follow: 1.5 ** 2 * ((PIECES - 1) / (2 * PIECES)),
  peek: 1.5 ** 2 * ((PIECES * (PIECES - 1)) / 2 + 3 * PIECES) / PIECES ** 2,
};
export const exactAll: Record<Position, number> = { ...exactDiagonal, peek: 1.5 ** 2 * ((3 * PIECES * (PIECES - 1)) / 2 + 3 * PIECES) / PIECES ** 2 };

export const TARGET = 1;
/** Largest clock reading: time left is exp(-CLOCK). */
export const CLOCK = Math.log(1e6);
export const TICKS = 300;

/**
 * Hold 1/√(1−t) until the gain is 1, then stop. In the clock u = −log(1−t) the gain is a Brownian path.
 * Between two ticks the chance of having touched the target is exp(−2ab/du), so the stopping is exact.
 */
export function chasers(count: number, seed: number) {
  const rng = createRng(seed);
  const du = CLOCK / TICKS;
  const s = Math.sqrt(du);
  const paths: Float64Array[] = [];
  const stopped: number[] = [];
  for (let k = 0; k < count; k++) {
    const g = new Float64Array(TICKS + 1);
    let stop = Infinity;
    for (let i = 1; i <= TICKS; i++) {
      if (stop < Infinity) {
        g[i] = TARGET;
        continue;
      }
      const next = g[i - 1] + s * rng.normal();
      const touched = next >= TARGET || rng.uniform() < Math.exp((-2 * (TARGET - g[i - 1]) * (TARGET - next)) / du);
      g[i] = touched ? TARGET : next;
      if (touched) stop = i;
    }
    paths.push(g);
    stopped.push(stop);
  }
  return { paths, stopped };
}

/** Chance that a chaser has reached the target when the clock shows u. */
export const reached = (u: number) => (u > 0 ? 2 * normCdf(-TARGET / Math.sqrt(u)) : 0);
