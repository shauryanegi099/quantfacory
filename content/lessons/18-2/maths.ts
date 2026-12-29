import { createRng } from "@/lib/quant/rng";

/** Solve table · x = b for a symmetric positive definite table, by Cholesky. */
export function solve(table: number[][], b: ArrayLike<number>): number[] {
  const n = table.length;
  const l = table.map(() => new Float64Array(n));
  for (let i = 0; i < n; i++)
    for (let j = 0; j <= i; j++) {
      let s = table[i][j];
      for (let k = 0; k < j; k++) s -= l[i][k] * l[j][k];
      l[i][j] = i === j ? Math.sqrt(Math.max(s, 1e-14)) : s / l[j][j];
    }
  const x = Array.from(b);
  for (let i = 0; i < n; i++) {
    for (let k = 0; k < i; k++) x[i] -= l[i][k] * x[k];
    x[i] /= l[i][i];
  }
  for (let i = n - 1; i >= 0; i--) {
    for (let k = i + 1; k < n; k++) x[i] -= l[k][i] * x[k];
    x[i] /= l[i][i];
  }
  return x;
}
export const dot = (a: ArrayLike<number>, b: ArrayLike<number>) => {
  let s = 0;
  for (let i = 0; i < a.length; i++) s += a[i] * b[i];
  return s;
};
export const total = (a: number[]) => a.reduce((s, v) => s + v, 0);
export const times = (table: number[][], x: ArrayLike<number>) => table.map((row) => dot(row, x));
export const volatility = (w: ArrayLike<number>, table: number[][]) => Math.sqrt(Math.max(0, dot(w, times(table, w))));
export const toTable = (sd: number[], link: number[][]) => link.map((row, i) => row.map((c, j) => c * sd[i] * sd[j]));

/** Result of a bed of tomatoes and of cabbage, and the sure rent of a bed. */
export const CROPS = { mean: [9, 6], sd: [6, 3], link: -0.5, rent: 3 };
/** Average and spread per bed when a share x of the beds has tomatoes and the others cabbage. */
export function cropMix(x: number, link = CROPS.link) {
  const [a, b] = CROPS.sd;
  return {
    mean: x * CROPS.mean[0] + (1 - x) * CROPS.mean[1],
    sd: Math.sqrt(Math.max(0, (x * a) ** 2 + ((1 - x) * b) ** 2 + 2 * link * x * (1 - x) * a * b)),
  };
}

/** Four made-up funds, in percent a year. */
export const FUNDS = ["Shares", "Bonds", "Property", "Metals"];
export const MEAN = [7, 3.5, 6.5, 4];
export const VOL = [16, 6, 14, 15];
export const CASH = 2;
export const links = (sharesProperty = 0.8) => [
  [1, 0.1, sharesProperty, 0.1],
  [0.1, 1, 0.2, 0],
  [sharesProperty, 0.2, 1, 0.1],
  [0.1, 0, 0.1, 1],
];
export const TABLE = toTable(VOL, links());

/** Weights with the lowest variance, adding up to 1. */
export function safest(table: number[][]): number[] {
  const x = solve(table, table.map(() => 1));
  const s = total(x);
  return x.map((v) => v / s);
}
/** The four numbers of the frontier: a, b, c and d = ac − b². */
export function frontierNumbers(mean: number[], table: number[][]) {
  const one = solve(table, mean.map(() => 1));
  const two = solve(table, mean);
  const [a, b, c] = [total(one), total(two), dot(mean, two)];
  return { a, b, c, d: a * c - b * b, one, two };
}
/** The mix with average m, adding up to 1, that has the lowest variance. */
export function frontierMix(m: number, mean: number[], table: number[][]): number[] {
  const { a, b, c, d, one, two } = frontierNumbers(mean, table);
  return one.map((v, i) => ((c - b * m) * v + (a * m - b) * two[i]) / d);
}
/** Table⁻¹ times the average returns above cash: the best holdings for risk aversion 1. */
export const raw = (mean: number[], table: number[][], cash: number) => solve(table, mean.map((v) => v - cash));
/** Largest average above cash for one unit of volatility. */
export const bestRatio = (mean: number[], table: number[][], cash: number) => Math.sqrt(dot(raw(mean, table, cash), mean.map((v) => v - cash)));
export const ratio = (w: number[], mean: number[], table: number[][], cash: number) => (dot(w, mean) - cash * total(w)) / volatility(w, table);

/** All ways to pick at least one of n funds. */
const groups = (n: number) => Array.from({ length: 2 ** n - 1 }, (_, k) => Array.from({ length: n }, (_, i) => i).filter((i) => ((k + 1) >> i) & 1));
const spread = (w: number[], group: number[], n: number) => {
  const all = new Array<number>(n).fill(0);
  group.forEach((g, i) => (all[g] = w[i]));
  return all;
};
const part = (table: number[][], group: number[]) => group.map((i) => group.map((j) => table[i][j]));

/** The fully invested mix with the best ratio, or null if there is none. Without short positions it is found by trying every group of funds. */
export function tangency(mean: number[], table: number[][], cash: number, noShort = false): number[] | null {
  if (!noShort) {
    const x = raw(mean, table, cash);
    const s = total(x);
    return s > 1e-9 ? x.map((v) => v / s) : null;
  }
  let best: number[] | null = null;
  for (const g of groups(mean.length)) {
    const x = raw(g.map((i) => mean[i]), part(table, g), cash);
    const s = total(x);
    if (s <= 1e-9 || x.some((v) => v < -1e-12)) continue;
    const w = spread(x.map((v) => v / s), g, mean.length);
    if (!best || ratio(w, mean, table, cash) > ratio(best, mean, table, cash)) best = w;
  }
  return best;
}
/** The mix without short positions that has average m and the lowest variance. */
export function frontierNoShort(m: number, mean: number[], table: number[][]): number[] | null {
  let best: number[] | null = null;
  for (const g of groups(mean.length)) {
    const own = g.map((i) => mean[i]);
    let w: number[];
    if (g.length === 1) {
      if (Math.abs(own[0] - m) > 1e-9) continue;
      w = [1];
    } else {
      if (own.every((v) => Math.abs(v - own[0]) < 1e-9)) continue;
      w = frontierMix(m, own, part(table, g));
    }
    if (w.some((v) => v < -1e-9)) continue;
    const all = spread(w, g, mean.length);
    if (!best || volatility(all, table) < volatility(best, table)) best = all;
  }
  return best;
}
/** The safest mix without short positions. */
export function safestNoShort(table: number[][]): number[] {
  let best: number[] = [];
  for (const g of groups(table.length)) {
    const w = safest(part(table, g));
    if (w.some((v) => v < -1e-12)) continue;
    const all = spread(w, g, table.length);
    if (!best.length || volatility(all, table) < volatility(best, table)) best = all;
  }
  return best;
}
/** Random mixes that add up to 1. With short positions they are stretched away from equal weights. */
export function randomMixes(count: number, n: number, noShort: boolean, seed: number): number[][] {
  const rng = createRng(seed);
  return Array.from({ length: count }, () => {
    const cuts = Array.from({ length: n }, () => -Math.log(1 - rng.uniform()));
    const s = total(cuts);
    return cuts.map((v) => (noShort ? v / s : 1 / n + 1.8 * (v / s - 1 / n)));
  });
}
