/** Numbers for lesson 3.6, used by the animations and by facts.ts. */
import { normCdf } from "@/lib/quant/normal";
import type { Rng } from "@/lib/quant/rng";
import { mean } from "@/lib/quant/stats";

/** A series with average 0 and spread 1 in which each day keeps the share phi of the day before. */
export function linked(rng: Rng, n: number, phi: number): Float64Array {
  const x = new Float64Array(n);
  const fresh = Math.sqrt(1 - phi * phi);
  x[0] = rng.normal();
  for (let i = 1; i < n; i++) x[i] = phi * x[i - 1] + fresh * rng.normal();
  return x;
}

/** Exact variance of the average of n such days, divided by what the ordinary formula says. */
export function inflation(phi: number, n: number): number {
  let s = 1;
  for (let l = 1; l < n; l++) s += 2 * (1 - l / n) * phi ** l;
  return s;
}

/** How often the ordinary 95% range holds the truth, with the spread estimated from the same days. */
export function coverage(phi: number, n: number): number {
  const f = inflation(phi, n);
  const s2 = (n / (n - 1)) * (1 - f / n);
  return 2 * normCdf(1.96 * Math.sqrt(s2 / f)) - 1;
}

/** Sums of products of deviations from the average, `lag` days apart, for lags 0 to most. */
export function products(x: Float64Array, most: number): Float64Array {
  const m = mean(x);
  const e = x.map((v) => v - m);
  const out = new Float64Array(most + 1);
  for (let l = 0; l <= most; l++) {
    let s = 0;
    for (let i = l; i < e.length; i++) s += e[i] * e[i - l];
    out[l] = s;
  }
  return out;
}

/** Total of the square of products out to lag L, with equal or with falling weights. */
export function square(p: ArrayLike<number>, L: number, falling: boolean): number {
  let s = p[0];
  for (let l = 1; l <= L; l++) s += 2 * (falling ? 1 - l / (L + 1) : 1) * p[l];
  return s;
}

/** Share of the variance of an average of n equal shares that comes from the market. */
export const marketShare = (beta: number, market: number, own: number, n: number) => (beta * market) ** 2 / ((beta * market) ** 2 + own ** 2 / n);

/** Slope and start of the least-squares line, with the sum of squared deviations of x. */
export function line(x: number[], y: number[]) {
  const [mx, my] = [mean(x), mean(y)];
  const xx = x.reduce((s, v) => s + (v - mx) ** 2, 0);
  const slope = x.reduce((s, v, i) => s + (v - mx) * (y[i] - my), 0) / xx;
  return { slope, start: my - slope * mx, xx };
}
