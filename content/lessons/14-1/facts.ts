import { blackScholes, impliedVol76 } from "@/lib/quant/options";
import { normCdf } from "@/lib/quant/normal";
import { mean, std } from "@/lib/quant/stats";
import type { Fact } from "@/lib/lesson-types";
import { independent, months, priceAt, QUOTES, realised, shortfall, standsFor, typicalError } from "./maths";

const many = months(20_000, 21, false, 141).map((m) => realised(m));
const quarter = months(20_000, 63, false, 142).map((m) => realised(m));
const fat = months(20_000, 21, true, 143).map((m) => realised(m));
const off = (v: number[]) => (100 * v.filter((x) => Math.abs(x - 0.2) > 0.02).length) / v.length;

/** Chance of at most k breakdowns among n machines. */
function atMost(k: number, n: number, p: number): number {
  let term = (1 - p) ** n;
  let sum = term;
  for (let i = 1; i <= k; i++) sum += term *= (((n - i + 1) / i) * p) / (1 - p);
  return sum;
}

/** The coin of problem 6: 15% or 25%, one year, forward 100. */
const coin = (K: number) => (blackScholes({ S: 100, K, T: 1, r: 0, sigma: 0.15, kind: "call" }) + blackScholes({ S: 100, K, T: 1, r: 0, sigma: 0.25, kind: "call" })) / 2;
const coinVol = (K: number) => 100 * impliedVol76(coin(K), 100, K, 1, 1, "call");
const plain = (K: number) => blackScholes({ S: 100, K, T: 1, r: 0, sigma: 0.2, kind: "call" });
const oneMonth = (sigma: number) => blackScholes({ S: 100, K: 100, T: 1 / 12, r: 0.05, sigma, kind: "call" });
const five = [1, -2, 0.5, 1.5, -1];
const squares = five.reduce((a, b) => a + b * b, 0);
const [ALL, FEW, N, M] = [0.039621, 0.0034543, 453_600, 1512];
const noise = (ALL - FEW) / (N - M);

export const facts: Fact[] = [
  ["guess: fair-quote-wrong-month", off(many), 52, 1.2],
  ["guess: four-prices-one-scale", priceAt(QUOTES[1], 0.2), 1.15, 0.006],
  ["guess: windows-that-overlap", independent(252, 21), 12, 0.5],
  ["caption: 63 days, share off by more than 2 points", off(quarter), 26, 1.2],
  ["caption: narrower by root 3", std(many) / std(quarter), Math.sqrt(3), 0.03],
  ["caption: fat tails, most months too low", (100 * fat.filter((v) => v < 0.2).length) / fat.length, 60, 3],
  ["error 21 days, normal", 100 * typicalError(0.2, 21), 3.1, 0.02],
  ["error 63 days, normal", 100 * typicalError(0.2, 63), 1.8, 0.02],
  ["error 252 days, normal", 100 * typicalError(0.2, 252), 0.9, 0.02],
  ["error 21 days, fat", 100 * typicalError(0.2, 21, 6), 4.9, 0.03],
  ["error 63 days, fat", 100 * typicalError(0.2, 63, 6), 2.8, 0.03],
  ["error 252 days, fat", 100 * typicalError(0.2, 252, 6), 1.4, 0.02],
  ["average of the measured volatility, 21 days", 100 * mean(many), 100 * 0.2 * shortfall(21), 0.06],
  ["scene: one-year call", 100 * standsFor(QUOTES[0]), 20, 0.05],
  ["scene: one-week call", 100 * standsFor(QUOTES[1]), 24, 0.1],
  ["scene: put at 90", 100 * standsFor(QUOTES[2]), 27, 0.05],
  ["scene: call at 110", 100 * standsFor(QUOTES[3]), 18, 0.05],
  ["warranty: television", (100 * 24) / 600, 4, 1e-9],
  ["warranty: dishwasher", (100 * 36) / 400, 9, 1e-9],
  ["warranty: coffee machine", (100 * 12) / 80, 15, 1e-9],
  ["warranty: record", (100 * 9) / 150, 6, 1e-9],
  ["warranty: error of the record", 100 * Math.sqrt((0.06 * 0.94) / 150), 1.9, 0.05],
  ["warranty: chance of 9 or fewer of 150 at a rate of 9%, one in", 1 / atMost(9, 150, 0.09), 8, 0.4],
  ["coin: implied volatility at 100", coinVol(100), 19.99, 0.01],
  ["coin: root of the average variance", 100 * Math.sqrt((0.15 ** 2 + 0.25 ** 2) / 2), 20.6, 0.03],
  ["coin: implied volatility at 80", coinVol(80), 20.8, 0.05],
  ["coin: implied volatility at 120", coinVol(120), 20.5, 0.05],
  ["coin: price at 80", coin(80), 21.33, 0.006],
  ["coin: price at 120", coin(120), 2.3, 0.006],
  ["coin: price at 80 for 20%", plain(80), 21.19, 0.006],
  ["coin: price at 120 for 20%", plain(120), 2.15, 0.006],
  ["coin: 100 at 15%", 100 * (2 * normCdf(0.075) - 1), 5.979, 0.001],
  ["coin: 100 at 25%", 100 * (2 * normCdf(0.125) - 1), 9.948, 0.001],
  ["overlap: agreement of neighbours, percent", 100 * (1 - 1 / 21), 95, 0.3],
  ["Friday: volatility on the calendar clock", 20 * Math.sqrt(1 / 252 / (3 / 365)), 13.9, 0.05],
  ["nights: a quarter of the variance missing", 20 * Math.sqrt(0.75), 17.3, 0.05],
  ["compare: quote with the results day", 100 * Math.sqrt((20 * 0.19 ** 2 + 252 * 0.035 ** 2) / 21), 22.2, 0.05],
  ["compare: error of 19%", 19 / Math.sqrt(42), 3, 0.1],
  ["compare: naive error", 3 / Math.sqrt(252), 0.19, 0.002],
  ["compare: honest error", 3 / Math.sqrt(12), 0.87, 0.005],
  ["compare: standard errors from 0", 1.2 / (3 / Math.sqrt(12)), 1.4, 0.02],
  ["python: price at 13.2%", oneMonth(0.132), 1.73, 0.01],
  ["python: price at 24.6%", oneMonth(0.246), 3.04, 0.01],
  ["one day of 6% in the window", 100 * Math.sqrt((20 * 0.2 ** 2 + 252 * 0.06 ** 2) / 21), 28.5, 0.05],
  ["easy: realised volatility", Math.sqrt((squares / 5) * 252), 20.7, 0.03],
  ["easy: error", Math.sqrt((squares / 5) * 252) / Math.sqrt(10), 6.5, 0.06],
  ["easy: divided by n - 1", Math.sqrt((squares / 4) * 252), 23.1, 0.05],
  ["event: move on the day, percent", 100 * Math.sqrt((10 * 0.09 - 9 * 0.04) / 252), 4.6, 0.04],
  ["event: a normal day, percent", 20 / Math.sqrt(252), 1.26, 0.002],
  ["interview: error of 17%", 17 / Math.sqrt(42), 2.6, 0.03],
  ["noisy prices: twice the squared bounce, times 1e8", 1e8 * noise, 8, 0.005],
  ["noisy prices: bounce, percent", 100 * Math.sqrt(noise / 2), 0.02, 1e-5],
  ["noisy prices: volatility", 100 * Math.sqrt(12 * (FEW - M * noise)), 20, 0.01],
  ["noisy prices: all prices", 100 * Math.sqrt(12 * ALL), 69, 0.1],
  ["noisy prices: five minutes", 100 * Math.sqrt(12 * FEW), 20.4, 0.05],
  ["quiz: 10% then 30%", 100 * Math.sqrt((0.01 + 0.09) / 2), 22.4, 0.05],
  ["quiz: days for half a point", 20 ** 2 / (2 * 0.5 ** 2), 800, 1],
];
