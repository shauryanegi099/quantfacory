import type { Fact } from "@/lib/lesson-types";
import { bestScale, binomial, centre, DROP, lakeRange, logStudent, lossLimit, nuRange, rateRange, returns, ridge, shareError, shareRange, spreadFactor } from "./maths";

const year = returns(250, 35);
const hill = ridge(year, 2, 40, 600);
const [low, high] = nuRange(hill);
const ten = returns(2500, 35);
const decade = ridge(ten, 2, 40, 600);
const limitTen = (nu: number) => lossLimit(0.001, nu, bestScale(ten, nu));
const limit = (nu: number) => lossLimit(0.001, nu, bestScale(year, nu));
const die = (sides: number) => 1 / sides ** 3;
const at = (N: number) => 100 * binomial(12, 60, 100 / N);
/** Average of g under a standard normal or Student t by adding up a fine grid */
const average = (g: (x: number) => number, nu: number) => {
  let sum = 0;
  for (let i = -200000; i <= 200000; i++) {
    const x = i * 0.001;
    sum += g(x) * Math.exp(logStudent([x], nu, 1)) * 0.001;
  }
  return sum;
};
const orders = rateRange(40).map((v) => 4 * v);
const calls = rateRange(24).map((v) => 3 * v);

export const facts: Fact[] = [
  ["guess: which-lake", (100 * 60) / 12, 500, 0],
  ["guess: a-long-ridge", high, 7.8, 0.05],
  ["guess: a-peak-at-the-edge", 100 * shareRange(0, 200)[1], 0.96, 0.005],
  ["cut: 1.96 squared over 2", 1.96 ** 2 / 2, DROP, 1e-3],
  ["cut as a share of the peak", Math.exp(-DROP), 0.147, 5e-4],
  ["die with 6 sides, one in", 1 / die(6), 216, 1e-9],
  ["die with 12 sides, one in", 1 / die(12), 1728, 1e-9],
  ["ratio of the dice", die(6) / die(12), 8, 1e-12],
  ["lake 500, chance of 12", at(500), 12.8, 0.05],
  ["lake 500, one in", 100 / at(500), 8, 0.2],
  ["lake range, low", Math.ceil(lakeRange(60, 12)[0]), 320, 0],
  ["lake range, high", Math.floor(lakeRange(60, 12)[1]), 888, 0],
  ["lake range with 600, low", Math.ceil(lakeRange(600, 120)[0]), 429, 0],
  ["lake range with 600, high", Math.floor(lakeRange(600, 120)[1]), 590, 0],
  ["orders, error", 4 / Math.sqrt(40), 0.63, 0.005],
  ["orders, low", orders[0], 2.9, 0.05],
  ["orders, high", orders[1], 5.4, 0.05],
  ["events for 10% precision", (1.96 / 0.1) ** 2, 384, 0.5],
  ["ridge, best nu", hill.best, 4.2, 0.05],
  ["ridge, low nu", low, 2.6, 0.05],
  ["ridge, limit at the low end", limit(low), 9.0, 0.05],
  ["ridge, limit at the best", limit(hill.best), 5.4, 0.05],
  ["ridge, limit at the high end", limit(high), 4.0, 0.05],
  ["ridge, true limit", lossLimit(0.001, 4, 0.8), 5.7, 0.05],
  ["ten years, low", nuRange(decade)[0], 3.5, 0.05],
  ["ten years, high", nuRange(decade)[1], 4.8, 0.05],
  ["ten years, limit at the low end", limitTen(nuRange(decade)[0]), 6.5, 0.05],
  ["ten years, limit at the high end", limitTen(nuRange(decade)[1]), 5.0, 0.05],
  ["position at the best, millions", 0.1 / (Number(limit(hill.best).toFixed(1)) / 100), 1.85, 0.005],
  ["position at the low end, millions", 0.1 / (limit(low) / 100), 1.11, 0.005],
  ["drop for two numbers together", -Math.log(0.05), 3.0, 0.005],
  ["share of samples in which the region holds the pair, percent", 100 * (1 - Math.exp(-DROP)), 85, 0.5],
  ["no failure in 200 at 0.96%", 100 * (1 - 0.009557) ** 200, 14.7, 0.05],
  ["rate with 5% chance of a clean record", 100 * (1 - 0.05 ** (1 / 200)), 1.5, 0.02],
  ["three over n", 300 / 200, 1.5, 0],
  ["loss a year at 1.5%", 1.5 * 0.6, 0.9, 1e-9],
  ["one failure in 250, best", 100 / 250, 0.4, 1e-12],
  ["one failure, high", 100 * shareRange(1, 250)[1], 1.75, 0.005],
  ["one failure, low", 100 * shareRange(1, 250)[0], 0.02, 0.005],
  ["one failure, minus 1.96 errors", 100 * (0.004 - 1.96 * shareError(1, 250)), -0.4, 0.05],
  ["one failure, plus 1.96 errors", 100 * (0.004 + 1.96 * shareError(1, 250)), 1.2, 0.05],
  ["calls, error", 3 / Math.sqrt(24), 0.61, 0.005],
  ["calls, low by errors", 3 - (1.96 * 3) / Math.sqrt(24), 1.8, 0.005],
  ["calls, high by errors", 3 + (1.96 * 3) / Math.sqrt(24), 4.2, 0.005],
  ["calls, low by the drop", calls[0], 1.96, 0.02],
  ["calls, high by the drop", calls[1], 4.36, 0.02],
  ["information about the centre at nu = 4", average((x) => ((5 * x) / (4 + x * x)) ** 2, 4), 5 / 7, 1e-6],
  ["information about the centre at nu = 3", average((x) => ((4 * x) / (3 + x * x)) ** 2, 3), 1 / centre(3).likelihood, 1e-6],
  ["centre at nu = 3, root", Math.sqrt(centre(3).likelihood), 1.22, 0.005],
  ["average at nu = 3, root", Math.sqrt(centre(3).average), 1.73, 0.005],
  ["days the average needs more at nu = 3", centre(3).average / centre(3).likelihood, 2, 1e-12],
  ["days the average needs more at nu = 4", centre(4).average / centre(4).likelihood, 1.43, 0.005],
  ["kurtosis of a t with 5", 3 + 6 / (5 - 4), 9, 0],
  ["factor for the spread at nu = 5", spreadFactor(9), 2, 1e-12],
  ["cut at the edge", 1.645 ** 2 / 2, 1.35, 0.005],
  ["gain of 1.2 against the edge cut: chance", 0.5 * 2 * (1 - 0.93937), 0.06, 0.002],
  ["quiz, coin 7 of 10 against a fair one", 7 * Math.log(0.7) + 3 * Math.log(0.3) - 10 * Math.log(0.5), 0.82, 0.005],
];
