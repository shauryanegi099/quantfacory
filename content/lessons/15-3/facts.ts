import type { Fact } from "@/lib/lesson-types";
import { blackScholes } from "@/lib/quant/options";
import { normInv } from "@/lib/quant/normal";
import { createRng } from "@/lib/quant/rng";
import { mean, std, variance } from "@/lib/quant/stats";
import { call, D, explained, gaps, mirrored, plotOf, PLOTS, PRICE, SPREAD, table } from "./maths";

/** A second way to the same points: the digits as text, read backwards. */
const backwards = (i: number, base: number) => {
  const digits = [...i.toString(base)].reverse();
  return digits.reduce((sum, d, k) => sum + parseInt(d, 36) / base ** (k + 1), 0);
};
const priceOf = (n: number) => {
  let sum = 0;
  for (let i = 1; i <= n; i++) sum += Math.max(100 * Math.exp(0.03 + 0.2 * normInv(backwards(i, 2))) - 100, 0);
  return (Math.exp(-0.05) * sum) / n;
};
const emptyOf = (points: [number, number][]) => PLOTS - new Set(points.map(([x, y]) => plotOf(x, y))).size;
const rng = createRng(153);
const thrown = Array.from({ length: 4000 }, () => emptyOf(Array.from({ length: 72 }, () => [rng.uniform(), rng.uniform()])));
const rows = (a: number, b: number, from: number) => emptyOf(Array.from({ length: 72 }, (_, i) => [mirrored(from + i, a), mirrored(from + i, b)]));

/** Share of the average's variance that the end and the middle explain, from simulated paths and a regression on the two. */
const decided = (() => {
  const n = 40_000;
  const steps = Array.from({ length: n }, () => {
    const w = new Float64Array(13);
    for (let k = 1; k <= 12; k++) w[k] = w[k - 1] + rng.normal() / Math.sqrt(12);
    return w;
  });
  const average = Float64Array.from(steps, (w) => w.reduce((a, b) => a + b, 0) / 12);
  const [a, b] = [Float64Array.from(steps, (w) => w[12]), Float64Array.from(steps, (w) => w[6] - w[12] / 2)];
  const part = (x: Float64Array) => {
    const cov = mean(x.map((v, i) => v * average[i])) - mean(x) * mean(average);
    return (cov * cov) / (variance(x) * variance(average));
  };
  return 100 * (part(a) + part(b));
})();
const even = (n: number) => gaps(Float64Array.from({ length: n }, (_, i) => mirrored(i + 1, 2)), new Float64Array(0)).largest;
const put = (n: number) => mean(Float64Array.from({ length: n }, (_, i) => D * Math.max(100 - 100 * Math.exp(0.03 + 0.2 * normInv(mirrored(i + 1, 2))), 0)));
const first1024 = Float64Array.from({ length: 1024 }, (_, i) => call(mirrored(i + 1, 2)));
const shifts = Float64Array.from({ length: 400 }, () => {
  const by = rng.uniform();
  let sum = 0;
  for (let i = 1; i <= 1024; i++) sum += call((mirrored(i, 2) + by) % 1);
  return sum / 1024;
});
const weeds = Float64Array.from({ length: 20_000 }, () => mean(Float64Array.from({ length: 16 }, () => (rng.uniform() < 0.5 ? 30 : 10))));

export const facts: Fact[] = [
  ["guess: seed-for-every-plot", mean(thrown), 26, 0.4],
  ["guess: even-points", Math.abs(priceOf(1024) - blackScholes({ S: 100, K: 100, r: 0.05, sigma: 0.2, T: 1 })), 0.05, 0.003],
  ["guess: first-number-decides", decided, 95, 0.7],
  ["chance that a plot is missed", (71 / 72) ** 72, 0.37, 0.005],
  ["empty plots, bases 2 and 3", rows(2, 3, 1), 0, 1e-9],
  ["empty plots, bases 2 and 3, later in the row", rows(2, 3, 500), 0, 1e-9],
  ["empty plots, bases 29 and 31", rows(29, 31, 1), 49, 1e-9],
  ["typical random error, 1,024 paths", SPREAD / 32, 0.46, 0.001],
  ["even price, 1,024 points", priceOf(1024), 10.4, 0.002],
  ["even error, 1,024 against 16,384", (PRICE - priceOf(1024)) / (PRICE - priceOf(16_384)), 13, 0.5],
  ["usual range from the even points", (1.96 * std(first1024)) / 32, 0.89, 0.005],
  ["17 times the error", 0.89 / 0.052, 17, 0.2],
  ["spread of one shift", std(shifts), 0.036, 0.003],
  ["range from 16 shifts, most sets", (2.131 * std(shifts)) / 4, 0.018, 0.0016],
  ["random range against that", 0.224 / 0.018, 12, 0.5],
  ["random error against that of 16 shifts", SPREAD / 128 / (0.036 / 4), 13, 0.3],
  ["range from 16,384 random paths", (1.96 * SPREAD) / 128, 0.225, 0.001],
  ["weeds: spread of the average of 16 random spots", std(weeds), 2.5, 0.05],
  ["weeds: spread of the count in the shade", Math.sqrt(16 * 0.25), 2, 1e-9],
  ["largest gap, 1,024 even points", 1024 * even(1024), 1, 1e-9],
  ["largest gap, 1,000 even points", even(1000), 0.00245, 0.00001],
  ["put: the way from top to bottom", 100 * Math.exp(-0.05), 95.12, 0.005],
  ["put: bound with 1,024 points", 95.12 * even(1024), 0.093, 0.0005],
  ["put: error with 1,024 points", Math.abs(put(1024) - 5.5735), 0.02, 0.0005],
  ["put: spread bound against error", (95.12 * even(1024)) / Math.abs(put(1024) - 5.5735), 4.6, 0.1],
  ["steps: first two numbers", 100 * explained(table("steps"))[2], 41, 0.3],
  ["end first: first number", 100 * explained(table("bridge"))[1], 78, 0.3],
  ["two of twelve", 200 / 12, 17, 0.4],
  ["smallest n after which (ln n)^12 / n falls, in thousands", Math.exp(12) / 1000, 163, 0.3],
  ["(ln n)^12 / n for a million points, in millions", Math.log(1e6) ** 12 / 1e6 / 1e6, 48, 0.5],
  ["problem 1: 5 in base 2", backwards(5, 2), 5 / 8, 1e-12],
  ["problem 1: 6 in base 2", backwards(6, 2), 3 / 8, 1e-12],
  ["problem 1: 5 in base 3", backwards(5, 3), 7 / 9, 1e-12],
  ["problem 2: spread of the eight", std([4.12, 4.05, 4.09, 4.16, 4.1, 4.07, 4.13, 4.08]), 0.0355, 0.0001],
  ["problem 2: average", mean([4.12, 4.05, 4.09, 4.16, 4.1, 4.07, 4.13, 4.08]), 4.1, 1e-9],
  ["problem 2: half-width", (2.365 * 0.0355) / Math.sqrt(8), 0.03, 0.0005],
  ["problem 2: random, 4,096 paths", (1.96 * 6) / 64, 0.18, 0.005],
  ["continuous average: end", 0.25 / (1 / 3), 0.75, 1e-9],
  ["continuous average: end and middle", (0.25 + 1 / 16) / (1 / 3), 15 / 16, 1e-9],
];
