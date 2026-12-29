import type { Fact } from "@/lib/lesson-types";
import { normCdf } from "@/lib/quant/normal";
import { createRng } from "@/lib/quant/rng";
import { american } from "@/lib/quant/trees";
import { bestLevel, byLevel, expected, fly, landing, longer, value } from "./maths";

const near = longer(0.05, 0.2);
const at = (y: number) => near.years.findIndex((v) => Math.abs(v - y) < 0.05);

/** The drone of the everyday example, by trying pushes in steps of 0.001. */
function bill(x: number, seconds: number): { cost: number; push: number } {
  if (!seconds) return { cost: x * x, push: 0 };
  let best = { cost: Infinity, push: 0 };
  // one second later the bill is a x² + c, with a and c from the recursion
  let [a, c] = [1, 0];
  for (let i = 1; i < seconds; i++) [a, c] = [a / (1 + a), c + a];
  for (let i = 0; i <= 12000; i++) {
    const u = -i / 1000;
    const cost = u * u + (a * ((x + u + 1) ** 2 + (x + u - 1) ** 2)) / 2 + c;
    if (cost < best.cost) best = { cost, push: u };
  }
  return best;
}
const two = (u: number) => u * u + 0.5 * ((6 + u) ** 2 + 1) + 1;

/** Any speed rule, from first principles: position with mean and variance under a linear rule. */
function linear(speed: (left: number) => number, x: number, hours: number, steps = 40000) {
  const h = hours / steps;
  let [m, v, total] = [x, 0, 0];
  for (let i = 0; i < steps; i++) {
    const a = speed(hours - i * h);
    total += a * a * (m * m + v) * h;
    m *= 1 - a * h;
    v = v * (1 - a * h) ** 2 + h;
  }
  return total + m * m + v;
}

/** Sell at 110 or after a year, zero interest: chance and average loss of the others. */
const b = Math.log(1.1);
const chance = normCdf((-b - 0.02) / 0.2) + Math.exp(-b) * normCdf((-b + 0.02) / 0.2);
const rng = createRng(89);
let [wins, sum] = [0, 0];
for (let p = 0; p < 20000; p++) {
  let x = 0;
  let won = false;
  for (let i = 0; i < 400 && !won; i++) {
    const before = x;
    x += -0.02 / 400 + 0.01 * rng.normal();
    // chance that the path touched the level inside the step (lesson 6.7)
    won = x >= b || rng.uniform() < Math.exp((-2 * (b - before) * (b - x)) / 1e-4);
  }
  if (won) wins++;
  sum += won ? 110 : 100 * Math.exp(x);
}

/** v = x² tanh s + ln cosh s against the equation, at x = 1.3, s = 0.8. */
const hover = (x: number, s: number) => x * x * Math.tanh(s) + Math.log(Math.cosh(s));
const e = 1e-4;
const [vs, vx, vxx] = [(hover(1.3, 0.8 + e) - hover(1.3, 0.8 - e)) / (2 * e), (hover(1.3 + e, 0.8) - hover(1.3 - e, 0.8)) / (2 * e), (hover(1.3 + e, 0.8) - 2 * hover(1.3, 0.8) + hover(1.3 - e, 0.8)) / e ** 2];

export const facts: Fact[] = [
  ["guess: aim-beside-the-mark", landing(1), 1, 1e-9],
  ["landing place, simulated", fly("look", 1, 1, 890).place, 1, 0.1],
  ["best bill", value(6, 5, 1, 1), 7.79, 0.003],
  ["best bill by moments", linear((s) => 1 / (1 + s), 6, 5), 7.79, 0.003],
  ["best bill, gusts of 3", value(6, 5, 3, 1), 22, 0.2],
  ["bill of the fixed plan", expected("plan", 1, 1), 11, 1e-9],
  ["fixed plan, simulated", fly("plan", 1, 1, 891).total[100], 11, 0.5],
  ["drone, one second: push", bill(6, 1).push, -3, 0.002],
  ["drone, one second: bill", bill(6, 1).cost, 19, 1e-6],
  ["drone, two seconds: bill", bill(6, 2).cost, 13.5, 1e-6],
  ["drone, two seconds: push", bill(6, 2).push, -2, 0.002],
  ["drone, two seconds, push 1", two(-1), 15, 1e-9],
  ["drone, two seconds, push 3", two(-3), 15, 1e-9],
  ["problem 1: push", bill(8, 3).push, -2, 0.002],
  ["problem 1: bill", bill(8, 3).cost, 17.83, 0.005],
  ["guess: level-that-fits", bestLevel(0.05, 0.2), 71.4, 0.05],
  ["perpetual put at 100", byLevel(100, bestLevel(0.05, 0.2), 0.05, 0.2), 12.32, 0.003],
  ["level 90", byLevel(100, 90, 0.05, 0.2), 7.68, 0.005],
  ["level 81", byLevel(100, 81, 0.05, 0.2), 11.22, 0.005],
  ["level 60", byLevel(100, 60, 0.05, 0.2), 11.15, 0.005],
  ["level 50", byLevel(100, 50, 0.05, 0.2), 8.84, 0.005],
  ["waiting at 75", byLevel(75, bestLevel(0.05, 0.2), 0.05, 0.2), 25.29, 0.003],
  ["level at 40% volatility", bestLevel(0.05, 0.4), 38.5, 0.05],
  ["value at 40% volatility", byLevel(100, bestLevel(0.05, 0.4), 0.05, 0.4), 33.9, 0.05],
  ["level at 10% interest", bestLevel(0.1, 0.2), 83.3, 0.05],
  ["one year left: value", near.V[at(1)][200], 6.09, 0.01],
  ["one year left, by the site's tree", american({ S: 100, K: 100, T: 1, r: 0.05, sigma: 0.2, kind: "put" } as Parameters<typeof american>[0], 2000), 6.09, 0.005],
  ["one year left: level", near.level[at(1)], 81, 0.5],
  ["five years left: level", near.level[at(4.98)], 75, 0.5],
  ["twenty years left: the level is within 1 of its resting place", near.level[at(19.9)], 71.43, 1],
  ["always to zero, 50 steps", linear((s) => 1 / s, 6, 5, 50), 11.78, 0.01],
  ["always to zero, 1,000 steps", linear((s) => 1 / s, 6, 5, 1000), 14.7, 0.02],
  ["36 years left: level", near.level[78], 71.4, 0.3],
  ["36 years left: value", near.V[78][200], 12.32, 0.1],
  ["desk: old schedule", 3 + 25 + 3, 31, 1e-9],
  ["desk: rule", value(8, 3, 1, 1), 17.4, 0.05],
  ["desk: rule by moments", linear((s) => 1 / (1 + s), 8, 3), 17.4, 0.05],
  ["desk: new schedule", 4 * 3 + (8 - 6) ** 2 + 3, 19, 1e-9],
  ["problem 2: value", byLevel(100, 50, 0.02, 0.2), 25, 1e-9],
  ["problem 2: level", bestLevel(0.02, 0.2), 50, 1e-9],
  ["interview: chance of 110", chance, 0.6, 0.006],
  ["interview: chance, simulated", wins / 20000, 0.6, 0.015],
  ["interview: average price at the sale", sum / 20000, 100, 0.35],
  ["interview: loss of the others", (10 * chance) / (1 - chance), 15, 0.4],
  ["hovering solves the equation", -vs - (vx * vx) / 4 + 1.3 ** 2 + 0.5 * vxx, 0, 1e-5],
];
