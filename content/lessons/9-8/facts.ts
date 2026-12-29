import type { Fact } from "@/lib/lesson-types";
import { annuity, D0, discounts, FAIR, payerValue, run, shocksOf } from "./maths";

const later = discounts([0.02, 0.03, 0.04]);
const two = discounts([0.03, 0.05]);
const flat = (y: number, n: number) => (1 - (1 + y) ** -n) / y;
const first = run(shocksOf(17), 0.006, 0).floating;
const calm = run([], 0, 0);
/** Bond of lesson 9.2: ten years, coupon that matches 4%, priced at 6%. */
const old = 100 * Math.expm1(0.04) * ((1 - Math.exp(-0.6)) / Math.expm1(0.06)) + 100 * Math.exp(-0.6);
const market = [60, 95, 110, 70];

export const facts: Fact[] = [
  ["guess: loan-with-a-swap", 1e7 * (0.0345 - Math.round(first[0] * 1e4) / 1e4), 159_000, 1],
  ["guess: zero-on-day-one", 1e7 * (FAIR - 0.02), 145_000, 200],
  ["value after the first payment, from the simulation", calm.after[100], 145_122, 1],
  ["rink: average market price", market.reduce((a, b) => a + b) / 4, 83.75, 1e-9],
  ["rink: bill without the deal", market.reduce((a, b) => a + b) * 1000, 335_000, 1e-9],
  ["D1", D0[1], 0.9804, 5e-5],
  ["D2", D0[2], 0.9518, 5e-5],
  ["D3", D0[3], 0.9152, 5e-5],
  ["D4", D0[4], 0.8716, 5e-5],
  ["annuity", annuity(D0), 3.7191, 5e-5],
  ["fair rate, percent", 100 * FAIR, 3.4512, 5e-5],
  ["net, year 1", 1e7 * (0.02 - FAIR), -145_122, 0.5],
  ["net, year 2", 1e7 * (0.03 - FAIR), -45_122, 0.5],
  ["net, year 3", 1e7 * (0.04 - FAIR), 54_878, 0.5],
  ["net, year 4", 1e7 * (0.05 - FAIR), 154_878, 0.5],
  ["worth today, year 1", 1e7 * (0.02 - FAIR) * D0[1], -142_276, 0.5],
  ["worth today, year 2", 1e7 * (0.03 - FAIR) * D0[2], -42_949, 0.5],
  ["worth today, year 3", 1e7 * (0.04 - FAIR) * D0[3], 50_226, 0.5],
  ["worth today, year 4", 1e7 * (0.05 - FAIR) * D0[4], 134_999, 0.5],
  ["sum of what is received", 50_226 + 134_999, 142_276 + 42_949, 1e-9],
  ["reversed forwards", (100 * (1 - D0[4])) / annuity(discounts([0.05, 0.04, 0.03, 0.02])), 3.54, 0.005],
  ["one basis point", 1e7 * annuity(D0) * 1e-4, 3719, 0.5],
  ["quote of 3.60%", -payerValue(D0, 0.036), 55_333, 0.5],
  ["quote above fair, basis points", 1e4 * (0.036 - FAIR), 14.9, 0.05],
  ["after a year, one point lower: new rate", (100 * (1 - later[3])) / annuity(later), 2.977, 0.0005],
  ["after a year, one point lower: value", payerValue(later, FAIR), -134_999, 0.5],
  ["after a year, one point lower: annuity", annuity(later), 2.8475, 5e-5],
  ["rink at a floating rate of 6%", 1e7 * (0.06 - FAIR), 255_000, 200],
  ["old bond of 9.2 at 6%", old, 84.66, 0.005],
  ["gain on the swap of the bank", 100 - old, 15.34, 0.005],
  ["pension: value at 5%", 0.04 * flat(0.05, 30) * 100 + 100 * 1.05 ** -30, 84.6, 0.05],
  ["pension: cash needed", 100 - (0.04 * flat(0.05, 30) * 100 + 100 * 1.05 ** -30), 15.4, 0.05],
  ["problem 1: D1", two[1], 0.97087, 5e-6],
  ["problem 1: D2", two[2], 0.92464, 5e-6],
  ["problem 1: rate", (100 * (1 - two[2])) / annuity(two), 3.976, 0.0005],
  ["problem 1: net year 1", 1e6 * (0.03 - (1 - two[2]) / annuity(two)), -9756, 0.5],
  ["problem 1: net year 2", 1e6 * (0.05 - (1 - two[2]) / annuity(two)), 10_244, 0.5],
  ["problem 5: two-year rate", (100 * (1 - D0[2])) / (D0[1] + D0[2]), 2.4926, 5e-5],
  ["problem 5: forward swap rate", (100 * (D0[2] - D0[4])) / (D0[3] + D0[4]), 4.4878, 5e-5],
];
