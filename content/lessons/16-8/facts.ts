import type { Fact } from "@/lib/lesson-types";
import { early, perSkier, RATES, spreadOf, VOL, worlds } from "./maths";

const last = worlds(RATES, 0, true, 5);
const none = worlds(RATES, 0, false, 5);
const first = worlds(0, 0, true, 5);
const end = (a: Float64Array) => a[a.length - 1];

/** The ten rates and volatilities of the Python cells. */
const today = Array.from({ length: 10 }, (_, i) => 0.03 + (0.018 * i) / 9);
const sigma = Array.from({ length: 10 }, (_, i) => 0.3 - (0.09 * i) / 9);
const pull = today.map((F, j) => (sigma[j] * F) / (1 + F));
const drift = (i: number, k: number) => {
  let s = 0;
  for (let j = Math.min(i, k) + 1; j <= Math.max(i, k); j++) s += Math.exp(-0.05 * Math.abs(i - j)) * sigma[i - 1] * pull[j - 1];
  return i > k ? s : -s;
};
const all = Array.from({ length: 10 }, (_, i) => [0, 5, 10].map((k) => 100 * drift(i + 1, k))).flat();

const F1 = 0.88 / 0.8544 - 1;
const F2 = 0.8544 / 0.8215 - 1;
const d1 = (-0.9 * 0.3 * 0.25 * F2) / (1 + F2);
const mean = 0.03 * Math.exp(5 * d1);

export const facts: Fact[] = [
  ["guess: per-day-or-per-skier", perSkier(0.8), 44.2, 0.05],
  ["guess: ten-rates-one-at-home", 100 * end(last.average[0]), 4.31, 0.01],
  ["guess: known-first-or-last-day", spreadOf(1, 0, 1, 1).late, 0.58, 0.005],
  ["average skier if busy days are cheap", perSkier(-0.8), 36, 0.25],
  ["table: average per skier", (500 * 30 + 1500 * 50) / 2000, 45, 1e-9],
  ["season at 45, millions", (100 * 1000 * 45) / 1e6, 4.5, 1e-9],
  ["the last rate stays", 100 * end(last.average[9]), 5, 0.01],
  ["price of a contract without the drift", end(none.value[0]), 103, 0.5],
  ["price with the drift", end(last.value[0]), 0, 2 * last.error[0]],
  ["the last rate in the first bond", 100 * end(first.average[9]), 6, 0.01],
  ["exact average of the first rate in the first bond", 100 * end(first.average[0]), 100 * early(0.05, 1, VOL, 5), 0.02],
  ["spread of the compounded rate a year ahead", spreadOf(2, 1, 1, 1).late, 1.15, 0.006],
  ["factor for three months in three months", Math.sqrt((0.25 + 0.25 / 3) / 0.25), 1.15, 0.006],
  ["smallest drift in the Python cells, %", Math.min(...all), -2.0, 0.05],
  ["largest drift in the Python cells, %", Math.max(...all), 1.6, 0.05],
  ["price with a correlation of one, on 100 million", 1e8 * 590e-4, 5.9e6, 1],
  ["price with little correlation, on 100 million", 1e8 * 421e-4, 4.2e6, 2e4],
  ["correlation of ten rates, pairs", (10 * 9) / 2, 45, 0],
  ["correlation of forty rates, pairs", (40 * 39) / 2, 780, 0],
  ["correlation of the first and the last rate, beta 0.05", Math.exp(-0.45), 0.64, 0.005],
  ["the same, beta 0.2", Math.exp(-1.8), 0.17, 0.005],
  ["problem 1, first rate", 100 * F1, 3, 0.005],
  ["problem 1, second rate", 100 * F2, 4, 0.006],
  ["problem 1, drift", d1, -0.0026, 0.00005],
  ["problem 1, average", 100 * mean, 2.961, 0.0006],
  ["problem 2, value", 1e8 * 0.8215 * mean, 2_432_000, 700],
  ["problem 2, value with today's rate", 1e8 * 0.8215 * 0.03, 2_464_500, 1],
  ["problem 2, error", 1e8 * 0.8215 * (0.03 - mean), 32_000, 500],
  ["problem 5, exponential", Math.exp(0.45), 1.568, 0.0005],
  ["problem 5", 100 * early(0.03, 1, 0.3, 5), 3.05, 0.0005],
];
