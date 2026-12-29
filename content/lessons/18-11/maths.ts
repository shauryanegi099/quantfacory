import { normCdf, normPdf } from "@/lib/quant/normal";
import { createRng } from "@/lib/quant/rng";

export type Kind = "fat" | "bell";
/** All losses here have an average of 0 and a standard deviation of 1. One unit is 10,000. */
const root2 = Math.SQRT2;
const t4Beyond = (x: number) => {
  const w = 1 + (x * x) / 4;
  return 0.5 - 0.375 * (x / Math.sqrt(w)) * (1 - (x * x) / w / 12);
};
/** Chance of a loss beyond x. Fat tails: Student t with 4 degrees of freedom, scaled. */
export const beyond = (kind: Kind, x: number) => (kind === "fat" ? t4Beyond(x * root2) : normCdf(-x));
/** How much further a loss goes on average, once it is beyond u. */
export function meanExcess(kind: Kind, u: number): number {
  if (kind === "bell") return normPdf(u) / normCdf(-u) - u;
  const x = u * root2;
  const density = 0.375 * (1 + (x * x) / 4) ** -2.5;
  return ((density * (4 + x * x)) / 3 / t4Beyond(x) - x) / root2;
}
/** Generalised Pareto: chance that an excess is larger than y. */
export const pareto = (y: number, xi: number, beta: number) => (Math.abs(xi) < 1e-9 ? Math.exp(-y / beta) : Math.max(0, 1 + (xi * y) / beta) ** (-1 / xi));
/** The loss that the student-t days pass with the chance p. */
export function fatInv(p: number): number {
  const a = Math.sqrt(4 * p * (1 - p));
  return Math.sign(0.5 - p) * 2 * Math.sqrt(Math.cos(Math.acos(a) / 3) / a - 1) / root2;
}

/** Best shape and scale for a list of excesses: search over c = xi / beta. */
export function fitTail(y: ArrayLike<number>): { xi: number; beta: number } {
  const m = y.length;
  let mean = 0;
  let top = 0;
  for (let i = 0; i < m; i++) {
    mean += y[i] / m;
    top = Math.max(top, y[i]);
  }
  const at = (c: number) => {
    let xi = 0;
    for (let i = 0; i < m; i++) xi += Math.log1p(c * y[i]) / m;
    return { xi, beta: xi / c, cost: Math.log(xi / c) + xi };
  };
  let best = at(0.001 / mean);
  for (let k = 0; k < 24; k++) {
    const lower = at((-0.9 * 0.001 ** (k / 23)) / top);
    if (lower.cost < best.cost) best = lower;
  }
  for (let k = 0; k < 60; k++) {
    const upper = at((0.001 * 30000 ** (k / 59)) / mean);
    if (upper.cost < best.cost) best = upper;
  }
  return { xi: best.xi, beta: best.beta };
}
/** Loss that is passed with the chance p on a day. */
export const farLoss = (p: number, share: number, u: number, xi: number, beta: number) =>
  u + (Math.abs(xi) < 1e-9 ? beta * Math.log(share / p) : (beta / xi) * ((p / share) ** -xi - 1));

export const DAYS = 2500;
/** The largest losses of ten years, largest first. Only these are drawn, from the exact law of the top of a sorted list. */
export function topLosses(count: number, seed: number): Float64Array {
  const rng = createRng(seed);
  const sums = new Float64Array(count);
  let s = 0;
  for (let i = 0; i < count; i++) sums[i] = s -= Math.log(1 - rng.uniform());
  const rest = DAYS + 1 - count;
  const all = s + rest + Math.sqrt(rest) * rng.normal();
  return sums.map((v) => fatInv(v / all));
}
export interface Record { u: number; xi: number; beta: number; far: number; top: Float64Array }
export function tenYears(share: number, records: number, seed: number): Record[] {
  const m = Math.round(share * DAYS);
  return Array.from({ length: records }, (_, r) => {
    const top = topLosses(501, seed * 1000 + r);
    const u = top[m];
    const { xi, beta } = fitTail(top.subarray(0, m).map((v) => v - u));
    return { u, xi, beta, far: farLoss(1e-4, share, u, xi, beta), top: top.slice(0, m) };
  });
}

/** The book: 1,000,000 in share A, −800,000 in share B, moves in percent. Losses in thousands. */
export const CAPITAL = 20;
export const bookLoss = (a: number, b: number, options: boolean) => -10 * a + 8 * b + (options ? 2 * (a * a - 1) : 0);
/** Move of B that brings the loss to the capital, given the move of A. */
export const edgeB = (a: number, options: boolean) => (CAPITAL + 10 * a - (options ? 2 * (a * a - 1) : 0)) / 8;
export const distance = (a: number, b: number, rho: number) => Math.sqrt((a * a - 2 * rho * a * b + b * b) / (1 - rho * rho));
/** The most likely move that costs the capital. */
export function breaking(rho: number, options: boolean): { a: number; b: number; distance: number } {
  let best = { a: 0, b: 0, distance: Infinity };
  for (let step = 0.02, from = -8, to = 8; step > 1e-6; step /= 20) {
    for (let a = from; a <= to; a += step) {
      const d = distance(a, edgeB(a, options), rho);
      if (d < best.distance) best = { a, b: edgeB(a, options), distance: d };
    }
    [from, to] = [best.a - 2 * step, best.a + 2 * step];
  }
  return best;
}
