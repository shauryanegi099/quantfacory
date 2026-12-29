import type { Fact } from "@/lib/lesson-types";
import { black76, impliedVol76 } from "@/lib/quant/options";
import { asVol, cashGamma, DAYS, fairVariance, gapError, howMany, INDEX, indexValue, month, parts, quote, ROW, rowStrikes, strikesWithin } from "./maths";

const { F, T, D, calm, wild, share } = INDEX;
const chance = [0.4, 0.25, 0.15, 0.1, 0.06, 0.04];
const covers = (d: number, last = 4) => Math.max(d, 0) + 2 * Array.from({ length: last }, (_, i) => Math.max(d - i - 1, 0)).reduce((s, x) => s + x, 0);
const cover = (K: number) => chance.reduce((s, p, d) => s + p * Math.max(d - K, 0), 0);
const strip = (move: number) => 2 * (move - Math.log(1 + move));
const swap = (move: number) => Math.log(1 + move) ** 2;
const row = (S: number, gap: number, days: number, rule = "square") =>
  rowStrikes(gap).reduce((s, K) => s + (howMany(K, rule) * gap * cashGamma(S, K, ROW.vol * Math.sqrt(days / 365))) / 10, 0);
const fair = 100 * Math.sqrt(fairVariance);
const wide = indexValue(strikesWithin(0.2, 0.2, 100));
const last = (fall: number) => {
  const m = month(fall, 14);
  return { swap: m.swap[DAYS], hedge: m.hedge[DAYS] };
};
const QUIET = 0.04 / 12;
const pencil = [23_000, 24_000, 25_000, 26_000, 27_000];
const N = 10e6;
const contracts = (K: number) => (N * 2 * 100) / (T * K * K);
const loss = ((swap(-0.2) - strip(-0.2)) / T) * N;
const extra = (days: number) => (0.0024 ** 2 * 365) / days;

export const facts: Fact[] = [
  ["guess: a-row-of-lamps", howMany(50, "square"), 4, 1e-9],
  ["guess: squares-against-the-hedge", 100 * asVol(last(-0.2).swap), 80, 0.5],
  ["guess: index-from-a-price-list", fair - indexValue(strikesWithin(0.05, 0.05, 100)), 1.3, 0.05],
  ["cover 0", cover(0), 1.29, 1e-9],
  ["cover 1", cover(1), 0.69, 1e-9],
  ["cover 2", cover(2), 0.34, 1e-9],
  ["cover 3", cover(3), 0.14, 1e-9],
  ["cover 4", cover(4), 0.04, 1e-9],
  ["price of the frost bill", cover(0) + 2 * (cover(1) + cover(2) + cover(3) + cover(4)), 3.71, 1e-9],
  ["average of the squares", chance.reduce((s, p, d) => s + p * d * d, 0), 3.71, 1e-9],
  ["covers up to 2", cover(0) + 2 * (cover(1) + cover(2)), 3.35, 1e-9],
  ["pays at 3", covers(3), 9, 1e-9],
  ["pays at 2.5", covers(2.5), 6.5, 1e-9],
  ["pays at 5 without 3 and 4", covers(5, 2), 19, 1e-9],
  ["row, 91 days, at 60", row(60, 10, 91), 1000, 5],
  ["row, 91 days, at 120", row(120, 10, 91), 1000, 5],
  ["same number: 120 against 60", row(120, 10, 91, "same") / row(60, 10, 91, "same"), 4, 0.05],
  ["log move of -20%, months of 20%", swap(-0.2) / QUIET, 15, 0.1],
  ["variance of the month, times", last(-0.2).swap / QUIET, 16, 0.15],
  ["the hedge is short by, months", (last(-0.2).swap - last(-0.2).hedge) / QUIET, 1, 0.06],
  ["no jump: swap", last(0).swap / QUIET, 1, 1e-9],
  ["no jump: hedge", last(0).hedge / QUIET, 1, 0.01],
  ["log of a rise of 20%", Math.log(1.2), 0.18, 0.005],
  ["swap, -5%", swap(-0.05), 0.00263, 0.000005],
  ["strip, -5%", strip(-0.05), 0.00259, 0.000005],
  ["swap, -20%", swap(-0.2), 0.04979, 0.000005],
  ["strip, -20%", strip(-0.2), 0.04629, 0.000005],
  ["difference, -20%", strip(-0.2) - swap(-0.2), -0.00351, 0.000005],
  ["swap, +20%", swap(0.2), 0.03324, 0.000005],
  ["strip, +20%", strip(0.2), 0.03536, 0.000005],
  ["difference, +20%", strip(0.2) - swap(0.2), 0.00212, 0.000005],
  ["difference, -10%", strip(-0.1) - swap(-0.1), -0.0004, 0.00005],
  ["expected variance", fairVariance, 0.02304, 1e-12],
  ["found by the strip", (wide / 100) ** 2, 0.02306, 0.000005],
  ["root", fair, 15.18, 0.005],
  ["average volatility", 100 * ((1 - share) * calm + share * wild), 14.4, 1e-9],
  ["implied at the forward", 100 * (impliedVol76(quote(F), F, F, T, D, "call") ?? 0), 14.4, 0.005],
  ["options at 25,000", contracts(25_000), 39, 0.5],
  ["options at 20,000", contracts(20_000), 61, 0.5],
  ["cost of the strip, thousands", (N * D * 0.02306) / 1000, 229, 0.5],
  ["client receives at 20%", N * (0.04 - 0.02306), 169400, 1],
  ["client pays at 12%", N * (0.02306 - 0.0144), 86600, 1],
  ["index, 5% each side", indexValue(strikesWithin(0.05, 0.05, 100)), 13.9, 0.05],
  ["variance missing at 5%, %", 100 * (1 - (indexValue(strikesWithin(0.05, 0.05, 100)) / fair) ** 2), 16, 0.5],
  ["index, 5% below and 20% above", indexValue(strikesWithin(0.05, 0.2, 100)), 14.6, 0.05],
  ["index, strikes 1,000 apart", indexValue(strikesWithin(0.2, 0.2, 1000)), 16.2, 0.05],
  ["index, strikes 500 apart, error", indexValue(strikesWithin(0.2, 0.2, 500)) - fair, 0.26, 0.005],
  ["gap rule, 500", gapError(500), 0.0008, 0.00005],
  ["index 4%, 100 apart, error", indexValue(strikesWithin(0.04, 0.04, 100)) - fair, -1.72, 0.005],
  ["index 4%, 1,000 apart, error", indexValue(strikesWithin(0.04, 0.04, 1000)) - fair, 0.29, 0.005],
  ["swap costs after -20%, millions", ((swap(-0.2) / T) * N) / 1e6, 6.06, 0.005],
  ["strip brings, millions", ((strip(-0.2) / T) * N) / 1e6, 5.63, 0.005],
  ["hole, thousands", loss / 1000, 426, 0.7],
  ["hole for fifty, millions", (50 * loss) / 1e6, 21, 0.4],
  ["hole per year of variance", (swap(-0.2) - strip(-0.2)) / T, 0.043, 0.0005],
  ["hole after +20%", (strip(0.2) - swap(0.2)) / T, 0.026, 0.0005],
  ["true gap a month", fairVariance - (0.9 * calm ** 2 + 0.1 * wild ** 2), 0.0043, 0.00005],
  ["problem 1, 18%", 2e6 * (0.18 ** 2 - 0.15 ** 2), 19800, 1e-6],
  ["problem 1, 12%", 2e6 * (0.12 ** 2 - 0.15 ** 2), -16200, 1e-6],
  ["problem 2, price at 23,000", quote(23_000), 19.63, 0.005],
  ["problem 2, price at 24,000", quote(24_000), 95.82, 0.005],
  ["problem 2, price at 25,000", quote(25_000), 409.52, 0.005],
  ["problem 2, price at 26,000", quote(26_000), 105.98, 0.006],
  ["problem 2, price at 27,000", quote(27_000), 26.64, 0.005],
  ["problem 2, 2/(TD)", 2 / (T * D), 24.46, 0.005],
  ["problem 2, sum of the terms", (1e4 * parts(pencil).reduce((s, x) => s + x, 0) * T * D) / 2, 10.52, 0.005],
  ["problem 2, index", indexValue(pencil), 16, 0.05],
  ["problem 2, too short a list takes away", indexValue(strikesWithin(0.08, 0.08, 100)) - fair, -0.4, 0.05],
  ["problem 2, gap rule", gapError(1000), 0.0032, 0.00005],
  ["problem 2, gap in points", 100 * Math.sqrt(fairVariance + gapError(1000)) - fair, 1, 0.05],
  ["problem 5, term at 30 days", extra(30), 0.00007, 0.000005],
  ["problem 5, points at 30 days", (100 * extra(30)) / (2 * 0.152), 0.02, 0.005],
  ["problem 5, term at 3 days", extra(3), 0.0007, 0.00005],
  ["problem 5, points at 3 days", (100 * extra(3)) / (2 * 0.152), 0.23, 0.005],
  ["quote is a mixture", 0.8 * black76(F, F, T, calm, D, "call") + 0.2 * black76(F, F, T, wild, D, "call"), quote(F), 1e-9],
];
