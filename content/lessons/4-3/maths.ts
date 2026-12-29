import type { Rng } from "@/lib/quant/rng";

export type Table = number[][];

/** One step of the whole distribution: row times table. */
export const step = (mu: number[], P: Table) => P[0].map((_, j) => mu.reduce((a, m, i) => a + m * P[i][j], 0));

/** Distributions after 0, 1, ..., n steps. */
export function follow(mu: number[], P: Table, n: number): number[][] {
  const out = [mu];
  for (let k = 0; k < n; k++) out.push(step(out[k], P));
  return out;
}

/** Next state of one walker. */
export function next(rng: Rng, row: number[]): number {
  let u = rng.uniform();
  for (let j = 0; j < row.length - 1; j++) {
    u -= row[j];
    if (u < 0) return j;
  }
  return row.length - 1;
}

/** Hill, river, barn: where a sheep goes within the next hour. */
export const FLOCK: Table = [
  [0.6, 0.3, 0.1],
  [0.2, 0.6, 0.2],
  [0.4, 0.2, 0.4],
];
export const SETTLED = [0.4, 0.4, 0.2];

/** Chance that two walkers from any two states can be sent to the same next state. */
export const meeting = (P: Table) => P[0].reduce((a, _, j) => a + Math.min(...P.map((row) => row[j])), 0);

export type Kind = "good" | "split" | "back" | "endless";
/** Four places in a ring, linked in three ways. */
export const RINGS: Record<Exclude<Kind, "endless">, Table> = {
  good: [
    [0.2, 0.5, 0, 0.3],
    [0.3, 0.2, 0.5, 0],
    [0, 0.3, 0.2, 0.5],
    [0.5, 0, 0.3, 0.2],
  ],
  split: [
    [0.7, 0.3, 0, 0],
    [0.3, 0.7, 0, 0],
    [0, 0, 0.7, 0.3],
    [0, 0, 0.3, 0.7],
  ],
  back: [
    [0, 0.5, 0, 0.5],
    [0.5, 0, 0.5, 0],
    [0, 0.5, 0, 0.5],
    [0.5, 0, 0.5, 0],
  ],
};

/** A walk without an end: stays with 1/2, moves by one with 1/4 each. Places -size ... size. */
export function endless(start: number, n: number, size: number): number[][] {
  let mu: number[] = Array.from({ length: 2 * size + 1 }, (_, i) => (i - size === start ? 1 : 0));
  const out = [mu];
  for (let k = 0; k < n; k++) {
    mu = mu.map((v, i) => 0.5 * v + 0.25 * ((mu[i - 1] ?? 0) + (mu[i + 1] ?? 0)));
    out.push(mu);
  }
  return out;
}

/** Calm and stormy days: a = chance that a storm begins, b = chance that it ends. */
export const stormShare = (a: number, b: number) => a / (a + b);
/** Standard deviation of the measured share of stormy days in a record of n days. */
export const shareError = (a: number, b: number, n: number) => {
  const pi = stormShare(a, b);
  const link = 1 - a - b;
  return Math.sqrt(((pi * (1 - pi)) / n) * ((1 + link) / (1 - link)));
};

/** Swing over the next `days`, in % , with 1% on calm and 3% on stormy days. */
export function swing(startStorm: number, days: number, a = 0.01, b = 0.05): number {
  let s = startStorm;
  let variance = 0;
  for (let n = 0; n < days; n++) {
    s = s * (1 - b) + (1 - s) * a;
    variance += 1 + 8 * s;
  }
  return Math.sqrt(variance);
}
