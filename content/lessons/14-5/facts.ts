import type { Fact } from "@/lib/lesson-types";
import { normCdf, normPdf } from "@/lib/quant/normal";
import { impliedVol76 } from "@/lib/quant/options";
import { butterfly, chanceBelow, D, DAYS, density, draw, errorRow, F, noisyDensity, price, Q, realWorld } from "./maths";

const T = DAYS / 365;
const vol = (K: number) => impliedVol76(price(K, "put"), F, K, T, D, "put");
const s = vol(23_500);
const slope = (vol(23_501) - vol(23_499)) / 2;
const d1 = Math.log(F / 23_500) / (s * Math.sqrt(T)) + (s * Math.sqrt(T)) / 2;
const shortcut = normCdf(s * Math.sqrt(T) - d1);
const second = F * Math.sqrt(T) * normPdf(d1) * slope;

const errors = errorRow(113, 4);
const below = (h: number) => noisyDensity(22_000, 27_600, h, 0.5, errors).q.filter((v) => v < 0).length;
const falls = (dislike: number) => draw(realWorld(dislike), 240, 8).filter((m) => m < Math.log(0.94)).length;
const mean = realWorld(5).reduce((a, p) => a + p.w * Math.exp(p.m + p.s ** 2 / 2), 0);
const site = [0.4, 0.2, 0.15, 0.1, 0.09, 0.06];
const cover = (k: number) => 1000 * site.reduce((a, p, days) => a + p * Math.max(days - k, 0), 0);
const deal = (k: number) => (15 / 35) * Math.max(120 - k, 0) + (20 / 35) * Math.max(85 - k, 0);

export const facts: Fact[] = [
  ["guess: calls-build-a-distribution", (100 * (price(24_000, "call") - price(24_100, "call"))) / (100 * D), 86.1, 0.05],
  ["guess: small-errors-large-errors", below(100), 11, 0],
  ["guess: whose-probability", falls(5), 10, 0],
  ["scene: call 24,000", price(24_000, "call"), 1106.46, 0.005],
  ["scene: call 24,100", price(24_100, "call"), 1020.77, 0.005],
  ["scene: smallest call", price(27_600, "call"), 0.46, 0.005],
  ["scene: largest call", price(22_000, "call"), 2993, 0.5],
  ["scene: discount factor", D, 0.9947, 0.00005],
  ["scene: the real chance with dislike 5", 100 * chanceBelow(realWorld(5), 23_500), 4.1, 0.05],
  ["scene: the real chance with dislike 8", 100 * chanceBelow(realWorld(8), 23_500), 3.0, 0.05],
  ["scene: expected falls under Q", 240 * chanceBelow(Q, 23_500), 17, 0.5],
  ["question: the chance in the prices", 100 * chanceBelow(Q, 23_500), 6.9, 0.05],
  ["cover beyond day 0", cover(0), 1460, 1e-6],
  ["cover beyond day 1", cover(1), 860, 1e-6],
  ["cover beyond day 2", cover(2), 460, 1e-6],
  ["cover beyond day 3", cover(3), 210, 1e-6],
  ["cover beyond day 4", cover(4), 60, 1e-6],
  ["typo: day 1", (1460 - 2 * 860 + 540) / 1000, 0.28, 1e-9],
  ["typo: day 2", (860 - 2 * 540 + 210) / 1000, -0.01, 1e-9],
  ["typo: day 3", (540 - 2 * 210 + 60) / 1000, 0.18, 1e-9],
  ["the bias rule at 23,500, h = 200", butterfly(23_500, 200) / (D * 200 ** 2) - density(Q, 23_500), ((200 ** 2 / 12) * (density(Q, 23_510) - 2 * density(Q, 23_500) + density(Q, 23_490))) / 100, 2e-8],
  ["table: density per 100 points", 1e4 * density(Q, 23_500), 0.74, 0.005],
  ["table: error of the density", (1e4 * Math.sqrt(6) * 0.5) / (D * 100 ** 2), 1.23, 0.005],
  ["table: error of the chance", (100 * 0.5) / (Math.sqrt(2) * 100 * D), 0.36, 0.005],
  ["smile: volatility at 23,500", 100 * s, 17.6, 0.05],
  ["smile: the shortcut", 100 * shortcut, 11.5, 0.05],
  ["smile: the second part", -100 * second, 4.6, 0.055],
  ["smile: what remains is the chance", shortcut + second, chanceBelow(Q, 23_500), 1e-5],
  ["world: gain over the forward in a month, %", 100 * (mean - 1), 0.8, 0.05],
  ["compare: put 23,400", price(23_400, "put"), 58.05, 0.005],
  ["compare: put 23,600", price(23_600, "put"), 71.88, 0.005],
  ["compare: the bet from two puts", (price(23_600, "put") - price(23_400, "put")) / 2, 6.9, 0.05],
  ["easy: left slope", (1.1 - 0.5) / 5, 0.12, 1e-9],
  ["easy: right slope", (2.4 - 1.1) / 5, 0.26, 1e-9],
  ["easy: chance around 100", (1.1 - 4.8 + 4.7) / 5, 0.2, 1e-9],
  ["easy: the new quote", 1.1 - 5.8 + 4.7, 0, 1e-9],
  ["medium: put 23,000", price(23_000, "put"), 37.33, 0.005],
  ["medium: chance below 23,000", 100 * chanceBelow(Q, 23_000), 4.3, 0.05],
  ["medium: average shortfall", price(23_000, "put") / D / chanceBelow(Q, 23_000), 866, 1],
  ["medium: average end", 23_000 - 866, 22_130, 5],
  ["medium: largest chance at 20,000", (100 * 37.53) / 3000, 1.25, 0.002],
  ["medium: chance in the example", 100 * chanceBelow(Q, 20_000), 0.02, 0.004],
  ["interview: share", 1000 / 240, 4.2, 0.05],
  ["interview: standard error", 100 * Math.sqrt((0.042 * 0.958) / 240), 1.3, 0.05],
  ["verdict: chance of 120", 1500 / 35, 42.9, 0.05],
  ["verdict: second difference at 120", deal(115) - 2 * deal(120) + deal(125), 2.143, 0.001],
  ["verdict: density with h = 5", (deal(115) - 2 * deal(120) + deal(125)) / 25, 0.0857, 0.0001],
  ["verdict: density with h = 2.5", (deal(117.5) - 2 * deal(120) + deal(122.5)) / 6.25, 0.1714, 0.0001],
  ["verdict: no bend at 100", deal(95) - 2 * deal(100) + deal(105), 0, 1e-9],
  ["verdict: call 90", deal(90), 12.86, 0.005],
  ["verdict: call 100", deal(100), 8.57, 0.005],
  ["verdict: call 110", deal(110), 4.29, 0.005],
];
