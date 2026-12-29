import type { Fact } from "@/lib/lesson-types";
import { normCdf } from "@/lib/quant/normal";
import { mean } from "@/lib/quant/stats";
import { average, chanceBelow, clubAverage, clubs, exactRuns, luckOf, ratio, reachesZero, recipe, varianceOf } from "./maths";

const kept = (how: string, steps: number, count: number) => recipe(how, 0.6, steps, 3, count).map((x) => x[steps]).filter((v) => !Number.isNaN(v));
const naive = kept("naive", 12, 20_000);
const daily = kept("naive", 252, 6000);
/** expected average variance over T years */
const fair = (T: number, v0 = 0.09, kappa = 2, theta = 0.04) => theta + ((v0 - theta) * (1 - Math.exp(-kappa * T))) / (kappa * T);
const empty = clubs(0, 4, 11, 4000);
const sampled = exactRuns(0.6, 0.04, 12, 6000);

export const facts: Fact[] = [
  ["guess: luck-with-the-root", luckOf(4), 1, 0.03],
  ["guess: does-it-touch-zero", 100 * reachesZero(0.04, 1, 0.6), 75, 0.5],
  ["guess: root-of-a-negative", 100 * (1 - naive.length / 20_000), 73, 1],
  ["club of 16", luckOf(16), 2, 0.05],
  ["club of 64", luckOf(64), 3.9, 0.05],
  ["club of 100", luckOf(100), 4.9, 0.05],
  ["usual size of the clubs", clubAverage(2, 4, 2000), 50, 1e-6],
  ["no beginners: small clubs empty after six years, percent", (100 * empty.filter((c) => c.members[72] === 0).length) / 4000, 94, 1.5],
  ["first touch within a year, simulated", (100 * sampled.filter((r) => r.touch <= 50).length) / 6000, 75, 2],
  ["Feller's ratio for 0.6", ratio(0.6), 0.44, 0.005],
  ["Feller's ratio for 0.3", ratio(0.3), 1.78, 0.005],
  ["Feller's ratio for 0.4", ratio(0.4), 1, 1e-9],
  ["touched with 0.5 in two years", 100 * reachesZero(0.04, 2, 0.5), 77, 0.5],
  ["from 0.09, touched within a year", 100 * reachesZero(0.09, 1, 0.6), 62, 0.5],
  ["daily steps: lost", 100 * (1 - daily.length / 6000), 75, 1.8],
  ["daily steps: average of the others", mean(daily), 0.083, 0.004],
  ["mirror, monthly: average", mean(kept("mirror", 12, 20_000)), 0.058, 0.0015],
  ["floor, monthly: average", mean(kept("floor", 12, 20_000)), 0.04, 0.0015],
  ["variance expected in half a year", average(0.09, 0.5), 0.0584, 5e-5],
  ["monthly sum of the exact means, too high by", 0.04 + (0.05 * (1 - Math.exp(-2))) / (12 * (1 - Math.exp(-1 / 6))) - fair(1), 0.0019, 5e-5],
  ["its root", 100 * Math.sqrt(average(0.09, 0.5)), 24.2, 0.05],
  ["average over half a year", fair(0.5), 0.0716, 5e-5],
  ["its root ", 100 * Math.sqrt(fair(0.5)), 26.8, 0.05],
  ["average over one year", fair(1), 0.0616, 5e-5],
  ["its root  ", 100 * Math.sqrt(fair(1)), 24.8, 0.05],
  ["second half of the year", 2 * fair(1) - fair(0.5), 0.0516, 5e-5],
  ["its root   ", 100 * Math.sqrt(2 * fair(1) - fair(0.5)), 22.7, 0.05],
  ["root of the offered variance", 100 * Math.sqrt(0.075), 27.4, 0.05],
  ["root of the naive variance", 100 * Math.sqrt(0.1021), 32, 0.05],
  ["money: buy at the offer with floor steps", 1e6 * (fair(1) - 0.075), -13_400, 50],
  ["money: buy at the offer with naive steps", 1e6 * (0.1021 - 0.075), 27_100, 50],
  ["long-run sd with 0.3", Math.sqrt(varianceOf(0.04, 1e3, 0.3)), 0.03, 1e-9],
  ["long-run sd with 0.6", Math.sqrt(varianceOf(0.04, 1e3, 0.6)), 0.06, 1e-9],
  ["normal model with that width: below zero", 100 * normCdf(-0.04 / 0.03), 9, 0.2],
  ["volatility under 10% after a year, luck 0.3", 100 * chanceBelow(0.01, 0.04, 1, 0.3), 11, 0.5],
  ["rate: long-run sd, percent", 100 * 0.1 * Math.sqrt(0.03), 1.7, 0.05],
  ["rate: largest luck", Math.sqrt(0.03), 0.173, 0.0005],
  ["hard problem: luck", Math.sqrt(4 * 2 * 0.04), 0.566, 0.0005],
  ["hard problem, by lesson 8.3", 200 * normCdf(-1 / Math.sqrt(Math.exp(2) - 1)), 69, 0.5],
  ["hard problem, general formula", 100 * reachesZero(0.04, 1, Math.sqrt(0.32)), 69, 0.5],
];
