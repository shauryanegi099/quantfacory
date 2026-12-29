import type { Fact } from "@/lib/lesson-types";
import { normCdf, normInv, normPdf } from "@/lib/quant/normal";
import { createRng } from "@/lib/quant/rng";
import { quantile } from "@/lib/quant/stats";
import { pareto, tDensity, tTail, unitQuantile, unitTail } from "./maths";

const rng = createRng(1);
/** Many runs of n floods: the share of the largest, and whether the average came out too low. */
function floods(alpha: number, n: number, runs: number) {
  const share = new Float64Array(runs);
  let low = 0;
  for (let i = 0; i < runs; i++) {
    let [sum, max] = [0, 0];
    for (let k = 0; k < n; k++) {
      const x = pareto(rng.uniform(), alpha);
      sum += x;
      max = Math.max(max, x);
    }
    share[i] = max / sum;
    if (sum / n < alpha / (alpha - 1)) low++;
  }
  return { median: 100 * quantile(share, 0.5), low: (100 * low) / runs };
}
const people = Float64Array.from({ length: 4000 }, () => {
  const w = Array.from({ length: 100 }, () => 70 + 12 * rng.normal());
  return (100 * Math.max(...w)) / w.reduce((a, b) => a + b, 0);
});
const f15 = floods(1.5, 100, 20_000);
const f11 = floods(1.1, 100, 20_000);

const tail = (x: number) => x ** -1.5;
const P10 = 1 / 2520;
const shortfallT = (p: number, nu: number) => {
  const q = unitQuantile(p, nu) * Math.sqrt(nu / (nu - 2));
  return ((tDensity(q, nu) / p) * ((nu + q * q) / (nu - 1))) / Math.sqrt(nu / (nu - 2));
};
/** Chance that a record of n draws is broken by the next m, by simulation. */
function broken(n: number, m: number, runs: number) {
  let hits = 0;
  for (let i = 0; i < runs; i++) {
    let [past, next] = [0, 0];
    for (let k = 0; k < n; k++) past = Math.max(past, pareto(rng.uniform(), 1.5));
    for (let k = 0; k < m; k++) next = Math.max(next, pareto(rng.uniform(), 1.5));
    if (next > past) hits++;
  }
  return hits / runs;
}

export const facts: Fact[] = [
  ["guess: one-event", f15.median, 10, 0.6],
  ["guess: crash-days", 1 / (252 * unitTail(5, 4)), 3.8, 0.05],
  ["largest person's share", quantile(people, 0.5), 1.4, 0.05],
  ["runs below the average at 1.1", f11.low > 50 ? 1 : 0, 1, 0],
  ["mean of the floods at 1.1", 1.1 / 0.1, 11, 1e-9],
  ["normal: 5 sd in years", 1 / (252 * normCdf(-5)), 13_843, 1],
  ["normal: falls beyond 4 sd in 20 years", 5040 * normCdf(-4), 0.16, 0.005],
  ["Student: falls beyond 4 sd in 20 years", 5040 * unitTail(4, 4), 12, 0.2],
  ["normal: falls beyond 1.5 sd", 5040 * normCdf(-1.5), 337, 0.5],
  ["Student: falls beyond 1.5 sd", 5040 * unitTail(1.5, 4), 255, 0.5],
  ["Student: within one sd", 100 * (1 - 2 * unitTail(1, 4)), 77.0, 0.05],
  ["fourth power at 8 degrees", (3 * 64) / (6 * 4), 8, 1e-9],
  ["floods, average", 1.5 / 0.5, 3, 1e-9],
  ["floods over 10", 100 * tail(10), 3.2, 0.05],
  ["floods over 100", 100 * tail(100), 0.1, 1e-9],
  ["floods over 1000", 100 * tail(1000), 0.003, 0.0002],
  ["thin tail over 10", 100 * Math.exp(-9 / 2), 1.1, 0.05],
  ["thin tail over 100", 100 * Math.exp(-99 / 2) * 1e20, 3.2, 0.05],
  ["ten times larger", 10 ** 1.5, 31.6, 0.05],
  ["twice as large", 2 ** 1.5, 2.8, 0.05],
  ["cities over a million", 200 * 10 ** -1.1, 15.9, 0.05],
  ["cities over ten million", 200 * 100 ** -1.1, 1.3, 0.05],
  ["95% VaR, normal", 10_000 * -normInv(0.05), 16_449, 0.5],
  ["95% VaR, Student", 10_000 * unitQuantile(0.05, 4), 15_074, 0.5],
  ["99% VaR, normal", 10_000 * -normInv(0.01), 23_263, 0.5],
  ["99% VaR, Student", 10_000 * unitQuantile(0.01, 4), 26_495, 0.5],
  ["99.9% VaR, normal", 10_000 * -normInv(0.001), 30_902, 0.5],
  ["99.9% VaR, Student", 10_000 * unitQuantile(0.001, 4), 50_722, 0.5],
  ["shortfall at 99%, normal", (10_000 * normPdf(normInv(0.01))) / 0.01, 26_652, 0.5],
  ["shortfall at 99%, Student", 10_000 * shortfallT(0.01, 4), 36_915, 0.5],
  ["one day in ten years, normal", -normInv(P10), 3.35, 0.006],
  ["one day in ten years, Student", unitQuantile(P10, 4), 6.47, 0.005],
  ["position, normal", 10 / -normInv(P10), 2.98, 0.005],
  ["position, Student", 10 / unitQuantile(P10, 4), 1.55, 0.005],
  ["record broken in the next 50", broken(50, 50, 20_000), 0.5, 0.015],
  ["cost beyond the record", 3 * 40, 120, 1e-9],
  ["record broken in the next 10 after 40", broken(40, 10, 20_000), 0.2, 0.015],
  ["alpha 2.5, mean", 2.5 / 1.5, 1.667, 0.0005],
  ["alpha 2.5, variance", 2.5 / 0.5 - (2.5 / 1.5) ** 2, 2.222, 0.0005],
  ["80/20 exponent", 1 / (1 - Math.log(0.8) / Math.log(0.2)), 1.16, 0.005],
  ["top 1% at that exponent", 100 * 0.01 ** (Math.log(0.8) / Math.log(0.2)), 52.8, 0.05],
  ["top 20% at 1.5", 100 * 0.2 ** (1 / 3), 58.5, 0.05],
  ["Cauchy beyond 100", 100 * 2 * tTail(100, 1), 0.64, 0.005],
];
