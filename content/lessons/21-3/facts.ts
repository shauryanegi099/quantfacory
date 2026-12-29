import type { Fact } from "@/lib/lesson-types";
import { best, join, market, PICKED, quoteFor, reports, type Rule } from "./maths";

const fees = (how: "inner" | "left" | "grouped") => join(how).reduce((a, r) => a + r.fee, 0);
const cost = (rule: Rule, seed: number) => {
  const m = market(seed);
  return m.trades.reduce((a, t) => a + t.price - m.mid[quoteFor(m, t.at, rule)], 0) / m.trades.length;
};
/** Average gain a month over many made-up histories. */
const gain = (which: "first" | "final") => {
  let [sum, n] = [0, 0];
  for (let seed = 1; seed <= 100; seed++)
    for (const m of reports(seed)) {
      sum += best(m[which]).reduce((a, i) => a + m.gain[i], 0) / PICKED;
      n++;
    }
  return sum / n;
};
const shown = reports(1);

export const facts: Fact[] = [
  ["guess: rows-that-multiply", fees("inner"), 170, 0],
  ["guess: last-known-quote", cost("after", 1), 2, 1e-9],
  ["guess: what-was-known", gain("final"), 1.9, 0.05],
  ["LEFT JOIN", fees("left"), 195, 0],
  ["grouped first", fees("grouped"), 100, 0],
  ["last quote before", cost("before", 1), 5, 1e-9],
  ["nearest quote lies between", Number(cost("nearest", 1) > 2 && cost("nearest", 1) < 5), 1, 0],
  ["gain with the numbers of the day", gain("first"), 0, 0.05],
  ["gain in the picture, known numbers", shown.reduce((a, m) => a + best(m.first).reduce((b, i) => b + m.gain[i], 0) / PICKED, 0) / shown.length, 0.1, 0.05],
  ["flower shop", 150 + 60 + 2 * 120 + 70, 520, 0],
  ["cost of the desk, last quote", (1500 * 200 * 5) / 100, 15_000, 0],
  ["cost of the desk, next quote", (1500 * 200 * 2) / 100, 6_000, 0],
  ["saving with the other broker", 1500 * 200 * 0.015, 4_500, 1e-6],
  ["average price of AAA, weighted", (100 * 50.1 + 30 * 50.4 + 20 * 50.5) / 150, 50.21, 0.005],
  ["average price of AAA, plain", (50.1 + 50.4 + 50.5) / 3, 50.33, 0.005],
  ["rows with one share twice", 19 * 50 + 2 * 50, 1050, 0],
  ["volume too high, %", (100 * 6000) / 80_000, 7.5, 1e-9],
  ["all rows, days", (1e7 * 1e8) / 1e8 / 86_400, 116, 0.5],
  ["looks in the index", Math.log2(1e8), 26.6, 0.05],
  ["with the index, seconds", (1e7 * Math.log2(1e8)) / 1e8, 3, 0.4],
  ["fall after one new share for four, %", 100 * (1 - 1 / 1.25), 20, 1e-9],
];
