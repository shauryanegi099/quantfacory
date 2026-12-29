import type { Fact } from "@/lib/lesson-types";
import { callAfter, contact, early, hill, interest, late, line, straight, tighten, calledFrom } from "./maths";

const premium = (x = {}) => early(x) - late(x);
const fine = (x = {}) => line({ n: 3000, ...x }).level;
const today = fine()[0];
const below = interest(5, 20_000);
const slope = (a: number) => -hill(a) / (50 - a);
const move = (0.2 * 90) / Math.sqrt(252);

export const facts: Fact[] = [
  ["guess: cable-over-a-hill", contact(tighten(161)[160]), 10, 0.6],
  ["guess: one-of-two-is-zero", line({ q: 0.08, n: 3000 }).level[2999], 62.5, 0.3],
  ["guess: interest-below-the-line", 252 * below.below, 27, 1],
  ["cable from 4 m", slope(4), -0.192, 0.0005],
  ["cable from 10 m", slope(10), -0.2, 1e-9],
  ["cable from 20 m", slope(20), -0.1667, 0.0005],
  ["height at 4 m", hill(4), 8.84, 1e-9],
  ["cable from 4 m is inside the hill at 10 m", Number(straight(10, 4) < hill(10)), 1, 0],
  ["equation of the cable at 10", 0.01 * 100 - 10 + 9, 0, 1e-12],
  ["American put", early(), 6.09, 0.001],
  ["European put", late(), 5.5735, 0.0005],
  ["premium", premium(), 0.517, 0.001],
  ["premium, part of the European price", (100 * premium()) / late(), 9, 0.4],
  ["premium with dividends of 8%", premium({ q: 0.08 }), 0.001, 0.0003],
  ["time below the line, years", below.below, 0.11, 0.004],
  ["interest lost on paths", below.mean[20_000], 0.517, 0.02],
  ["line today", today, 80.9, 0.05],
  ["line today, q = 5%", fine({ q: 0.05 })[0], 70.7, 0.05],
  ["line today, sigma = 40%", fine({ sigma: 0.4 })[0], 58.5, 0.5],
  ["line today, sigma = 10%", fine({ sigma: 0.1 })[0], 92.7, 0.3],
  ["premium, sigma = 40%", premium({ sigma: 0.4 }), 0.52, 0.005],
  ["line at the end of a call, q = 5%", fine({ q: 0.05, kind: "call" })[2999], 100, 0.8],
  ["dividends at 90, a year", 0.08 * 90, 7.2, 1e-9],
  ["interest on the strike for a quarter", 100 * (1 - Math.exp(-0.05 / 4)), 1.24, 0.005],
  ["call used from, D = 5", calledFrom(5, 0.25), 104.14, 0.005],
  ["call with D = 1.2", Number(calledFrom(1.2, 0.25) === Infinity), 1, 0],
  ["call at 105 after the dividend", callAfter(105, 0.25), 7.92, 0.005],
  ["10,000 calls", 10_000 * (10 - callAfter(105, 0.25)), 20_771, 1],
  ["sold at 5.80, believed", 100_000 * (5.8 - late()), 22_650, 5],
  ["sold at 5.80, true", 100_000 * (early() - 5.8), 29_040, 100],
  ["interest of the seller for a month", (1e6 * 0.05) / 12, 4_170, 5],
  ["gamma just above the line", 10 / (0.04 * today ** 2), 0.038, 0.0005],
  ["gamma against the European one", 10 / (0.04 * today ** 2) / 0.01876, 2, 0.05],
  ["problem 1, line", (0.03 * 200) / 0.04, 150, 1e-9],
  ["problem 1, a week", (2 * 1000 * 7) / 365, 38, 0.4],
  ["problem 2, limit", 100 * (1 - Math.exp(-0.05)), 4.88, 0.005],
  ["problem 2, premium at a share price of 20", premium({ S: 20 }), 4.88, 0.005],
  ["problem 4, waiting", 40 * Math.exp(-0.0125), 39.5, 0.005],
  ["problem 6, move of a day", move, 1.134, 0.0005],
  ["problem 6, gain", (0.4 * move) / Math.sqrt(2 * Math.PI), 0.18, 0.002],
  ["problem 6, cost", 5 / 252, 0.02, 0.0002],
  ["quiz, line", (0.04 * 100) / 0.05, 80, 1e-9],
  ["dividend dates: interest until the payment is worth 1 after this many years", Math.log(1.01) / 0.05, 0.199, 0.0005],
  ["dividend dates: part of the year with a line", 3 * (0.25 - Math.log(1.01) / 0.05) + 0.125, 0.28, 0.003],
];
