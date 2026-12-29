import type { Fact } from "@/lib/lesson-types";
import { bill, ETA, halfLine, halfRoot, left, lineCost, rootCost, SHARES, slowWins } from "./maths";

/** Christmas trees: discounts and variance of a plan. */
const trees = (plan: number[]) => {
  let rest = 60;
  let variance = 0;
  for (const n of plan) variance += 16 * (rest -= n) ** 2;
  return { bill: plan.reduce((s, n) => s + 0.1 * n * n, 0), risk: Math.sqrt(variance) };
};
const even = bill(0);
const single = bill(0, SHARES, 1);
const bent = bill(0.3735);
const kappa = Math.sqrt((1e-6 * 4) / ETA);
const gain = (part: number) => part * (0.002 - rootCost(part));

export const facts: Fact[] = [
  ["guess: fast-or-slow", even.risk, 258000, 500],
  ["guess: patience-to-hurry", bent.risk, 215000, 500],
  ["guess: two-rules-of-impact", 10000 * rootCost(0.09), 40, 1e-9],
  ["5% more on average", bent.average / even.average, 1.05, 0.0005],
  ["17% less risk", 100 * (1 - bent.risk / even.risk), 17, 0.5],
  ["bent plan: sold on the first day, %", 100 * (1 - left(1, 0.3735)), 33, 0.5],
  ["even plan, average", even.average, 18500, 1e-6],
  ["one day, average", single.average, 42500, 1e-6],
  ["one day, risk", single.risk, 115000, 500],
  ["bent plan with the same average bill", bill(2).average, 42500, 1],
  ["and its risk", bill(2).risk, 100000, 1],
  ["slow plan is cheaper, %", 100 * slowWins(2), 55, 0.5],
  ["slow plan is cheaper, quiet share, %", 100 * slowWins(0.25), 82, 0.5],
  ["hurry", kappa, 1.15, 0.006],
  ["clock", 1 / kappa, 0.87, 0.005],
  ["proportional rule at 9%", 10000 * lineCost(0.09), 120, 1e-6],
  ["both rules at 1%", 10000 * lineCost(0.01), 13, 0.4],
  ["root rule at 0.1%", 10000 * rootCost(0.001), 4, 0.3],
  ["half sold, 1% of the volume", halfRoot(0.01), 1.1, 0.01],
  ["half sold, 16% of the volume", halfRoot(0.16), 0.4, 0.04],
  ["half sold, proportional", halfLine, 1.3, 0.04],
  ["trees: even", trees([20, 20, 20]).risk, 179, 0.5],
  ["trees: 30, 20, 10", trees([30, 20, 10]).risk, 126, 0.5],
  ["trees: 40, 15, 5", trees([40, 15, 5]).risk, 82, 0.5],
  ["trees: discounts of the third plan", trees([40, 15, 5]).bill, 185, 1e-9],
  ["best size of an idea is 1%", gain(0.01) > gain(0.011) && gain(0.01) > gain(0.009) ? 1 : 0, 1, 0],
  ["problem 1: bill", 50000 - (800 * 49.75 - 8 + 200 * 49.4), 328, 1e-6],
  ["problem 2: left after a day", 50000 * left(1, 1, 2), 16200, 20],
  ["problem 2: twice the volatility", 50000 * left(1, 2, 2), 6600, 50],
  ["problem 5: days", 2 * Math.sqrt((3e-6 * 1e5) / 0.05), 4.9, 0.01],
];
