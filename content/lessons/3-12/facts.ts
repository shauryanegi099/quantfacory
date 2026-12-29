import type { Fact } from "@/lib/lesson-types";
import { covariances, ownDirections } from "../3-8/maths";
import { average, block, parts, squares, promiseFactor, realFactor, returns, safest, shrink, truth, volatility } from "./maths";

const table = truth(50);
const lowest = volatility(safest(table), table);
const even = new Float64Array(50).fill(1 / 50);
const equal = volatility(even, table);
const own = ownDirections(table).values;
const shown = block(covariances(returns(60, 5), [60])[0], 50);
const shownOwn = ownDirections(shown, false).values;
const swing = safest(shown);
const { luck, difference, best } = parts(50, 60);
/** Real volatility of the mix from a shrunk table, over 300 samples. */
const after = (delta: number) => {
  let s = 0;
  for (let seed = 1; seed <= 300; seed++) s += volatility(safest(shrink(block(covariances(returns(60, seed), [60])[0], 50), delta)), table) ** 2 / 300;
  return Math.sqrt(s);
};
const at30 = after(0.3);
/** The finer target: own variances, and the average correlation for every pair. */
const s = table.map((row, i) => Math.sqrt(row[i]));
const correlation = table.reduce((sum, row, i) => sum + row.reduce((q, v, j) => q + (i === j ? 0 : v / (s[i] * s[j])), 0), 0) / (50 * 49);
const finer = squares(table.map((row, i) => row.map((v, j) => (i === j ? 0 : correlation * s[i] * s[j] - v))));
const day = (v: number) => (1.645 * v) / Math.sqrt(252);

export const facts: Fact[] = [
  ["guess: the-safest-mix-on-paper", lowest * realFactor(50, 60), 28.5, 0.05],
  ["guess: pulled-towards-the-average", 100 * best, 30, 0.5],
  ["guess: the-weights-calm-down", at30, 13.4, 0.1],
  ["numbers in the table of 50", (50 * 51) / 2, 1275, 0],
  ["observations per number", 3000 / 1275, 2.4, 0.05],
  ["numbers in the table of 500", (500 * 501) / 2, 125250, 0],
  ["teams of ten people", (10 * 9) / 2, 45, 0],
  ["teams of twenty people", (20 * 19) / 2, 190, 0],
  ["best team", 70 - 0.375 * 14, 64.75, 1e-9],
  ["replaced for the teams", 25 / 40, 0.625, 1e-9],
  ["error of a covariance", Math.sqrt((0.09 + 1) / 59), 0.136, 0.0005],
  ["range of a covariance", 1.96 * Math.sqrt(1.09 / 59), 0.27, 0.005],
  ["lowest possible", lowest, 11.2, 0.05],
  ["equal weights", equal, 15.6, 0.05],
  ["promise", lowest * promiseFactor(50, 60), 4.6, 0.05],
  ["promised variance", 100 * promiseFactor(50, 60) ** 2, 17, 0.1],
  ["real variance", realFactor(50, 60) ** 2, 6.4, 0.05],
  ["real against promised", realFactor(50, 60) / promiseFactor(50, 60), 6.2, 0.05],
  ["250 days: real against promised", realFactor(50, 250) / promiseFactor(50, 250), 1.25, 0.01],
  ["250 days: best share", 100 * parts(50, 250).best, 9, 0.1],
  ["bad day, promised", day(lowest * promiseFactor(50, 60)), 0.48, 0.005],
  ["bad day, real", day(lowest * realFactor(50, 60)), 2.95, 0.01],
  ["shown sample: promise", volatility(swing, shown), 4.6, 0.05],
  ["shown sample: largest weight", 100 * Math.max(...swing), 31, 0.5],
  ["shown sample: smallest weight", 100 * Math.min(...swing), -35, 0.5],
  ["shown sample: smallest eigenvalue", shownOwn[49], 9, 0.5],
  ["shown sample: after 30%", 0.7 * shownOwn[49] + 0.3 * average(shown), 350, 0.5],
  ["true smallest eigenvalue", own[49], 418, 0.5],
  ["smallest eigenvalue: times too small", own[49] / shownOwn[49], 47, 1],
  ["shown sample at 5%", volatility(safest(shrink(shown, 0.05)), table), 16, 0.5],
  ["average at 5%", after(0.05), 17, 0.2],
  ["at 5% more than half of the extra risk is gone", Number(lowest * realFactor(50, 60) - after(0.05) > 0.5 * (lowest * realFactor(50, 60) - lowest)), 1, 0],
  ["error at the best share", (100 * difference) / (luck + difference), 70, 0.5],
  ["finer target nearer to the truth than the plain one", Number(finer < difference), 1, 0],
  ["average variance", average(table), 1188, 0.5],
  ["noise edge, low", (1 - Math.sqrt(50 / 60)) ** 2, 0.008, 0.0005],
  ["noise edge, high", (1 + Math.sqrt(50 / 60)) ** 2, 3.7, 0.05],
  ["shrunk table on equal weights", Math.sqrt(0.7 * equal ** 2 + (0.3 * average(table)) / 50), 13.3, 0.05],
  ["problem 1", (30 * 31) / 2, 465, 0],
  ["problem 1: per number", 1800 / 465, 3.9, 0.05],
  ["problem 2: paper", promiseFactor(100, 250), 0.776, 0.0005],
  ["problem 2: truth", realFactor(100, 250), 1.29, 0.0005],
  ["problem 2: lowest", 8 / promiseFactor(100, 250), 10.3, 0.05],
  ["problem 2: real", (8 / promiseFactor(100, 250)) * realFactor(100, 250), 13.3, 0.05],
  ["problem 5", 0.3 / 0.7, 0.43, 0.005],
];
