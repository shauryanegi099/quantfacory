import type { Fact } from "@/lib/lesson-types";
import { normCdf, normInv } from "@/lib/quant/normal";
import { densityOfKth, hurdle, meanOfBest, meanOfKth } from "./maths";

const late = 1 - Math.exp(-1.5);
const err = 1 / Math.sqrt(5);
const z14 = 1.4 / err;
const alone = 1 - normCdf(z14);
/** chance that at least 3 of 250 days are among the worst share q */
const third = (q: number) => 1 - (1 - q) ** 250 - 250 * q * (1 - q) ** 249 - ((250 * 249) / 2) * q ** 2 * (1 - q) ** 248;
let area = 0;
for (let i = 0; i < 4000; i++) area += 0.05 * (i + 0.5) * densityOfKth(0.05 * (i + 0.5), 10, 10, 10) * 0.05;

export const facts: Fact[] = [
  ["guess: stretch-the-axis", 100 * Math.sqrt(0.1), 31.6, 0.05],
  ["guess: last-to-arrive", meanOfKth(10, 10, 10), 29.3, 0.05],
  ["guess: best-backtest", meanOfBest(200) * err, 1.23, 0.005],
  ["the strip from 0.8 to 0.9", 0.1 / (0.9 ** 2 - 0.8 ** 2), 0.59, 0.005],
  ["last tenth of the waiting times", -Math.log(0.1), 2.3, 0.005],
  ["one friend within 15 minutes, in %", 100 * late, 77.7, 0.05],
  ["all ten, in %", 100 * late ** 10, 8, 0.05],
  ["evenings that wait, 1 minus 1 in", 1 / late ** 10, 12, 0.6],
  ["chance needed for each, in %", 100 * 0.9 ** 0.1, 98.95, 0.005],
  ["minutes for 90% of evenings", -10 * Math.log(1 - 0.9 ** 0.1), 45.6, 0.05],
  ["the same average from the density", area, 29.29, 0.01],
  ["two friends", meanOfKth(2, 2, 10), 15, 1e-9],
  ["five friends", meanOfKth(5, 5, 10), 22.8, 0.05],
  ["twenty friends", meanOfKth(20, 20, 10), 36, 0.05],
  ["fifty friends", meanOfKth(50, 50, 10), 45, 0.05],
  ["doubling the group", 10 * Math.log(2), 7, 0.1],
  ["best of 200, in errors", meanOfBest(200), 2.75, 0.005],
  ["best of 100, in errors", meanOfBest(100), 2.51, 0.005],
  ["best of 10,000, in errors", meanOfBest(10_000), 3.85, 0.005],
  ["best of 100, 5 years", meanOfBest(100) * err, 1.12, 0.005],
  ["best of 10,000, 5 years", meanOfBest(10_000) * err, 1.7, 0.03],
  ["best of 100, 3 years", meanOfBest(100) / Math.sqrt(3), 1.45, 0.005],
  ["best of 2,000, 5 years", meanOfBest(2000) * err, 1.54, 0.005],
  ["best of 20, 5 years", meanOfBest(20) * err, 0.84, 0.006],
  ["from 20 to 2,000", (meanOfBest(2000) - meanOfBest(20)) * err, 0.7, 0.006],
  ["hurdle for 1", hurdle(1), 1.64, 0.005],
  ["hurdle for 10", hurdle(10), 2.57, 0.005],
  ["hurdle for 200", hurdle(200), 3.47, 0.005],
  ["hurdle for 1,000", hurdle(1000), 3.88, 0.005],
  ["hurdle for 1, 5 years", hurdle(1) * err, 0.74, 0.005],
  ["hurdle for 10, 5 years", hurdle(10) * err, 1.15, 0.005],
  ["hurdle for 200, 5 years", hurdle(200) * err, 1.55, 0.005],
  ["hurdle for 1,000, 5 years", hurdle(1000) * err, 1.74, 0.005],
  ["hurdle from 1,000 to 10,000", hurdle(10_000) / hurdle(1000) - 1, 1 / 7, 0.01],
  ["1.4 in errors", z14, 3.1, 0.05],
  ["1.4 alone, 1 in", 1 / alone, 1146, 1],
  ["1.4 as the best of 200, 1 in", 1 / (1 - (1 - alone) ** 200), 6, 0.3],
  ["third-worst day, in %", 300 / 251, 1.2, 0.01],
  ["third-worst day, low end", third(0.0025), 0.025, 0.0006],
  ["third-worst day, high end", third(0.0286), 0.975, 0.0006],
  ["typical best of 200, normal", normInv(0.5 ** (1 / 200)), 2.7, 0.005],
  ["lamps, in %", 100 * Math.exp(-0.5), 60.7, 0.05],
  ["better of two dice", 6 - 55 / 36, 4.47, 0.005],
  ["ten machines, in %", 100 * (1 - 0.99 ** 10), 9.6, 0.05],
];
