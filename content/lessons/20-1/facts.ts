import type { Fact } from "@/lib/lesson-types";
import { normCdf } from "@/lib/quant/normal";
import { createRng } from "@/lib/quant/rng";
import { breakEven, HOURS, missed, newError, newR2, newR2Random, ownError, ownR2, stillTrue, warmth } from "./maths";

const day = HOURS.map(warmth);
const mean = day.reduce((s, v) => s + v, 0) / day.length;
const spread = day.reduce((s, v) => s + (v - mean) ** 2, 0) / day.length;

/** Share on new days for p signals with changing slopes (half gone in 5 years), after T years. */
const changing = (p: number, T: number) => 0.005 * stillTrue(T, 5) - (0.995 * p) / (252 * T);
const windows = Array.from({ length: 1600 }, (_, i) => (i + 1) / 20);
const best = (p: number) => windows.reduce((a, b) => (changing(p, b) > changing(p, a) ? b : a));

/** The largest of 100 squared normal numbers, on average. */
function largestSquare() {
  let sum = 0;
  const h = 0.005;
  for (let x = 0; x < 9; x += h) sum += 2 * (x + h / 2) * (1 - (2 * normCdf(x + h / 2) - 1) ** 100) * h;
  return sum;
}

/** Error of a measured R² on n new days, simulated with the true forecasts. */
function scoreError(r2: number, n: number) {
  const rng = createRng(3);
  const v: number[] = [];
  for (let k = 0; k < 4000; k++) {
    let miss = 0;
    let all = 0;
    for (let i = 0; i < n; i++) {
      const f = Math.sqrt(r2) * rng.normal();
      const e = Math.sqrt(1 - r2) * rng.normal();
      miss += e * e;
      all += (f + e) ** 2;
    }
    v.push(1 - miss / all);
  }
  const m = v.reduce((s, x) => s + x, 0) / v.length;
  return Math.sqrt(v.reduce((s, x) => s + (x - m) ** 2, 0) / v.length);
}

export const facts: Fact[] = [
  ["guess: greenhouse-worlds", Math.sqrt(newError(12, 2)), 2.83, 0.005],
  ["guess: one-more-column", 100 * ownR2(0, 20, 250), 8, 1e-9],
  ["guess: years-until-it-pays", breakEven(0.005, 20) / 252, 15.8, 0.05],
  ["the day itself, share of the variation, in %", (100 * spread) / (spread + 4), 80, 0.5],
  ["stiffness, 2 numbers", missed(2), 3.88, 0.005],
  ["stiffness, 3 numbers", missed(3), 0.17, 0.005],
  ["stiffness, 4 numbers", missed(4), 0.01, 0.005],
  ["stiffness, 9 numbers", missed(9), 0, 0.001],
  ["the third number brings", missed(2) - missed(3), 3.71, 0.005],
  ["the fifth number brings less than 0.01", missed(4) - missed(5) < 0.01 ? 1 : missed(4) - missed(5), 1, 0],
  ["new squared miss, 2 numbers", newError(2, 2), 8.55, 0.005],
  ["new squared miss, 3 numbers", newError(3, 2), 5.17, 0.005],
  ["new squared miss, 4 numbers", newError(4, 2), 5.34, 0.005],
  ["new miss, 2 numbers", Math.sqrt(newError(2, 2)), 2.92, 0.005],
  ["new miss, 3 numbers", Math.sqrt(newError(3, 2)), 2.27, 0.005],
  ["new miss, 4 numbers", Math.sqrt(newError(4, 2)), 2.31, 0.005],
  ["new miss, 9 numbers", Math.sqrt(newError(9, 2)), 2.65, 0.005],
  ["own miss, 2 numbers", Math.sqrt(ownError(2, 2)), 2.69, 0.005],
  ["own miss, 3 numbers", Math.sqrt(ownError(3, 2)), 1.78, 0.005],
  ["own miss, 4 numbers", Math.sqrt(ownError(4, 2)), 1.64, 0.005],
  ["own miss, 9 numbers", Math.sqrt(ownError(9, 2)), 1, 0.005],
  ["better thermometer: 4 numbers beat 3", Number(newError(4, 0.5) < newError(3, 0.5)), 1, 0],
  ["better thermometer: 4 numbers beat 5", Number(newError(4, 0.5) < newError(5, 0.5)), 1, 0],
  ["8% as a yearly ratio", Math.sqrt(0.08 * 252), 4.5, 0.05],
  ["20 useless columns, new inputs, in %", 100 * newR2Random(0, 20, 250), -9, 0.35],
  ["break-even days", breakEven(0.005, 20), 3980, 1e-6],
  ["break-even with 5 signals, years", breakEven(0.005, 5) / 252, 3.9, 0.06],
  ["after 40 years, in %", 100 * newR2(0.005, 20, 40 * 252), 0.3, 0.005],
  ["changing slopes, 40 years, in %", 100 * changing(20, 40), -0.17, 0.005],
  ["changing slopes, 20 signals never beat zero", Number(Math.max(...windows.map((T) => changing(20, T))) < 0), 1, 0],
  ["changing slopes, 1 signal: best window", best(1), 3.5, 0.05],
  ["changing slopes, 1 signal: best score, in %", 100 * changing(1, best(1)), 0.25, 0.005],
  ["changing slopes, 1 signal: 40 years, in %", 100 * changing(1, 40), 0.02, 0.005],
  ["correlation of the desk", Math.sqrt(0.005), 0.071, 0.0005],
  ["its yearly ratio", Math.sqrt(0.005 * 252), 1.1, 0.03],
  ["price of 20 slopes, in %", (99.5 * 20) / 2520, 0.79, 0.005],
  ["on new days, in %", 100 * newR2(0.005, 20, 2520), -0.29, 0.005],
  ["on own days, in %", 100 * ownR2(0.005, 20, 2520), 1.29, 0.005],
  ["own days as a ratio", Math.sqrt(0.0129 * 252), 1.8, 0.005],
  ["correlation of the forecasts on new days", (0.005 / 0.995 / Math.sqrt(0.005 / 0.995 + 20 / 2520)) * Math.sqrt(0.995), 0.044, 0.0005],
  ["one slope: price, in %", 99.5 / 2520, 0.04, 0.001],
  ["one slope: left, in %", 100 * newR2(0.005, 1, 2520), 0.46, 0.005],
  ["error of the score, ten years, in %", 200 * Math.sqrt(0.005 / 2520), 0.28, 0.005],
  ["the same, simulated", 100 * scoreError(0.005, 2520), 0.28, 0.01],
  ["and with 20 fitted slopes, in %", 200 * Math.sqrt((0.005 / 0.995 + 20 / 2520) / 2520), 0.45, 0.005],
  ["20 useless columns, new inputs, in %", (100 * 20) / (250 - 21), 8.7, 0.05],
  ["best of 100 useless columns, in %", (100 * largestSquare()) / 250, 3.1, 0.05],
  ["one useless column, in %", 100 / 250, 0.4, 1e-9],
  ["200 of 250: noise followed", 200 / (250 - 200 - 1), 4.1, 0.05],
  ["2,500 on 250, smallest slopes", 250 / (2500 - 250 - 1), 0.11, 0.005],
  ["problem 1, in %", 100 * ownR2(0, 8, 500), 1.6, 1e-9],
  ["problem 1, ratio", Math.sqrt(252 * 0.016), 2, 0.01],
  ["problem 2: thirty, in %", 100 * newR2(0.008, 30, 2520), -0.38, 0.005],
  ["problem 2: ten, in %", 100 * newR2(0.006, 10, 2520), 0.21, 0.005],
  ["problem 2: days", breakEven(0.008, 30), 3720, 1e-6],
  ["problem 2: years", breakEven(0.008, 30) / 252, 14.8, 0.05],
  ["problem 4: ratio", Math.sqrt(0.003 * 252), 0.87, 0.005],
  ["problem 4: error, in %", 200 * Math.sqrt(0.003 / 500), 0.49, 0.005],
  ["problem 5: a useless column passes, in %", 200 * (1 - normCdf(Math.SQRT2)), 16, 0.5],
  ["quiz: days", breakEven(0.01, 50), 4950, 1e-6],
];
