import type { Fact } from "@/lib/lesson-types";
import { normCdf } from "@/lib/quant/normal";
import { quantile, variance } from "@/lib/quant/stats";
import { cabins, FAST, halfLife, left, records, SLOW, spread, touched, WIDTH } from "./maths";

const cabin = (hours: number) => 20 - 8 * left(0.5, hours);
const hold = 44 / 252;
const net = (pull: number) => 1 - left(pull, hold) - 44 * 0.0024;
const risk = (pull: number) => spread(pull, WIDTH * Math.sqrt(2 * pull), hold);

const walks = records(0, 1, 77, 12_000).map((r) => r.pull);
const oneYear = records(8, 1, 78, 20_000).map((r) => r.pull);
const fiveYears = records(8, 5, 79, 1500).map((r) => r.pull);
const average = (x: number[]) => x.reduce((a, b) => a + b, 0) / x.length;
const late = cabins(0.5, 1, 12, 5, 20_000).map((x) => x[240]);

/** Exact: from two standard deviations, the time by which half of the paths have touched the level. */
let [low, high] = [0, 1];
for (let i = 0; i < 60; i++) {
  const mid = (low + high) / 2;
  if (touched(2, 8, mid) < 0.5) low = mid;
  else high = mid;
}

export const facts: Fact[] = [
  ["guess: mean-reversion", cabin(2), 17.1, 0.05],
  ["guess: same-width-other-speed", 100 * touched(2, 8, 22 / 252), 25, 0.5],
  ["guess: speed-from-one-year", 252 * halfLife(quantile(walks, 0.5)), 40, 1.5],
  // the two facts of the signature scene
  ["long-run variance of the cabin", spread(0.5, 1, 1000) ** 2, 1 / (2 * 0.5), 1e-9],
  ["long-run variance, simulated", variance(late), 1, 0.04],
  ["half-life of the cabin, hours", halfLife(0.5), 1.386, 0.001],
  ["cabin after 1 hour", cabin(1), 15.1, 0.05],
  ["cabin after 1.4 hours", cabin(Math.LN2 / 0.5), 16, 1e-9],
  ["cabin after 4 hours", cabin(4), 18.9, 0.05],
  ["cabin after 8 hours", cabin(8), 19.9, 0.05],
  ["spread after 1 hour", spread(0.5, 1, 1), 0.8, 0.006],
  ["spread after 1.4 hours", spread(0.5, 1, Math.LN2 / 0.5), 0.87, 0.005],
  ["spread after 2 hours", spread(0.5, 1, 2), 0.93, 0.005],
  ["spread after 4 hours", spread(0.5, 1, 4), 0.99, 0.005],
  ["spread with a double pull", spread(1, 1, 1000), 0.71, 0.005],
  ["share left after two hours", 100 * left(0.5, 2), 37, 0.5],
  ["half-life of the fast gap", 252 * halfLife(FAST), 22, 0.2],
  ["half-life of the slow gap", 252 * halfLife(SLOW), 175, 0.5],
  ["fast: closed within half a year", 100 * touched(2, FAST, 0.5), 97, 0.5],
  ["slow: closed within half a year", 100 * touched(2, SLOW, 0.5), 13, 0.5],
  ["slow: average gap has shrunk in half a year", 100 * (1 - left(SLOW, 0.5)), 39, 0.5],
  ["fast: average gain", 1 - left(FAST, hold), 0.75, 0.005],
  ["slow: average gain", 1 - left(SLOW, hold), 0.16, 0.005],
  ["costs of 44 days", 44 * 0.0024, 0.11, 0.005],
  ["fast: after costs", net(FAST), 0.65, 0.005],
  ["slow: after costs", net(SLOW), 0.05, 0.005],
  ["fast: chance of a loss", 100 * normCdf(-net(FAST) / risk(FAST)), 9, 0.5],
  ["slow: chance of a loss", 100 * normCdf(-net(SLOW) / risk(SLOW)), 42, 0.5],
  ["one year, no pull: as fast as 22 days", (100 * walks.filter((v) => v >= 8).length) / walks.length, 21, 1.5],
  ["one year, true speed 8: average estimate", average(oneYear), 12.5, 0.4],
  ["one year, true speed 8: middle half-life", 252 * halfLife(quantile(oneYear, 0.5)), 15, 0.7],
  ["one year: 5% quantile of the half-life", 252 * halfLife(quantile(oneYear, 0.95)), 7.3, 0.2],
  ["one year: 95% quantile of the half-life", 252 * halfLife(quantile(oneYear, 0.05)), 34.5, 1],
  ["five years: average estimate", average(fiveYears), 8.8, 0.25],
  ["half-lives in five years", (5 * 252) / (252 * halfLife(8)), 58, 0.4],
  ["half-lives in one year", 252 / (252 * halfLife(8)), 12, 0.6],
  ["standard error in one year", Math.sqrt(16), 4, 1e-9],
  ["standard error in ten years", Math.sqrt(1.6), 1.3, 0.05],
  ["time until half have touched, days", 252 * low, 36, 0.3],
  ["the same in half-lives", low / halfLife(8), 1.65, 0.005],
  ["coffee: average", 20 + 70 * left(0.05, 10), 62.46, 0.005],
  ["coffee: spread", spread(0.05, 0.5, 10), 1.26, 0.005],
  ["coffee: long-run spread", spread(0.05, 0.5, 1e6), 1.58, 0.005],
  ["rate: average, percent", 2 - 1.5 * left(0.5, 1), 1.09, 0.005],
  ["rate: spread, percent", spread(0.5, 1, 1), 0.8, 0.006],
  ["rate: chance below zero", 100 * normCdf(-(2 - 1.5 * left(0.5, 1)) / spread(0.5, 1, 1)), 8.5, 0.05],
  ["rate: long run below zero", 100 * normCdf(-2), 2.3, 0.05],
];
