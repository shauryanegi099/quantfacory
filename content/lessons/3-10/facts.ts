import type { Fact } from "@/lib/lesson-types";
import { createRng } from "@/lib/quant/rng";
import { normCdf } from "@/lib/quant/normal";
import { changes, comeback, gap, LEARN, market, ONE_SERIES, quantile, regress, series, twoStep, TWO_STEP } from "./maths";

const share = (values: number[], test: (v: number) => boolean) => (100 * values.filter(test).length) / values.length;
const rng = createRng(77);
const many = (count: number, make: () => number) => Array.from({ length: count }, make);
const strangers = (days: number, count: number) => many(count, () => Math.abs(regress(series(rng, days, 1), series(rng, days, 1)).ratio));
const year = strangers(250, 6000);
const four = strangers(1000, 1500);
const single = many(16000, () => comeback(series(rng, 250, 1)).ratio);
const pairs = many(12000, () => twoStep(series(rng, 250, 1), series(rng, 250, 1)));
const bare = many(16000, () => comeback(series(rng, 250, 1), false).ratio);
/** Dickey-Fuller ratio with a constant and a trend: take a straight line out of both sides first. */
const trended = (x: Float64Array) => {
  const n = x.length - 1;
  const flat = (v: Float64Array) => {
    const mean = v.reduce((s, z) => s + z, 0) / n;
    const b = v.reduce((s, z, t) => s + z * (t - (n - 1) / 2), 0) / ((n * (n * n - 1)) / 12);
    return v.map((z, t) => z - mean - b * (t - (n - 1) / 2));
  };
  const [l, d] = [flat(x.slice(0, n)), flat(changes(x))];
  const dot = (a: Float64Array, b: Float64Array) => a.reduce((s, v, i) => s + v * b[i], 0);
  const pull = dot(l, d) / dot(l, l);
  return pull / Math.sqrt((dot(d, d) - pull * dot(l, d)) / (n - 3) / dot(l, l));
};
const sloped = many(16000, () => trended(series(rng, 250, 1)));
const slow = many(6000, () => comeback(series(rng, 250, 0.97)).ratio);
const tied = many(3000, () => {
  const x = series(rng, 250, 1);
  const u = series(rng, 250, 0.9);
  return twoStep(x.map((v, i) => 0.8 * v + u[i]), x);
});

const spread = (g: Float64Array) => Math.sqrt(g.reduce((s, v) => s + v * v, 0) / g.length);
const growth = ({ paths, best: [i, j] }: ReturnType<typeof market>) => {
  const g = gap(paths[i], paths[j], regress(paths[i], paths[j], LEARN));
  return spread(g.slice(LEARN)) / spread(g.slice(0, LEARN));
};
const markets = Array.from({ length: 400 }, (_, i) => market(5000 + i, false));
const counts = markets.map((m) => m.found.length);
const shown = market(7, false);
const real = market(4, true);

const first = createRng(9);
const x9 = series(first, 250, 1);
const y9 = series(first, 250, 1);
const power = share(tied, (v) => v < TWO_STEP) / 100;
const chance = (3 * 0.88) / (3 * 0.88 + 0.05 * 187);
const closes = 10_000 * 0.03 * (1 - 0.9 ** 10);

export const facts: Fact[] = [
  ["guess: two-strangers", share(year, (v) => v > 1.96), 85, 1.5],
  ["guess: a-table-of-its-own", share(single, (v) => v < -1.645), 46, 1.5],
  ["guess: many-pairs", 0.05 * 190, 9.5, 1e-9],
  ["pairs found by simulation", counts.reduce((a, b) => a + b, 0) / counts.length, 9.5, 1],
  ["found: low end", quantile(counts, 0.1), 3, 1],
  ["found: high end", quantile(counts, 0.9), 19, 2],
  ["four years", share(four, (v) => v > 1.96), 93, 2],
  ["typical t doubles", quantile(four, 0.5) / quantile(year, 0.5), 2, 0.2],
  ["shown pair, R²", 100 * regress(y9, x9).r2, 66, 0.5],
  ["shown pair, t", regress(y9, x9).ratio, 22, 0.5],
  ["shown pair, changes", regress(changes(y9), changes(x9)).ratio, 0, 0.05],
  ["one-series limit", quantile(single, 0.05), ONE_SERIES, 0.05],
  ["limit without a constant", quantile(bare, 0.05), -1.94, 0.05],
  ["limit with a trend", quantile(sloped, 0.05), -3.43, 0.05],
  ["typical t", quantile(year, 0.5), 7, 0.3],
  ["two-step limit", quantile(pairs, 0.05), TWO_STEP, 0.06],
  ["average ratio", single.reduce((a, b) => a + b, 0) / single.length, -1.53, 0.03],
  ["power at 0.97", share(slow, (v) => v < ONE_SERIES), 21, 2],
  ["negative with a constant", share(many(8000, () => comeback(series(rng, 250, 1)).pull), (v) => v < 0), 96, 1],
  ["unrelated pairs expected", 0.05 * 187, 9.35, 1e-9],
  ["negative without a pull", 100 * (normCdf(1) - normCdf(-1)), 68.3, 0.05],
  ["luck at −2.9, normal", 100 * normCdf(-2.9), 0.2, 0.05],
  ["luck at −2.9, one series", share(single, (v) => v < -2.9), 4.8, 0.6],
  ["luck at −2.9, two steps", share(pairs, (v) => v < -2.9), 14, 1],
  ["the best of 190: spread more than doubles", (100 * markets.filter((m) => growth(m) > 2).length) / markets.length, 89, 4],
  ["shown market: found", shown.found.length, 10, 0],
  ["shown market: ratio", shown.ratios[shown.best[0]][shown.best[1]], -4.7, 0.05],
  ["shown market: spread afterwards", growth(shown), 8.2, 0.05],
  ["tied market: found", real.found.length, 10, 0],
  ["tied market: ratio", real.ratios[0][1], -6.2, 0.05],
  ["tied market: spread afterwards", growth(real), 1.2, 0.05],
  ["power at 0.9, two steps", 100 * power, 88, 3],
  ["chance that a find is real", 100 * chance, 22, 0.5],
  ["gap closes in ten days, thousands", closes, 195, 0.5],
  ["times the chance", closes * chance, 43, 0.5],
  ["ten days of a walk, thousands", 10_000 * 0.01 * Math.sqrt(10), 316, 0.5],
  ["costs, thousands", 2 * 18_000 * 0.0005, 18, 1e-9],
  ["problem 1: ratio", -0.04 / 0.015, -2.67, 0.005],
  ["problem 1: half-life", Math.log(2) / -Math.log(0.96), 17, 0.05],
  ["problem 2: pairs", (30 * 29) / 2, 435, 0],
  ["problem 2: false", 0.05 * 430, 21.5, 1e-9],
  ["problem 2: real share", (100 * 4.5) / (4.5 + 21.5), 17, 0.5],
  ["problem 2: Bonferroni", 0.05 / 435, 0.000115, 0.0000005],
];
