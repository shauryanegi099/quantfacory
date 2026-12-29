import type { Fact } from "@/lib/lesson-types";
import { futures } from "@/lib/engine/sims";
import { normCdf, normInv } from "@/lib/quant/normal";
import { mean, std } from "@/lib/quant/stats";

/** 40,000 futures of a path that stands at 3 on day 9, seen on day 25. */
const ends = futures(3, 40_000, 4, 16, 65).map((p) => p[4]);
const K = 40;
const c = 0.5;
const held = (t: number) => 100 * normCdf(Math.sqrt(t) + normInv(0.01));
/**
 * The squared gap between two corrections at ±a, for a walk with m steps from 0 to the band.
 * h(i), the expected sum of squares still to come, solves h(i) = i² + (h(i-1) + h(i+1))/2 with h(±m) = 0.
 */
const M = 200;
let [before, at] = [0, 0];
for (let i = 1; i < M; i++) [before, at] = [at, 2 * at - before - 2 * i * i];
const squaresPerDay = -at / M ** 2 / M ** 2;
/** B³ − 3tB, averaged over the futures. */
const cubes = mean(ends.map((b) => b ** 3 - 3 * 25 * b));

export const facts: Fact[] = [
  ["guess: two-pasts-one-present", 3 - 3, 0, 0.001],
  ["guess: which-of-these-is-fair", 3 ** 2 + 16, 25, 0.001],
  ["guess: few-carry-the-average", 100 * normCdf(-1), 16, 0.2],
  ["machine: average in 16 days, simulated", mean(ends), 3, 0.08],
  ["machine: spread in 16 days, simulated", std(ends), 4, 0.06],
  ["machine: average squared error, simulated", mean(ends.map((b) => b * b)), 25, 0.6],
  ["machine: chance below 0 in 16 days, percent", 100 * normCdf(-3 / 4), 22.7, 0.05],
  ["machine: chance below 0, simulated", (100 * ends.filter((b) => b < 0).length) / ends.length, 22.7, 0.8],
  ["simulator: average without the correction", 100 * Math.exp(0.02), 102.02, 0.005],
  ["simulator: standard error of 10,000 prices", (100 * Math.sqrt(Math.exp(0.04) - 1)) / 100, 0.2, 0.003],
  ["simulator: standard errors off", (100 * Math.exp(0.02) - 100) / (Math.exp(0.02) * Math.sqrt(Math.exp(0.04) - 1)), 10, 0.25],
  ["histories of 20 steps, millions", 2 ** 20 / 1e6, 1.05, 0.005],
  ["points of a grid with 20 steps", (21 * 22) / 2, 231, 0],
  ["giants: middle path at time 4", Math.exp(-2), 0.14, 0.005],
  ["giants: middle path at time 9", Math.exp(-4.5), 0.011, 0.0005],
  ["giants: above 1 at time 9, percent", 100 * normCdf(-1.5), 6.7, 0.05],
  ["giants: held by the largest 1% at time 4", held(4), 37, 0.5],
  ["giants: held by the largest 1% at time 9", held(9), 75, 0.5],
  ["giants: held by the largest 1% at time 9 with 20%", 100 * normCdf(0.6 + normInv(0.01)), 4, 0.3],
  ["fair: futures of B² − t above today, percent", 100 * (normCdf(-0.5) + normCdf(-2)), 33, 0.2],
  ["giants: a stock after one year, percent above its average", 100 * normCdf(-0.1), 46, 0.1],
  ["calendar: best days", Math.sqrt((2 * K) / c), 12.6, 0.06],
  ["calendar: cost a day", Math.sqrt(2 * K * c), 6.32, 0.006],
  ["band: average squared gap, as a share of a²", squaresPerDay, 1 / 6, 0.0001],
  ["band: best days", Math.sqrt((6 * K) / c), 21.9, 0.05],
  ["band: best size", ((6 * K) / c) ** 0.25, 4.7, 0.05],
  ["band: cost a day", 2 * Math.sqrt((K * c) / 6), 3.65, 0.006],
  ["band against calendar, percent saved", 100 * (1 - 1 / Math.sqrt(3)), 42, 0.4],
  ["memory 0.3: ten-day squared move in theory", 10 + 2 * Array.from({ length: 9 }, (_, i) => (9 - i) * 0.3 ** (i + 1)).reduce((a, b) => a + b, 0), 17.3, 0.1],
  ["problem 1: chance above 0, percent", 100 * normCdf(-2 / 3), 25, 0.3],
  ["problem 1: average square", 4 + 9, 13, 0],
  ["problem 4: price of the squared contract", 10_000 * Math.exp(0.04), 10_408, 0.5],
  ["problem 4: with half the volatility", 10_000 * Math.exp(0.01), 10_101, 0.6],
  ["problem 5: today", 27 - 27 * 3, -54, 0],
  ["problem 5: average of the futures, simulated", cubes, -54, 5],
];
