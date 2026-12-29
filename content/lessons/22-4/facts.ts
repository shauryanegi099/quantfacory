import type { Fact } from "@/lib/lesson-types";
import { balances, borrowers, durationOf, payment, poolPrice, yearlySpeed } from "./maths";

const owed = balances(0.06);
const pay = 200_000 * payment(0.06);
const pool = (m: number) => poolPrice(m, yearlySpeed(6 - m));
const fixed = (m: number) => poolPrice(m, 0);
const newPay = 200_000 * owed[36] * payment(0.045, 324);
const D = durationOf(pool, 6) / 100;
const top = (never: number) => [12, 36, 60].map((m) => 100 * borrowers(1.7, never, 7).speed.subarray(m - 3, m + 4).reduce((a, b) => a + b / 7, 0));

export const facts: Fact[] = [
  ["guess: where-the-payment-goes", 200_000 * owed[180], 142_098, 1],
  ["guess: the-price-that-stops-rising", pool(4), 102.9, 0.05],
  ["payment", pay, 1199.1, 0.005],
  ["money back in the first payment", pay - 1000, 199.1, 0.005],
  ["share owed after half of the time", 100 * owed[180], 71, 0.1],
  ["years until half is paid back", owed.findIndex((b) => b <= 0.5 + 1e-9) / 12, 21, 1e-9],
  ["interest over 30 years", 360 * pay - 200_000, 231_676, 1],
  ["payment at 2%", 200_000 * payment(0.02), 739, 0.5],
  ["family: owed after three years", 200_000 * owed[36], 192_168, 1],
  ["family: new payment", newPay, 1025.64, 0.01],
  ["family: saves a month", pay - newPay, 173.46, 0.01],
  ["family: months until 4,000 are back", 4000 / (pay - newPay), 23, 0.1],
  ["nobody leaves, rate 4%", fixed(4), 126.8, 0.05],
  ["pool at 5%", pool(5), 102.65, 0.005],
  ["pool at 7%", pool(7), 92.9, 0.005],
  ["nobody leaves, rate 5%", fixed(5), 112.22, 0.005],
  ["nobody leaves, rate 7%", fixed(7), 89.71, 0.005],
  ["leavers at 4%", 100 * yearlySpeed(2), 48, 0.5],
  ["leavers at 6%", 100 * yearlySpeed(0), 7, 0.5],
  ["duration of the pool at 6%", 100 * D, 6.8, 0.05],
  ["duration of the pool at 5%", durationOf(pool, 5), -0.8, 0.05],
  ["duration at 6% if nobody leaves", durationOf(fixed, 6), 11.2, 0.05],
  ["hedge: gain of the sold bond, one point up", 100 * (1 - Math.exp(-D)), 6.62, 0.01],
  ["hedge: loss on the sold bond, one point down", 100 * (Math.exp(D) - 1), 7.08, 0.01],
  ["hedge: result, one point down", pool(5) - 100 - 100 * (Math.exp(D) - 1), -4.4, 0.05],
  ["hedge: result, one point up", pool(7) - 100 + 100 * (1 - Math.exp(-D)), -0.5, 0.05],
  ["interest only at 6%", poolPrice(6, yearlySpeed(0), "interest"), 37.7, 0.05],
  ["interest only at 5%", poolPrice(5, yearlySpeed(1), "interest"), 14.6, 0.05],
  ["interest only at 7%", poolPrice(7, yearlySpeed(-1), "interest"), 39.1, 0.05],
  ["waves: first is faster than the second", top(0.25)[0] > 1.3 * top(0.25)[1] ? 1 : 0, 1, 0],
  ["waves: second is faster than the third", top(0.25)[1] > 1.3 * top(0.25)[2] ? 1 : 0, 1, 0],
  ["problem 1: payment", 100_000 * payment(0.12, 12), 8884.88, 0.01],
  ["problem 2: monthly share", 100 * (1 - 0.94 ** (1 / 12)), 0.514, 0.0005],
  ["problem 5: value by the formula", 100 * (1 + 0.01 / 0.05), 120, 1e-9],
  ["problem 5: with leavers", 100 * (1 + 0.01 / (0.05 + 0.2)), 104, 1e-9],
];
