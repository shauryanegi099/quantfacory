import type { Fact } from "@/lib/lesson-types";
import { normInv, normPdf } from "@/lib/quant/normal";
import { atLeast, limit, normalShortfall, pairsChance, power, rareWorld, shortfall, twoDesks } from "./maths";

const A = [2, 3, 2, 4, 3, 2, 3, 4, 30, 3];
const B = [3, 2, 3, 2, 4, 3, 2, 3, 3, 40];
const both = A.map((x, i) => x + B[i]);
const rare = twoDesks("rare", 0, 1);
const same = twoDesks("shares", 1, 11);
const half = twoDesks("shares", 0.5, 11);
/** First number of days from which the test finds the error with 90%, always. */
function daysNeeded(p: number, truth: number): number {
  let first = 50;
  for (let n = 50; n <= 5000; n += 5) if (power(n, p, truth) < 0.9) first = n + 5;
  return first;
}
/** Hedged sold options lose 10,000 (x² − 1) for a normal x. */
const sold = (level: number) => {
  const c = normInv((1 + level) / 2);
  return (10000 * 2 * c * normPdf(c)) / (1 - level);
};
/** The bets of lesson 18.9: gain 5,000, or pay 500,000 with a chance of 0.9%. */
const one = (0.009 * 495000 - 0.001 * 5000) / 0.01;
const twice = 0.009 ** 2;
const two = (twice * 990000 + (0.01 - twice) * 490000) / 0.01;

export const facts: Fact[] = [
  ["guess: behind-the-limit", 1000 * rareWorld(200, 0.005).limit, 25700, 50],
  ["guess: same-days", shortfall(rare.both, 0.95), 100, 1e-9],
  ["guess: wrong-limit-found-out", 1300 / 250, 5.2, 1e-9],
  ["days until found, 99%", daysNeeded(0.01, 0.02), 1350, 5],
  ["days until found, 97.5%", daysNeeded(0.025, 0.05), 540, 5],
  ["found after one year, %", 100 * power(250, 0.01, 0.02), 38, 0.5],
  ["1.5% in place of 1%, eight years, %", 100 * power(2000, 0.01, 0.015), 60, 0.5],
  ["rare loss 50,000: shortfall", rareWorld(50, 0.005).shortfall, 39.45, 0.05],
  ["rare loss 200,000: shortfall", rareWorld(200, 0.005).shortfall, 114.45, 0.05],
  ["one desk: shortfall", shortfall(rare.a, 0.95), 80, 1e-9],
  ["one desk: limit", limit(rare.a, 0.95), 0, 0],
  ["both desks: limit", limit(rare.both, 0.95), 100, 0],
  ["same share twice", shortfall(same.both, 0.95) - 2 * shortfall(same.a, 0.95), 0, 1e-9],
  ["correlation one half: smaller", shortfall(half.both, 0.95) < shortfall(half.a, 0.95) + shortfall(half.b, 0.95) && limit(half.both, 0.95) < limit(half.a, 0.95) + limit(half.b, 0.95) ? 1 : 0, 1, 0],
  ["huts: limit A", limit(A, 0.9), 4, 0],
  ["huts: limit B", limit(B, 0.9), 4, 0],
  ["huts: limit of both", limit(both, 0.9), 33, 0],
  ["huts: shortfall of both", shortfall(both, 0.9), 43, 1e-9],
  ["normal, 99%", 10000 * normalShortfall(0.99), 26652, 0.5],
  ["normal, 97.5%", 10000 * normalShortfall(0.975), 23378, 0.5],
  ["normal limit, 99%", 10000 * normInv(0.99), 23263, 0.5],
  ["sold options, 99%", sold(0.99), 74492, 1],
  ["bet of 18.9: shortfall of one", one, 445000, 1e-6],
  ["bet of 18.9: shortfall of two", two, 494050, 1],
  ["5 breaks or more in 250 days, %", 100 * atLeast(5, 250, 0.01), 10.8, 0.05],
  ["10 breaks or more, %", 100 * atLeast(10, 250, 0.01), 0.025, 0.0005],
  ["7 breaks or more in 252 days, %", 100 * atLeast(7, 252, 0.01), 1.4, 0.05],
  ["two pairs in a row among 7 breaks, %", 100 * pairsChance(250, 7, 2), 0.96, 0.005],
  ["one pair among 7 breaks, %", 100 * pairsChance(250, 7, 1), 15.8, 0.05],
  ["problem 1: factor at 95%", normalShortfall(0.95), 2.063, 0.0005],
  ["problem 4: 4 breaks or fewer at 2%, %", 100 * (1 - atLeast(5, 250, 0.02)), 44, 0.5],
];
