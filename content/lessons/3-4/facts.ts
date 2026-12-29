import type { Fact } from "@/lib/lesson-types";
import { normCdf } from "@/lib/quant/normal";
import { betaBeats, betaBelow, betaRange, blend, coverageOfTheBest, funds, PRIOR_A, SE } from "./maths";

const hired = blend(12, 5);
const all = funds(400, 24);
const best = [...all].sort((a, b) => b.record - a.record).slice(0, 20);
const average = (k: "record" | "skill") => best.reduce((s, f) => s + f[k] / 20, 0);
const holds = (list: typeof all, credible: boolean) =>
  list.filter((f) => {
    const { guess, spread } = blend(f.record, SE);
    return credible ? Math.abs(f.skill - guess) <= 1.96 * spread : Math.abs(f.skill - f.record) <= 1.96 * SE;
  }).length;
const choose = (n: number, k: number): number => (k === 0 ? 1 : (choose(n - 1, k - 1) * n) / k);
const stubborn = betaRange(600 + 176, 200 + 24);

export const facts: Fact[] = [
  ["guess: one-review-at-a-time", (100 * (PRIOR_A + 4)) / 20, 80, 1e-9],
  ["guess: where-the-beam-balances", hired.guess, 1.7, 0.05],
  ["guess: ranges-of-the-winners", 100 * coverageOfTheBest(0.05, 1.6448536), 57, 0.5],
  ["town between 65% and 85%", betaBelow(0.85, 12, 4) - betaBelow(0.65, 12, 4), 0.65, 0.01],
  ["town, standard deviation", 100 * Math.sqrt((0.75 * 0.25) / 17), 10.5, 0.01],
  ["café B, best guess", (100 * 188) / 216, 87.0, 0.05],
  ["A better than B", 100 * betaBeats(16, 4, 188, 28), 23.2, 0.05],
  ["A better than B without the town", 100 * betaBeats(5, 1, 177, 25), 48, 0.05],
  ["A after 15 good reviews", (100 * 27) / 31, 87.1, 0.05],
  ["A after 15 is ahead, after 14 not", Number(27 / 31 > 188 / 216) + Number(26 / 30 < 188 / 216), 2, 0],
  ["weight of 200 reviews", (100 * 200) / 216, 93, 0.5],
  ["gloomy reader after 200", (100 * (4 + 176)) / 216, 83.3, 0.05],
  ["the two readers differ by", (100 * 8) / 216, 3.7, 0.05],
  ["stubborn reader", (100 * (600 + 176)) / 1000, 78, 0.5],
  ["raw share outside the stubborn range", Number(0.88 > stubborn[1]), 1, 0],
  ["weight of the record", hired.w, 0.138, 0.0005],
  ["best guess", hired.guess, 1.66, 0.005],
  ["spread of the belief", hired.spread, 1.86, 0.005],
  ["credible range, low", hired.guess - 1.96 * hired.spread, -2.0, 0.05],
  ["credible range, high", hired.guess + 1.96 * hired.spread, 5.3, 0.05],
  ["chance of any skill", 100 * normCdf(hired.guess / hired.spread), 81, 0.5],
  ["chance of beating the fee", 100 * (1 - normCdf((2 - hired.guess) / hired.spread)), 43, 0.5],
  ["p-value of the record", 2 * (1 - normCdf(2.4)), 0.016, 0.0005],
  ["after the fee", hired.guess - 2, -0.3, 0.05],
  ["years for half of the weight", (10 / 2) ** 2, 25, 1e-9],
  ["ten years of 12% in a world of 1 point", blend(12, 10 / Math.sqrt(10), 0, 1).guess, 1, 0.1],
  ["record in a world of 6 points: weight", 100 * blend(12, 5, 0, 6).w, 59, 0.5],
  ["record in a world of 6 points: guess", blend(12, 5, 0, 6).guess, 7.1, 0.05],
  ["best 20: average record", average("record"), 11.6, 0.05],
  ["best 20: average true skill", average("skill"), 1.5, 0.05],
  ["best 20: best guess", average("record") * hired.w, 1.6, 0.05],
  ["best 20: planned is more than seven times the truth", Number(average("record") / average("skill") > 7), 1, 0],
  ["best 20: confidence ranges that hold", holds(best, false), 11, 0],
  ["best 20: all misses are above the truth", best.filter((f) => f.skill > f.record + 1.96 * SE).length, 0, 0],
  ["best 20: credible ranges that hold", holds(best, true), 19, 0],
  ["first 20: confidence ranges that hold", holds(all.slice(0, 20), false), 19, 0],
  ["width of a credible range", 2 * 1.96 * hired.spread, 7.3, 0.05],
  ["width of a confidence range", 2 * 1.96 * 5, 19.6, 1e-9],
  ["400 funds: spread of skill could be zero", Number(4 - 1.96 * 29 * Math.sqrt(2 / 399) < 0.05), 1, 0],
  ["true spread of the synthetic funds", 7 * Math.sqrt(0.08 * 0.92), 1.9, 0.005],
  ["manager C", 5 * blend(5, 3).w, 1.54, 0.005],
  ["manager D", 5 * blend(5, 6).w, 0.5, 1e-9],
  ["Sharpe ratio of 2", 0.2 * 2 + 0.8 * 0.3, 0.64, 1e-9],
  ["Sharpe ratio, spread", 1 / Math.sqrt(5), 0.45, 0.005],
  ["Ann", (choose(12, 9) + choose(12, 10) + choose(12, 11) + 1) / 2 ** 12, 0.073, 0.0005],
  ["Ben", (1 + 11 + choose(11, 2)) / 2 ** 11, 0.033, 0.0005],
  ["Ann's constant", choose(12, 9), 220, 1e-9],
  ["Ben's constant", choose(11, 2), 55, 1e-9],
];
