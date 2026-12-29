import { normCdf } from "@/lib/quant/normal";
import { createRng } from "@/lib/quant/rng";

/** Average of the call with strike 100 (spot 100, 5%, 20%, one year) over a fine grid of outcomes. */
export const CALL = (() => {
  const step = 0.001;
  let sum = 0;
  for (let z = -10; z <= 10; z += step) sum += Math.max(100 * Math.exp(0.03 + 0.2 * z) - 100, 0) * Math.exp((-z * z) / 2);
  return (Math.exp(-0.05) * sum * step) / Math.sqrt(2 * Math.PI);
})();

/** How often a printed 95% range holds the truth if each draw was used k times. */
export const holds = (k: number) => 2 * normCdf(1.96 / Math.sqrt(k)) - 1;

export interface Run {
  mean: number;
  half: number;
  held: boolean;
}

/** `runs` prices, each from `threads` threads with `each` paths. With `same`, all threads of a run draw the same numbers. */
export function ranges(threads: number, same: boolean, seed: number, runs = 100, each = 400): Run[] {
  const rng = createRng(seed);
  return Array.from({ length: runs }, () => {
    let [n, sum, squares] = [0, 0, 0];
    const times = same ? threads : 1;
    for (let i = 0; i < (same ? each : each * threads); i++) {
      const x = Math.exp(-0.05) * Math.max(100 * Math.exp(0.03 + 0.2 * rng.normal()) - 100, 0);
      n += times;
      sum += times * x;
      squares += times * x * x;
    }
    const mean = sum / n;
    const half = 1.96 * Math.sqrt((squares - n * mean * mean) / (n - 1) / n);
    return { mean, half, held: Math.abs(mean - CALL) < half };
  });
}

export interface Arrival {
  x: number;
  before: number;
  mean: number;
  /** what the sum of squares grows by */
  piece: number;
}

/** Welford's rule, one number at a time. */
export function welford(xs: number[]): Arrival[] {
  let mean = 0;
  return xs.map((x, i) => {
    const before = i ? mean : x;
    mean += (x - mean) / (i + 1);
    return { x, before, mean, piece: (x - before) * (x - mean) };
  });
}

export const FIRST_ELEVEN = [7, 12, 9, 14, 6, 11, 8, 13, 10, 5, 15];

export interface Draw {
  thread: number;
  /** when the thread asks for a number, when it begins to work on it, and when it has it */
  ask: number;
  from: number;
  to: number;
  /** position in the list of random numbers that this draw received */
  value: number;
  /** drawn by the other thread as well */
  twice: boolean;
}

export const EACH = 16;
export type Guard = "none" | "lock" | "own";

/** Two threads that draw numbers and use them. A draw reads the state, works on it and writes it back. */
export function race(guard: Guard, seed: number): { draws: Draw[]; end: number } {
  const rng = createRng(seed);
  const gaps = Array.from({ length: 2 * EACH }, () => 0.1 + 0.8 * rng.uniform());
  const draws: Draw[] = [];
  const clock = [0, 0.4];
  const count = [0, 0];
  const writes: { at: number; value: number }[] = [];
  let free = 0;
  while (count[0] < EACH || count[1] < EACH) {
    const thread = count[1] >= EACH || (count[0] < EACH && clock[0] <= clock[1]) ? 0 : 1;
    const ask = clock[thread];
    const from = guard === "lock" ? Math.max(ask, free) : ask;
    const to = from + 1;
    free = to;
    // The state that is visible at the time of reading: the last one written before.
    const seen = writes.filter((w) => w.at <= from + 1e-9).reduce((a, w) => (w.at >= a.at ? w : a), { at: -1, value: 0 }).value;
    const value = guard === "own" ? thread * 100 + count[thread] : seen;
    writes.push({ at: to, value: value + 1 });
    draws.push({ thread, ask, from, to, value, twice: false });
    clock[thread] = to + gaps[2 * count[thread] + thread];
    count[thread]++;
  }
  const seenBy = new Map<number, number>();
  for (const d of draws) seenBy.set(d.value, (seenBy.get(d.value) ?? 0) + 1);
  for (const d of draws) d.twice = seenBy.get(d.value)! > 1;
  return { draws, end: Math.max(...draws.map((d) => d.to)) };
}

/** Different numbers among the draws that are finished at a time. */
export const different = (draws: Draw[], at: number) => new Set(draws.filter((d) => d.to <= at + 1e-9).map((d) => d.value)).size;
