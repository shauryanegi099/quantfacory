import type { Fact } from "@/lib/lesson-types";
import { brownianPath, partition, variation } from "@/lib/engine/sims";
import { mixSeed } from "@/lib/quant/rng";
import { mean } from "@/lib/quant/stats";
import { DAILY, HALF, measured, realised, tape } from "./maths";

const metres = (n: number) => Math.sqrt((2 * n * 64) / Math.PI);
/** Hikes of 64 minutes, cut into 1,024 pieces. */
const hikes = Array.from({ length: 400 }, (_, i) => variation(brownianPath(1024, 64, mixSeed(41, i)), partition(10, 10)));
const totals = hikes.map((h) => h.squared);
const market = tape(20, 11);
const month = 100 * DAILY * 100 * DAILY * 21;

/** Sum of B at the left end of each piece times the move over it, on [0, 1], and what the algebra says. */
const left = Array.from({ length: 200 }, (_, i) => {
  const b = brownianPath(2000, 1, mixSeed(42, i));
  let sum = 0;
  for (let k = 1; k < b.length; k++) sum += b[k - 1] * (b[k] - b[k - 1]);
  return sum - (b[2000] ** 2 - 1) / 2;
});

export const facts: Fact[] = [
  ["guess: twenty-hikes-one-clock", 64 * Math.sqrt(2 / 1024), 2.8, 0.05],
  ["guess: too-close-to-see", 100 * measured(1), 69, 0.1],
  ["hike: simulated typical error", Math.sqrt(mean(totals.map((q) => (q - 64) ** 2))), 2.83, 0.35],
  ["hike: simulated average", mean(totals), 64, 0.5],
  ["hike: metres with 4 readings", metres(4), 13, 0.3],
  ["hike: metres with 16 readings", metres(16), 26, 0.5],
  ["hike: metres with 64 readings", metres(64), 51, 0.1],
  ["hike: metres with 256 readings", metres(256), 102, 0.2],
  ["hike: metres with 1,024 readings", metres(1024), 204, 0.3],
  ["hike: metres with 1,024 readings, simulated", mean(hikes.map((h) => h.absolute)), 204, 1],
  ["hike: error with 4 readings", 64 * Math.sqrt(2 / 4), 45, 0.3],
  ["hike: error with 16 readings", 64 * Math.sqrt(2 / 16), 23, 0.4],
  ["hike: error with 64 readings", 64 * Math.sqrt(2 / 64), 11, 0.4],
  ["hike: error with 256 readings", 64 * Math.sqrt(2 / 256), 5.7, 0.05],
  ["error with 10 pieces, percent", 100 * Math.sqrt(2 / 10), 45, 0.3],
  ["error with 100 pieces, percent", 100 * Math.sqrt(2 / 100), 14, 0.2],
  ["error with 1,000 pieces, percent", 100 * Math.sqrt(2 / 1000), 4.5, 0.03],
  ["error with 10,000 pieces, percent", 100 * Math.sqrt(2 / 10_000), 1.4, 0.02],
  ["one square, relative error", Math.sqrt(2), 1.41, 0.005],
  ["realised volatility: daily, 21 squares, points", 20 / Math.sqrt(2 * 21), 3.1, 0.02],
  ["realised volatility: hourly, 126 squares, points", 20 / Math.sqrt(2 * 126), 1.3, 0.05],
  ["realised volatility: 5 minutes, 1,512 squares, points", 20 / Math.sqrt(2 * 1512), 0.36, 0.005],
  ["realised volatility: 1 minute, 7,560 squares, points", 20 / Math.sqrt(2 * 7560), 0.16, 0.004],
  ["bounce: 5 minutes, percent", 100 * measured(300), 20.4, 0.05],
  ["bounce: 1 minute, percent", 100 * measured(60), 21.7, 0.05],
  ["bounce: 5 seconds, percent", 100 * measured(5), 35.6, 0.06],
  ["bounce: 1 second, simulated, percent", 100 * realised(market.seen, 20, 1), 69, 0.5],
  ["bounce: 1 second without the bounce, percent", 100 * realised(market.fair, 20, 1), 20, 0.3],
  ["bounce: added to the total of a day at 1 second, against the true part", (2 * 21_600 * HALF ** 2) / DAILY ** 2, 10.9, 0.05],
  ["gamma: typical move", 100 * DAILY, 1.26, 0.001],
  ["gamma: one day", (0.01 * month) / 21, 0.0159, 0.0001],
  ["gamma: a month", 0.01 * month, 0.333, 0.001],
  ["gamma: 10,000 options", 100 * month, 3333, 1],
  ["compare: each daily estimate, points", 20 / Math.sqrt(42), 3, 0.1],
  ["compare: 5 minutes, 95%, points", (1.96 * 20) / Math.sqrt(2 * 1512), 0.7, 0.02],
  ["compare: difference of 17 and 23 in standard errors", 6 / Math.sqrt((17 ** 2 + 23 ** 2) / 42), 1.4, 0.05],
  ["easy: sum of squares", 4 + 1 + 9 + 4 + 0 + 4, 22, 1e-9],
  ["easy: typical error with 6 readings", 24 * Math.sqrt(2 / 6), 14, 0.2],
  ["medium: quadratic variation of 3t + 2B over 5", 4 * 5, 20, 1e-9],
  ["medium: error with 1,000 pieces", 20 * Math.sqrt(2 / 1000), 0.9, 0.01],
  ["medium: what the drift adds", 1000 * (3 * 0.005) ** 2, 0.225, 1e-9],
  ["interview: error of the drift after a year, 95%", 1.96 * 20, 39, 0.3],
  ["interview: error of the drift after 100 years, 95%", (1.96 * 20) / 10, 3.9, 0.03],
  ["jump of 6% against a day of 1%", 6 ** 2, 36, 1e-9],
  ["hard: left-end sums minus (B^2 - 1)/2, typical size", Math.sqrt(mean(left.map((v) => v * v))), Math.sqrt(2 / 2000) / 2, 0.004],
];
