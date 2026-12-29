import type { Fact } from "@/lib/lesson-types";
import { normCdf } from "@/lib/quant/normal";
import { createRng } from "@/lib/quant/rng";
import { mean, std, variance } from "@/lib/quant/stats";
import { belowStart, gapVol, mixed, products, sameWay, yearsNeeded } from "./maths";

const rng = createRng(68);
const N = 200_000;
const rows = Array.from({ length: N }, () => [rng.normal(), rng.normal()]);
const pairs = (rho: number) => rows.map(([a, b]) => [a, mixed(rho, a, b)]);
const nine = pairs(0.9);
const seven = pairs(0.7);
const eight = pairs(0.8);
const correlation = (xs: number[][]) => mean(xs.map(([a, b]) => a * b)) / (std(xs.map((r) => r[0])) * std(xs.map((r) => r[1])));

/** The balloons: pushes of the first, own gusts of the second, in metres. */
const first = [10, -5, 5, -10];
const own = [-5, 10, 5, 0];
const second = first.map((v, i) => 0.6 * v + 0.8 * own[i]);
const sum = (v: number[]) => v.reduce((a, b) => a + b, 0);

/** Two marginal bells with correlation 0.7: the chance that both are beyond a level. */
const both = (level: number) => {
  let total = 0;
  const h = 0.002;
  for (let x = level + h / 2; x < 9; x += h) total += (Math.exp((-x * x) / 2) / Math.sqrt(2 * Math.PI)) * normCdf((0.7 * x - level) / Math.sqrt(1 - 0.49)) * h;
  return total;
};
const beyond = both(3) / normCdf(-3);

/** The same, if both moves are three times as large on one day in twenty. The swing is taken over all days. */
const swing = Math.sqrt(0.95 + 0.05 * 9);
const wildDays = (0.95 * both(3 * swing) + 0.05 * both(swing)) / (0.95 * normCdf(-3 * swing) + 0.05 * normCdf(-swing));
const sizes = rows.map(() => (rng.uniform() < 0.05 ? 3 : 1));

export const facts: Fact[] = [
  ["guess: drift-against-chance", yearsNeeded(5, 20), 61.5, 0.05],
  ["chance of a loss after 61.5 years", 100 * belowStart(5, 20, 61.5), 2.5, 0.01],
  ["below the start after a year", 100 * belowStart(5, 20, 1), 40, 0.2],
  ["below the start after ten years", 100 * belowStart(5, 20, 10), 21, 0.5],
  ["years with half the swing", yearsNeeded(5, 10), 15.4, 0.05],
  ["guess: not-a-leash", 20 * std(nine.map(([a, b]) => a - b)) * 4, 35.8, 0.3],
  ["gap after a year", 100 * gapVol(0.9, 0.2, 0.2), 8.9, 0.05],
  ["gap after a year, 0.99", 100 * gapVol(0.99, 0.2, 0.2), 2.8, 0.05],
  ["gap after sixteen years, 0.99", 400 * gapVol(0.99, 0.2, 0.2), 11.3, 0.05],
  ["pulled gap", (100 * gapVol(0.9, 0.2, 0.2)) / Math.SQRT2, 6.3, 0.05],
  ["signature: sample correlation", correlation(seven), 0.7, 0.005],
  ["swing of the second path", std(seven.map((r) => r[1])), 1, 0.006],
  ["opposite days at 0.9, simulated", 100 * mean(nine.map(([a, b]) => (a * b < 0 ? 1 : 0))), 14.4, 0.3],
  ["opposite days at 0.9, exact", 100 * (1 - sameWay(0.9)), 14.4, 0.05],
  ["same direction at 0.5", sameWay(0.5), 2 / 3, 1e-9],
  ["same direction at 0.7", 100 * sameWay(0.7), 74.7, 0.05],
  ["balloon 2 after four minutes", sum(second), 8, 1e-9],
  ["balloon 1 after four minutes", sum(first), 0, 1e-9],
  ["balloon 2, last push", second[3], -6, 1e-9],
  ["breeze wins after", (10 / 3) ** 2, 11.1, 0.05],
  ["sum of products over [0, 1]", products(rng, 0.8, 200_000), 0.8, 0.012],
  ["gap volatility, planned", 100 * gapVol(), 15, 1e-9],
  ["gap volatility, simulated", 100 * std(eight.map(([a, b]) => 0.2 * a - 0.25 * b)), 15, 0.1],
  ["one month in money", (100_000 * gapVol()) / Math.sqrt(12), 4330, 1],
  ["lost in 1 year of 20", 100_000 * (1.645 * gapVol() - 0.01), 23_675, 5],
  ["best amount of B", (0.8 * 0.2) / 0.25, 0.64, 1e-9],
  ["gap volatility, best amount", 100 * gapVol(0.8, 0.2, 0.25, 0.64), 12, 1e-9],
  ["fund: error of the drift", 16 / Math.sqrt(5), 7.2, 0.05],
  ["fund: 95% range, half width", (1.96 * 16) / Math.sqrt(5), 14, 0.05],
  ["fund: years needed", (1.96 * 16) ** 2 / 64, 15.4, 0.05],
  ["one day: drift in %", 5 / 252, 0.02, 0.0005],
  ["one day: swing in %", 20 / Math.sqrt(252), 1.26, 0.001],
  ["one day: ratio", 20 / Math.sqrt(252) / (5 / 252), 63, 0.6],
  ["second beyond 3 as well", 100 * beyond, 17, 0.1],
  ["second beyond 3 as well, with wild days", 100 * wildDays, 48, 0.3],
  ["correlation with wild days", correlation(seven.map(([a, b], i) => [a * sizes[i], b * sizes[i]])), 0.7, 0.01],
  ["old prices: 20 of 24 hours in common", (0.8 * 20) / 24, 0.67, 0.005],
  ["problem 1: chance to be west", 100 * normCdf(-1.5), 6.7, 0.05],
  ["problem 2: variance of the sum", variance(pairs(-0.6).map(([a, b]) => 2 * (a + b))), 3.2, 0.05],
];
