import { normInv } from "@/lib/quant/normal";

/** The counter i, written in the base and mirrored at the point. */
export function mirrored(i: number, base: number) {
  let [top, size] = [0, 1];
  while (i > 0) {
    top = top * base + (i % base);
    i = Math.floor(i / base);
    size *= base;
  }
  return top / size;
}

export const [ACROSS, UP] = [8, 9];
export const PLOTS = ACROSS * UP;
/** The plot of a point, for a square that is cut into 8 x 9 plots. */
export const plotOf = (x: number, y: number) => Math.min(ACROSS - 1, Math.floor(x * ACROSS + 1e-9)) * UP + Math.min(UP - 1, Math.floor(y * UP + 1e-9));

export const D = Math.exp(-0.05);
export const PRICE = 10.4506;
export const SPREAD = 14.72;
/** Discounted payoff of the call of module 11 as a function of a share u between 0 and 1. */
export const call = (u: number) => (u <= 0 ? 0 : D * Math.max(100 * Math.exp(0.03 + 0.2 * normInv(Math.min(u, 1 - 1e-15))) - 100, 0));

/** Share of the points below u, minus u, on a grid, and the largest gap (star discrepancy). */
export function gaps(points: Float64Array, us: Float64Array) {
  const sorted = points.slice().sort();
  const n = sorted.length;
  let largest = 0;
  for (let i = 0; i < n; i++) largest = Math.max(largest, (i + 1) / n - sorted[i], sorted[i] - i / n);
  let i = 0;
  const gap = us.map((u) => {
    while (i < n && sorted[i] <= u) i++;
    return i / n - u;
  });
  return { gap, largest };
}

/** Row k: how the noise at month k is made from the normal numbers. */
export function table(order: string, m = 12): Float64Array[] {
  if (order === "steps") return Array.from({ length: m }, (_, k) => Float64Array.from({ length: m }, (_, j) => (j <= k ? 1 / Math.sqrt(m) : 0)));
  const rows = Array.from({ length: m + 1 }, () => new Float64Array(m));
  rows[m][0] = 1;
  let used = 1;
  const open: [number, number][] = [[0, m]];
  while (open.length) {
    const [a, b] = open.shift()!;
    if (b - a < 2) continue;
    const c = Math.floor((a + b) / 2);
    const w = (c - a) / (b - a);
    for (let j = 0; j < m; j++) rows[c][j] = (1 - w) * rows[a][j] + w * rows[b][j];
    rows[c][used++] = Math.sqrt((w * (1 - w) * (b - a)) / m);
    open.push([a, c], [c, b]);
  }
  return rows.slice(1);
}
/** Share of the variance of the average over all months that the first k numbers explain, for k = 0 … m. */
export function explained(rows: Float64Array[]) {
  const m = rows.length;
  const loads = Array.from({ length: m }, (_, j) => (rows.reduce((s, r) => s + r[j], 0) / m) ** 2);
  const all = loads.reduce((a, b) => a + b, 0);
  const out = [0];
  for (const l of loads) out.push(out[out.length - 1] + l / all);
  return out;
}
