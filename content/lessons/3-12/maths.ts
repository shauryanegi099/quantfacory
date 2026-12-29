import { createRng } from "@/lib/quant/rng";

export const SHARES = 50;
export const MOST = 55;
const MARKET = 15;

/** Place k of a sequence that fills 0 to 1 evenly, so that any number of shares is a fair mix. */
const spread = (k: number, step: number) => (k * step) % 1;
const beta = (k: number) => 0.5 + spread(k + 1, 0.6180339887);
const own = (k: number) => 20 + 20 * spread(k + 1, 0.7548776662);

/** The true covariance table of p made-up shares, in percent squared per year: one market move, and luck of each share alone. */
export const truth = (p: number): number[][] =>
  Array.from({ length: p }, (_, i) => Array.from({ length: p }, (_, j) => MARKET ** 2 * beta(i) * beta(j) + (i === j ? own(i) ** 2 : 0)));

/** Days of returns of MOST shares, scaled to a year. */
export function returns(days: number, seed: number): Float64Array[] {
  const rng = createRng(seed);
  return Array.from({ length: days }, () => {
    const market = MARKET * rng.normal();
    return Float64Array.from({ length: MOST }, (_, k) => beta(k) * market + own(k) * rng.normal());
  });
}

/** Leading p by p block of a table. */
export const block = (table: number[][], p: number) => table.slice(0, p).map((row) => row.slice(0, p));

/** Solve table · x = 1 for a positive definite table, by Cholesky, and scale x to a sum of 1. */
export function safest(table: number[][]): Float64Array {
  const p = table.length;
  const l = table.map(() => new Float64Array(p));
  for (let i = 0; i < p; i++)
    for (let j = 0; j <= i; j++) {
      let s = table[i][j];
      for (let k = 0; k < j; k++) s -= l[i][k] * l[j][k];
      l[i][j] = i === j ? Math.sqrt(Math.max(s, 1e-12)) : s / l[j][j];
    }
  const x = new Float64Array(p).fill(1);
  for (let i = 0; i < p; i++) {
    for (let k = 0; k < i; k++) x[i] -= l[i][k] * x[k];
    x[i] /= l[i][i];
  }
  for (let i = p - 1; i >= 0; i--) {
    for (let k = i + 1; k < p; k++) x[i] -= l[k][i] * x[k];
    x[i] /= l[i][i];
  }
  const total = x.reduce((s, v) => s + v, 0);
  return x.map((v) => v / total);
}

/** Volatility of a mix under a table. */
export function volatility(weights: ArrayLike<number>, table: number[][]): number {
  let s = 0;
  for (let i = 0; i < weights.length; i++) for (let j = 0; j < weights.length; j++) s += weights[i] * weights[j] * table[i][j];
  return Math.sqrt(s);
}

export const average = (table: number[][]) => table.reduce((s, row, i) => s + row[i], 0) / table.length;
/** Sum of the squares of all entries. */
export const squares = (table: number[][]) => table.reduce((s, row) => s + row.reduce((q, v) => q + v * v, 0), 0);
export const shrink = (table: number[][], delta: number, m = average(table)) => table.map((row, i) => row.map((v, j) => (1 - delta) * v + (i === j ? delta * m : 0)));

/** For normal returns: the average squared error of the estimate (luck), and the squared distance of the true table from the plain one (difference). */
export function parts(p: number, days: number) {
  const table = truth(p);
  const m = average(table);
  const luck = (squares(table) + (p * m) ** 2) / (days - 1);
  const difference = squares(table) - p * m * m;
  return { luck, difference, best: luck / (luck + difference) };
}

/** What the safest mix from n normal days promises, and what it does, as a multiple of the lowest possible volatility. */
export const promiseFactor = (p: number, n: number) => Math.sqrt((n - p) / (n - 1));
export const realFactor = (p: number, n: number) => Math.sqrt((n - 2) / (n - p - 1));
