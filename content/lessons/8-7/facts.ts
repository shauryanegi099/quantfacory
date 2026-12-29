import type { Fact } from "@/lib/lesson-types";
import { createRng } from "@/lib/quant/rng";
import { mean, std } from "@/lib/quant/stats";
import { averageMiss, best, cabin, crowd, factor, miss, race, reports, spent, truth } from "./maths";

/** One Euler step of dS = 0.05 S dt + 2√S dB, and the average of `v` after it. */
const Z = Array.from({ length: 321 }, (_, i) => -8 + i / 20);
const W = Z.map((z) => (Math.exp((-z * z) / 2) / Math.sqrt(2 * Math.PI)) / 20);
const GRID = 0.25;
const TOP = 500;
/** Price of the call after n Euler steps, without sampling error. */
function rough(n: number) {
  const h = 1 / n;
  const size = TOP / GRID;
  let v = Float64Array.from({ length: size + 1 }, (_, i) => Math.max(i * GRID - 100, 0));
  const at = (s: number, last: boolean) => {
    if (last) return Math.max(s - 100, 0);
    if (s <= 0) return v[0];
    if (s >= TOP - 1) return s - 100;
    // cubic through four points
    const i = Math.min(Math.max(Math.floor(s / GRID), 1), size - 2);
    const u = s / GRID - i;
    const [a, b, c, d] = [v[i - 1], v[i], v[i + 1], v[i + 2]];
    return b + u * ((c - a) / 2 + u * ((a - 2 * b + c) / 2 + 0)) + ((u * (u * u - 1)) / 6) * (d - 3 * c + 3 * b - a);
  };
  const after = (s: number, last: boolean) => {
    // the payment has a corner, so the last step uses a finer sum
    const fine = last ? 8 : 1;
    let sum = 0;
    if (!last) for (let j = 0; j < Z.length; j++) sum += W[j] * at(s * (1 + 0.05 * h) + 2 * Math.sqrt(s * h) * Z[j], false);
    else
      for (let j = 0; j <= 320 * fine; j++) {
        const z = -8 + j / (20 * fine);
        sum += (Math.exp((-z * z) / 2) / Math.sqrt(2 * Math.PI) / (20 * fine)) * at(s * (1 + 0.05 * h) + 2 * Math.sqrt(s * h) * z, true);
      }
    return sum;
  };
  for (let step = n; step > 1; step--) v = Float64Array.from(v, (_, i) => after(i * GRID, step === n));
  return Math.exp(-0.05) * after(100, n === 1);
}
const P = [1, 2, 4, 8, 16].map(rough);
/** Two rough answers of 8 and 16 steps, combined so that the order-one part cancels. */
const limit = 2 * P[4] - P[3];

const rng = createRng(870);
/** Moss: 100 days, the gardener's product against the true one. */
const moss = Float64Array.from({ length: 20_000 }, () => {
  let log = 0;
  for (let d = 0; d < 100; d++) {
    const [x, y] = [rng.uniform() < 0.5 ? 0.1 : -0.1, rng.uniform() < 0.5 ? 0.1 : -0.1];
    log += Math.log((1 + x + y) / ((1 + x) * (1 + y)));
  }
  return log;
});

/** Highest point: how much a grid of n looks misses, against 4,096 looks. */
const highs = [0, 0, 0];
for (let p = 0; p < 6000; p++) {
  let b = 0;
  const top = [0, 0, 0, 0];
  for (let i = 1; i <= 4096; i++) {
    b += rng.normal() / 64;
    if (b > top[3]) top[3] = b;
    [16, 64, 256].forEach((n, k) => {
      if (i % (4096 / n) === 0 && b > top[k]) top[k] = b;
    });
  }
  for (let k = 0; k < 3; k++) highs[k] += (top[3] - top[k]) / 6000;
}

const runs = race(0.3, 871, 20_000);
const own = crowd(false, 872, 4000);
const coins = crowd(true, 873, 4000);
const X = 5 - 0.25 * 125;

export const facts: Fact[] = [
  ["guess: three-copies-one-noise", miss("euler", 16) / miss("euler", 64), 2, 0.06],
  ["Euler, four times the steps, from 4", miss("euler", 4) / miss("euler", 16), 2, 0.12],
  ["Milstein, four times the steps", miss("milstein", 16) / miss("milstein", 64), 4, 0.1],
  ["Euler, simulated against exact at 16 steps", runs.euler[3], miss("euler", 16), 0.5],
  ["Milstein, simulated against exact at 16 steps", runs.milstein[3], miss("milstein", 16), 0.12],
  ["quiet fund: slope of Euler between 64 and 256", Math.log2(miss("euler", 64, 0.1) / miss("euler", 256, 0.1)) / 2, 0.5, 0.05],
  ["quiet fund: slope of Euler between 2 and 8", Math.log2(miss("euler", 2, 0.1) / miss("euler", 8, 0.1)) / 2, 0.8, 0.02],
  ["quiet fund: slope of Milstein between 64 and 256", Math.log2(miss("milstein", 64, 0.1) / miss("milstein", 256, 0.1)) / 2, 1, 0.02],
  ["share of the third step of the derivation", 0.09 * Math.sqrt(0.5 * 3 * 0.1875), 0.048, 0.0003],
  ["the same as a miss, against the exact one", (0.09 * Math.sqrt(0.5 * 3 * 0.1875) * 100 * Math.exp(0.435)) / miss("euler", 16), 1, 0.04],
  ["miss of the average, twice the steps", averageMiss(64) / averageMiss(128), 2, 0.02],
  ["miss of the average, simulated with coins, 4 steps", mean(coins.ends[1]), 100 * 1.075 ** 4, 6],
  ["coins: spread of the crowd with 256 steps, as a share of the true one", std(coins.ends[7]) / std(coins.exact), 1, 0.12],
  ["copies with the true luck stay close", std(own.ends[7].map((v, i) => v - own.exact[i])), miss("euler", 256), 0.25],
  ["guess: spend-the-budget", best(2000), 22, 0.1],
  ["22 steps: error from the steps", spent(22, 2000).bias, 0.07, 0.002],
  ["22 steps: error from the luck", spent(22, 2000).luck, 0.1, 0.001],
  ["eight times the budget: steps", best(16000), 44, 0.1],
  ["eight times the budget: error", spent(22, 2000).total / spent(44, 16000).total, 2, 0.02],
  ["true temperature", truth, 17.06, 0.005],
  ["forty desks, 2 steps: all wrong by", mean(reports([2], 2000, 1, 400)[0]) - truth, cabin(2).bias, 0.01],
  ["moss: typical miss after 100 days", std(moss), 0.1, 0.005],
  ["moss: average of a day, added and true", (1.21 + 0.99 + 0.99 + 0.81) / 4, 1, 1e-12],
  ["moss: the repair", 0.5 * (0.04 - 0.02), 0.01, 1e-12],
  ["call, 1 step", P[0], 10.204, 0.0006],
  ["call, 2 steps", P[1], 10.334, 0.0006],
  ["call, 4 steps", P[2], 10.395, 0.0006],
  ["call, 8 steps", P[3], 10.425, 0.0006],
  ["call, 16 steps", P[4], 10.44, 0.0006],
  ["call, true value", limit, 10.454, 0.0006],
  ["error bar of 100 million paths", (2 * 13.77) / 1e4, 0.003, 0.0003],
  ["believed gain on 100,000 calls", 1e5 * (10.4 - 10.334), 6600, 1],
  ["true loss on 100,000 calls", 1e5 * (10.454 - 10.4), 5400, 1],
  ["best split: ratio of the two parts", (() => {
    const [c, s, C] = [0.24, 13.8, 1e6];
    const h = Math.cbrt(s ** 2 / (2 * c ** 2 * C));
    return s ** 2 / (C * h) / (c * h) ** 2;
  })(), 2, 1e-9],
  ["volatility at 80", 2 / Math.sqrt(80), 0.22, 0.005],
  ["volatility at 120", 2 / Math.sqrt(120), 0.18, 0.005],
  ["fast push: second step", X, -26.25, 1e-9],
  ["fast push: third step", X - 0.25 * X ** 3, 4500, 10],
  ["highest point: gap with four times the looks", highs[0] / highs[1], 2, 0.2],
  ["highest point: again", highs[1] / highs[2], 2, 0.3],
  ["problem 1: Euler", 100 * factor("euler", 0.25, 0.8, 0.3, 0.1), 126.5, 1e-9],
  ["problem 1: Milstein", 100 * factor("milstein", 0.25, 0.8, 0.3, 0.1), 128.26, 0.006],
  ["problem 1: exact", 100 * Math.exp(0.055 * 0.25 + 0.24), 128.88, 0.006],
  ["problem 1: share removed", 1.755 / (128.885 - 126.5), 0.74, 0.01],
  ["problem 4: steps", Math.ceil((Math.sqrt(3) * 0.5) / 0.05), 18, 0.1],
  ["problem 4: paths", (1.5 * 400) / 0.05 ** 2, 240000, 1],
  ["problem 4: error", Math.sqrt((0.5 / 18) ** 2 + 400 / 240000), 0.049, 0.0006],
];
