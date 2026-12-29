import { normCdf } from "@/lib/quant/normal";
import type { createRng } from "@/lib/quant/rng";
import { mean } from "@/lib/quant/stats";

/** The share of module 11: price 100, 5%, volatility 20%, one year. */
const [R, SIGMA] = [0.05, 0.2];
export const D = Math.exp(-R);
export const last = (z: number) => 100 * Math.exp(R - (SIGMA * SIGMA) / 2 + SIGMA * z);
export type Kind = "call80" | "call100" | "call160" | "straddle";
export const STRIKE: Record<Kind, number> = { call80: 80, call100: 100, call160: 160, straddle: 100 };
/** Discounted payoff as a function of the normal number behind it. */
export function pays(kind: Kind, z: number) {
  const gap = last(z) - STRIKE[kind];
  return D * (kind === "straddle" ? Math.abs(gap) : Math.max(gap, 0));
}
export const call = (K: number, z: number) => D * Math.max(last(z) - K, 0);
/** The normal number at which the share ends exactly at K. */
export const reach = (K: number) => (Math.log(K / 100) - R + (SIGMA * SIGMA) / 2) / SIGMA;

const [EDGE, CELLS] = [9, 7200];
/** Average of f over the standard normal law, on a fine grid. */
export function over(f: (z: number) => number) {
  const h = (2 * EDGE) / CELLS;
  let sum = 0;
  for (let i = 0; i <= CELLS; i++) {
    const z = -EDGE + i * h;
    sum += (f(z) * Math.exp(-0.5 * z * z) * h) / Math.sqrt(2 * Math.PI);
  }
  return sum;
}
export function moments(kind: Kind) {
  const m = over((z) => pays(kind, z));
  const variance = over((z) => pays(kind, z) ** 2) - m * m;
  const both = over((z) => pays(kind, z) * pays(kind, -z)) - m * m;
  return { mean: m, sd: Math.sqrt(variance), rho: both / variance };
}

/** Average of e^(a z) over the part of the bell above k. */
const part = (a: number, k: number) => Math.exp((a * a) / 2) * normCdf(a - k);
export function farPrice(K: number) {
  const [k, c] = [reach(K), 100 * Math.exp(R - (SIGMA * SIGMA) / 2)];
  return D * (c * part(SIGMA, k) - K * part(0, k));
}
/** Variance of one weighted payoff if the bell is moved by `shift`. */
export function varianceAt(K: number, shift: number) {
  const [k, c] = [reach(K), 100 * Math.exp(R - (SIGMA * SIGMA) / 2)];
  const second = c * c * part(2 * SIGMA - shift, k) - 2 * K * c * part(SIGMA - shift, k) + K * K * part(-shift, k);
  return D * D * Math.exp((shift * shift) / 2) * second - farPrice(K) ** 2;
}
/** How many times fewer paths the moved bell needs for the same range. */
export const saving = (K: number, shift: number) => varianceAt(K, 0) / varianceAt(K, shift);
export const weight = (z: number, shift: number) => Math.exp(-shift * z + (shift * shift) / 2);

/** Five farms of a made-up valley: sheep, and kilograms of wool. */
export const FIVE = { sheep: [50, 90, 70, 100, 40], wool: [160, 265, 215, 300, 110] };
export const KNOWN = 60;
export function line(x: ArrayLike<number>, y: ArrayLike<number>) {
  const [mx, my] = [mean(x), mean(y)];
  let [xy, xx] = [0, 0];
  for (let i = 0; i < x.length; i++) {
    xy += (x[i] - mx) * (y[i] - my);
    xx += (x[i] - mx) ** 2;
  }
  return { mx, my, slope: xy / xx };
}
export const [SHEEP_SD, WOOL, WOOL_SD] = [18, 180, 55];
/** Four hundred farms with exactly these averages and spreads, and exactly this correlation. */
export function valley(rng: ReturnType<typeof createRng>, rho: number, n = 400) {
  // No farm is more than three spreads away from the average
  const draw = (): number => {
    const z = rng.normal();
    return Math.abs(z) < 3 ? z : draw();
  };
  const a = Float64Array.from({ length: n }, draw);
  const e = Float64Array.from({ length: n }, draw);
  const tidy = (v: Float64Array) => {
    const m = mean(v);
    const s = Math.sqrt(mean(v.map((x) => (x - m) ** 2)));
    return v.map((x) => (x - m) / s);
  };
  const x = tidy(a);
  const overlap = mean(x.map((v, i) => v * e[i]));
  const rest = tidy(e.map((v, i) => v - overlap * x[i]));
  return { sheep: x.map((v) => KNOWN + SHEEP_SD * v), wool: x.map((v, i) => WOOL + WOOL_SD * (rho * v + Math.sqrt(1 - rho * rho) * rest[i])) };
}
