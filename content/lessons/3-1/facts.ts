import type { Fact } from "@/lib/lesson-types";
import { bestShare, CITY, RULES, shrunk } from "./maths";

const seen = [61, 202, 288, 371, 419];
const avg = seen.reduce((s, v) => s + v, 0) / 5;
const { max, mean, scaled } = RULES;
const se5 = 20 / Math.sqrt(5);

/** Average largest number, by adding up over every possible largest number. */
function slowMeanOfMax(n: number): number {
  let ways = 1; // choose(k - 1, n - 1), starting at k = n
  let total = 0;
  let sum = 0;
  for (let k = n; k <= CITY; k++) {
    total += ways;
    sum += k * ways;
    ways *= k / (k - n + 1);
  }
  return sum / total;
}

export const facts: Fact[] = [
  ["guess: estimate-cloud", slowMeanOfMax(5), 417.5, 1e-6],
  ["guess: n-minus-one", 200 / 3, 66.7, 0.05],
  ["guess: bias-variance-dial", 100 * bestShare(6, se5), 31, 0.1],
  ["the same from the formula", max.mean(5), 417.5, 1e-9],
  ["average of the five numbers", avg, 268.2, 1e-9],
  ["twice the average", mean.from(419, avg, 5), 535, 0.5],
  ["average gap up to 419", (419 - 5) / 5, 82.8, 1e-9],
  ["the largest plus one gap", 419 + 82.8, 502, 0.5],
  ["the largest, scaled up", scaled.from(419, avg, 5), 502, 0.5],
  ["bias of the largest", max.mean(5) - CITY, -82.5, 1e-9],
  ["spread of the largest", max.sd(5), 70.1, 0.05],
  ["typical error of the largest", Math.hypot(82.5, max.sd(5)), 108.3, 0.05],
  ["spread of twice the average", mean.sd(5), 128.6, 0.05],
  ["spread of the scaled rule", scaled.sd(5), 84.2, 0.05],
  ["narrower by a third", 1 - scaled.sd(5) / mean.sd(5), 1 / 3, 0.02],
  ["scaled rule with 20 taxis", scaled.sd(20), 23, 0.5],
  ["what an average would give", scaled.sd(5) / 2, 42, 0.2],
  ["relative error of 20 days, in %", 100 / Math.sqrt(40), 16, 0.2],
  ["error of 20 days, in points", 20 / Math.sqrt(40), 3.2, 0.05],
  ["95% range of 20 days", (1.96 * 20) / Math.sqrt(40), 6.2, 0.05],
  ["error of 60 days, in %", 100 / Math.sqrt(120), 9, 0.15],
  ["error of 250 days, in %", 100 / Math.sqrt(500), 4.5, 0.05],
  ["error of a five-year average", se5, 8.9, 0.05],
  ["error of a five-year volatility", 20 / Math.sqrt(2520), 0.4, 0.005],
  ["years for 2 points", ((1.96 * 20) / 2) ** 2, 384, 0.2],
  ["always zero", shrunk(0, 6, se5).error, 6, 1e-9],
  ["best share, typical error", shrunk(bestShare(6, se5), 6, se5).error, 5, 0.02],
  ["best share with 50 years, in %", 100 * bestShare(6, 20 / Math.sqrt(50)), 82, 0.3],
  ["15% track record, low", 15 - 1.96 * se5, -3, 0.6],
  ["15% track record, high", 15 + 1.96 * se5, 33, 0.6],
  ["a third of 15%", 15 * bestShare(6, se5), 5, 0.4],
  ["half of a shock in 23 days", 0.97 ** 23, 0.5, 0.005],
  ["scale, four weighings", Math.hypot(5, 1), 5.1, 0.005],
  ["days for 2 points", ((1.96 * 30) / 2) ** 2 / 2, 432.2, 0.05],
  ["forecaster B", Math.hypot(3, 5), 5.8, 0.05],
  ["forecaster B, 100 times", Math.hypot(3, 0.5), 3.04, 0.005],
  ["quiz: rule B", Math.hypot(2, 3), 3.6, 0.01],
  ["quiz: monthly to daily", Math.sqrt(1260 / 60), 4.6, 0.02],
  ["quiz: 60 days, half the range", (1.96 * 25) / Math.sqrt(120), 4.5, 0.05],
];
