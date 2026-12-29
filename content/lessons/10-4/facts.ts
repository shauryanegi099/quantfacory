import type { Fact } from "@/lib/lesson-types";
import { callRange, copyOf, D, FORWARD, LARGEST, MARKET, middleFrom, OUTCOMES, price, QUOTES, threeRange, weights } from "./maths";

const range = threeRange();
const third = [1 / 3, 1 / 3, 1 / 3];
const [a, b, c] = weights(middleFrom(3.8));
const cover = copyOf((S) => Math.max(S - 100, 0));
const wheel = (one: number, two: number, other: number) => (one + two - other) / 2;
/** The better outcome at which share and bank begin to allow free money. */
const turning = (rate: number) => 100 * Math.exp(rate);

export const facts: Fact[] = [
  ["guess: every-quote", callRange(100, 6).high - callRange(100, 6).low, 2.5, 0.05],
  ["wheel, stall 1: blue", wheel(5, 4, 7), 1, 0],
  ["wheel, stall 1: red", wheel(5, 7, 4), 4, 0],
  ["wheel, stall 1: green", wheel(4, 7, 5), 3, 0],
  ["wheel, stall 2: blue", wheel(3, 3, 9), -1.5, 0],
  ["share after a year in the bank", FORWARD, 105.13, 0.005],
  ["10% interest", turning(0.1), 110.52, 0.005],
  ["5% interest", turning(0.05), 105.13, 0.005],
  ["difference of the outer weights", weights(0.3)[2] - weights(0.3)[0], 0.0085, 5e-5],
  ["largest weight in the middle", LARGEST, 0.9915, 5e-5],
  ["range, low", range.low, 4.88, 0.005],
  ["range, high", range.high, 9.59, 0.005],
  ["range, low, over the weights", price(weights(LARGEST)), 4.88, 0.005],
  ["range, high, over the weights", price(weights(0)), 9.59, 0.005],
  ["cover: shares", cover.shares, 0.6667, 5e-5],
  ["cover: loan", -cover.cash, 57.07, 0.005],
  ["with the 110 call: weight of 90", a, 0.391, 5e-4],
  ["with the 110 call: weight of 105", b, 0.21, 5e-4],
  ["with the 110 call: weight of 120", c, 0.399, 5e-4],
  ["with the 110 call: price", price([a, b, c]), 8.6, 0.005],
  ["110 call, cover", MARKET.S0 / 3 - 30 * D, 4.8, 0.005],
  ["110 call at 5.20: middle weight", middleFrom(5.2), -0.085, 5e-4],
  ["110 call at 5.20: price of 1 at 105", D * middleFrom(5.2), -0.08, 0.005],
  ["equal weights: call", price(third), 7.93, 0.005],
  ["equal weights: share", D * (OUTCOMES.reduce((x, y) => x + y, 0) / 3), 99.88, 0.005],
  ["no quotes, low", callRange(100, 0).low, 4.88, 0.005],
  ["no quotes, high", callRange(100, 0).high, 34.96, 0.005],
  ["six quotes, low", callRange(100, 6).low, 8.83, 0.005],
  ["six quotes, high", callRange(100, 6).high, 11.37, 0.005],
  ["four quotes, low", callRange(100, 4).low, 6.69, 0.005],
  ["five quotes, low", callRange(100, 5).low, 8.83, 0.005],
  ["one quote, low", callRange(100, 1).low, 4.88, 0.005],
  ["strike 130, low", callRange(130, 6).low, 0.5, 0.005],
  ["strike 130, high", callRange(130, 6).high, 2.29, 0.005],
  ["quote 150 in Python", QUOTES[150], 0.36, 1e-9],
  ["quote 120 in Python", QUOTES[120], 3.25, 1e-9],
  ["quote 110 in Python", QUOTES[110], 6.04, 1e-9],
  ["quote 90 in Python", QUOTES[90], 16.7, 1e-9],
  ["quote 80 in Python", QUOTES[80], 24.59, 1e-9],
  ["quote 70 in Python", QUOTES[70], 33.54, 1e-9],
  ["missing outcome: loss", 60 - (2 / 3) * 60, 20, 1e-9],
  ["missing outcome: loan", 57.07 / D, 60, 0.005],
  ["Problem 1: blue", wheel(6, 5, 4), 3.5, 0],
  ["Problem 1: red", wheel(6, 4, 5), 2.5, 0],
  ["Problem 1: green", wheel(5, 4, 6), 1.5, 0],
  ["Problem 1: green after the change", wheel(5, 4, 10), -0.5, 0],
  ["Problem 2: highest call", 20 / 3, 6.67, 0.005],
  ["Problem 2: share", 40 * 0.4 + 50 * 0.4 + 70 * 0.2, 50, 1e-9],
  ["Problem 2: put", 5 * 0.4, 2, 1e-9],
  ["Problem 4: mixture", 0.4 * 8 + 0.6 * 9, 8.6, 1e-9],
];
