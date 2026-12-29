import type { Fact } from "@/lib/lesson-types";
import { createRng } from "@/lib/quant/rng";
import { ask, averageSteps, daysNeeded, passes, reachGoal, sharesOverTime, upChance, walk } from "./maths";

const h = (p: number, a: number, goal: number) => 100 * reachGoal(p, a, goal);
const rounds = ask(0.5, 20, 700);
const down = ask(0.45, 20, 700);
const late = sharesOverTime(0.49, 50, 100, 60_000, 60_000);

/** The simulated café, to check the formula by another road. */
const cafes = (() => {
  const rng = createRng(3);
  let [goal, steps] = [0, 0];
  for (let i = 0; i < 4000; i++) {
    const w = walk(rng, 0.49, 50, 100, 200_000, 1, false);
    if (w.x === 100) goal++;
    steps += w.end;
  }
  return { goal: goal / 40, steps: steps / 4000 };
})();

/** Bold play from 20 to 100: bet all, or what is missing. */
const bold = (() => {
  const p = 0.49;
  let f: Record<number, number> = { 0: 0, 20: 0, 40: 0, 60: 0, 80: 0, 100: 1 };
  for (let i = 0; i < 200; i++) {
    const next = { ...f };
    for (const x of [20, 40, 60, 80]) {
      const bet = Math.min(x, 100 - x);
      next[x] = p * f[x + bet] + (1 - p) * f[x - bet];
    }
    f = next;
  }
  return 100 * f[20];
})();

/** Bold play with any whole amount from 1 to 99: the most that another first stake could add. */
const otherStake = (() => {
  const p = 0.49;
  let f: number[] = Array.from({ length: 101 }, (_, x) => (x === 100 ? 1 : 0));
  for (let i = 0; i < 400; i++) f = f.map((v, x) => (x === 0 || x === 100 ? v : p * f[x + Math.min(x, 100 - x)] + (1 - p) * f[x - Math.min(x, 100 - x)]));
  let best = 0;
  for (let x = 1; x < 100; x++) for (let bet = 1; bet <= Math.min(x, 100 - x); bet++) best = Math.max(best, p * f[x + bet] + (1 - p) * f[x - bet] - f[x]);
  return best;
})();

const skilled = (size: number) => (10 * passes(1, size)) / (0.1 * passes(1, size) + 0.9 * passes(0, size));

export const facts: Fact[] = [
  ["guess: cafe-reserve", h(0.49, 50, 100), 11.9, 0.05],
  ["guess: ask-the-neighbours", averageSteps(0.5, 10, 20), 100, 1e-9],
  ["guess: evaluation-and-size", 100 * passes(0, 1), 38.5, 0.05],
  ["café: reference value", reachGoal(0.49, 50, 100), 0.1192, 0.00005],
  ["café: simulated", cafes.goal, 11.9, 1.6],
  ["café: by adding up all days", 100 * late.top[1], 11.917, 0.001],
  ["café: 51% good days", h(0.51, 50, 100), 88.1, 0.05],
  ["café: average days", averageSteps(0.49, 50, 100), 1904, 0.5],
  ["café: average days, simulated", cafes.steps, 1904, 75],
  ["café: average days if fair", averageSteps(0.5, 50, 100), 2500, 0],
  ["café: reserve of 75", h(0.49, 75, 100), 36, 0.5],
  ["small café: from 1 to 3", h(0.6, 1, 3), 47.4, 0.05],
  ["small café: from 2 to 3", h(0.6, 2, 3), 78.9, 0.06],
  ["neighbours: chance from 10", 100 * rounds.chance[700][10], 50, 0.05],
  ["neighbours: steps from 10", rounds.steps[700][10], 100, 0.1],
  ["neighbours: 45%", 100 * down.chance[700][10], 12, 0.2],
  ["neighbours: 55% from 5", h(0.55, 5, 20), 65, 0.6],
  ["from 1 with a far goal", averageSteps(0.5, 1, 1000), 999, 0],
  ["steps of 1", h(0.49, 50, 100), 11.9, 0.05],
  ["steps of 10", h(0.49, 5, 10), 45, 0.05],
  ["one step of 50", h(0.49, 1, 2), 49, 1e-9],
  ["Sharpe 1, 1% a day", 100 * passes(1, 1), 58, 0.05],
  ["Sharpe 1, half size", 100 * passes(1, 0.5), 74, 0.5],
  ["Sharpe 1, a quarter", 100 * passes(1, 0.25), 92.1, 0.05],
  ["days, no skill", daysNeeded(0, 1), 40, 1e-9],
  ["days, half size", daysNeeded(0, 0.5), 160, 1e-9],
  ["Sharpe 1: days at half size, against full size", daysNeeded(1, 0.5) / daysNeeded(1, 1), 3.7, 0.05],
  ["skilled among those who pass", skilled(1), 14.4, 0.05],
  ["skilled among those who pass, half size", skilled(0.5), 17.7, 0.05],
  ["goal of +40%: skilled who pass", 100 * reachGoal(upChance(1), 5, 45), 47, 0.5],
  ["reserve for 0.01% ruin", Math.ceil(Math.log(10_000) / Math.log(51 / 49)), 231, 0],
  ["reserve for 1% ruin: 115 is too small", 100 * (49 / 51) ** 115, 1.0046, 0.0001],
  ["reserve for 1% ruin: 116", 100 * (49 / 51) ** 116, 0.97, 0.005],
  ["reserve for 10% ruin", 100 * (49 / 51) ** 58, 9.8, 0.05],
  ["deuce with 60%", h(0.6, 2, 4), 69.2, 0.05],
  ["deuce with 55%", h(0.55, 2, 4), 59.9, 0.05],
  ["deuce: average points", averageSteps(0.6, 2, 4), 3.85, 0.005],
  ["bold play from 20", bold, 18.9, 0.06],
  ["bold play: no other whole stake is better", otherStake, 0, 1e-12],
  ["bets of 1 from 20", h(0.49, 20, 100), 2.3, 0.02],
  ["bets of 20 from 20", h(0.49, 1, 5), 18.4, 0.05],
  ["winners from 5: chance of a step up", (0.5 * reachGoal(0.5, 6, 20)) / reachGoal(0.5, 5, 20), 0.6, 1e-12],
];
