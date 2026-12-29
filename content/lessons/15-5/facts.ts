import type { Fact } from "@/lib/lesson-types";
import { blackScholes } from "@/lib/quant/options";
import { normCdf } from "@/lib/quant/normal";
import { createRng } from "@/lib/quant/rng";
import { average, BASE, DAYS, evaluate, futures, halfLine, hindsight, learn, onTree, regret, runs, shop, unit, waiting, worth } from "./maths";

const day = shop();
const last = (v: ArrayLike<number>) => v[v.length - 1];
const few = runs(8, { n: 50, total: 300_000 });
const some = runs(8, { n: 200, total: 300_000 });
const large = runs(8, { n: 3200, total: 640_000 });
const ten = onTree(10).price;
const two = onTree(2, { per: 400 }).price;
const straight = learn(futures(createRng(6), 3000, 2), 2, { degree: 1, every: true }).rules[0]!;
const limit = BASE.K - 15 * Math.exp(0.025);
const later = blackScholes({ ...BASE, S: 85, K: limit, T: 0.5, kind: "put" });
const best = hindsight(12, 40_000);
/** Best date in hindsight for the put with fifty dates. */
const fifty = (() => {
  const S = futures(createRng(3), 40_000, 50);
  let sum = 0;
  for (let i = 0; i < 40_000; i++) {
    let top = 0;
    for (let k = 0; k < 50; k++) top = Math.max(top, Math.exp(-0.001 * (k + 1)) * (100 - S[50 * i + k]));
    sum += top / 40_000;
  }
  return sum;
})();

export const facts: Fact[] = [
  ["guess: evenings-from-a-notebook", day.wrong, 2, 0],
  ["guess: learned-from-the-last-date", 100 * regret(), 44, 0.6],
  ["guess: two-sides-of-the-truth", last(few.same) - ten, 0.85, 0.05],
  ["line, start", day.c[0], 1.61, 0.005],
  ["line, slope", day.c[1], 2.17, 0.005],
  ["crossing", day.from, 26.9, 0.05],
  ["crossing at 40", shop(40).from, 17.7, 0.05],
  ["line at 26 customers", day.line[4], 58.1, 0.05],
  ["line at 30 customers", day.line[5], 66.8, 0.05],
  ["line at 34 customers", day.line[6], 75.5, 0.05],
  ["evening every day", average(DAYS.evening), 53.75, 1e-9],
  ["the rule", average(day.rule), 65, 1e-9],
  ["hindsight in the shop", average(day.best), 68.75, 1e-9],
  ["tree, 50 dates", onTree(50).price, 6.078, 0.0006],
  ["tree, 10 dates", ten, 6.032, 0.0006],
  ["tree, 2 dates", two, 5.84, 0.004],
  ["tree, first case of the paper", onTree(50, { S0: 36, K: 40, r: 0.06 }).price, 4.478, 0.0006],
  ["best date in hindsight, 50 dates", fifty, 11.24, 0.1],
  ["best date in hindsight, 10 dates", best.plain, 9.7, 0.06],
  ["with the European put taken off", best.less, 6.11, 0.01],
  ["line at half time", halfLine, 90.4, 0.03],
  ["waiting at 85", waiting(85), 13.66, 0.005],
  ["chance at 85 that waiting pays more", 100 * normCdf((Math.log(limit / 85) - 0.015) / (0.2 * Math.SQRT1_2)), 44.5, 0.05],
  ["better of the two at 85", 15 + later, 18.59, 0.005],
  ["straight line decides", worth(straight, "decision"), 5.84, 0.005],
  ["straight line is the value", worth(straight, "value", true), 6.86, 0.05],
  ["straight line at 130 is negative", Number(evaluate(straight, unit(130)) < 0), 1, 0],
  ["200 paths, the same", last(some.same), 6.33, 0.03],
  ["200 paths, new ones", last(some.fresh), 5.87, 0.03],
  ["50 paths, new ones, below the best rule", ten - last(few.fresh), 0.45, 0.04],
  ["3,200 paths, the same", last(large.same), 6.04, 0.03],
  ["3,200 paths, new ones", last(large.fresh), 6.01, 0.03],
  ["interest on the strike for one of fifty dates", 100 * (1 - Math.exp(-0.001)), 0.1, 0.001],
  ["800 paths, curve carried back", last(runs(8, { n: 800, every: true, total: 100_000 }).mix), 7.12, 0.05],
  ["excess on the line", 1 / Math.sqrt(2 * Math.PI), 0.4, 0.002],
  ["grid for five shares", 200 ** 5 / 1e9, 320, 1e-9],
  ["problem 1, line", (50 - 27.5) / 0.5, 45, 1e-9],
  ["problem 1, averages", (8 + 0 + 7 + 3) / 4, 4.5, 1e-9],
  ["problem 1, afterwards", (12 + 4 + 7 + 3) / 4, 6.5, 1e-9],
  ["problem 2, value", 0.04 * 0.3 + 0.26 * 0.5, 0.142, 1e-9],
  ["problem 2, ratio", 0.142 / 0.008, 18, 0.3],
  ["problem 2, half the error", 0.04 * 0.05 + 0.26 * 0.25, 0.067, 1e-9],
  ["problem 3, exact price", 100 * (2 * normCdf(Math.sqrt(0.08) / 2) - 1), 11.25, 0.005],
  ["problem 4, standard error", 0.03 * Math.SQRT2, 0.04, 0.003],
];
