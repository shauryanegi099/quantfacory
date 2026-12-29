import type { Fact } from "@/lib/lesson-types";
import { createRng } from "@/lib/quant/rng";
import { compare, gone, herds, longRun, push, readings } from "./maths";

/** Three months by hand: size after a month with the drawn number z. */
const month = (x: number, z: number) => x + push(x) / 12 + 0.3 * x * Math.sqrt(1 / 12) * z;
const one = month(400, 0.5);
const two = month(one, -1);

const late = herds(0.3, 3000, 100, 12, 5).reduce((s, x) => s + x.slice(720).reduce((a, b) => a + b, 0) / 481, 0) / 3000;
const street = readings("street", 6);
const last = compare(street.paths[8], street.paths[9]);

/** Largest difference between x and the exact solution after n Euler steps for x' = x², from 2, up to time t. */
const square = (t: number) => 1 / (1 / 2 - t);

/** Share of paths of the volatility rule that explode within the years, by watching B on a fine grid with the crossing chance between points. */
const rng = createRng(9);
let lost = 0;
for (let i = 0; i < 40_000; i++) {
  let b = 0;
  for (let k = 0; k < 50; k++) {
    const next = b + Math.sqrt(0.1) * rng.normal();
    if (next >= 5 || rng.uniform() < Math.exp((-2 * (5 - b) * (5 - next)) / 0.1)) {
      lost++;
      break;
    }
    b = next;
  }
}

export const facts: Fact[] = [
  ["guess: herd-follows-a-rule", longRun(0.3), 775, 1e-9],
  ["guess: path-leaves-the-page", 100 * gone(1, 1), 32, 0.5],
  ["chance to explode within a year from 1", 100 * gone(1, 1), 31.7, 0.05],
  ["the same from 0.5", 100 * gone(0.5, 1), 4.6, 0.06],
  ["sixteen years from 1", 100 * gone(1, 16), 80, 0.4],
  ["push from 0.5", 0.5 ** 3, 0.125, 1e-9],
  ["simulated long-run average", late, 775, 12],
  ["cost of luck, percent a year", 100 * 0.5 * 0.3 ** 2, 4.5, 1e-9],
  ["cost of 65% luck", 100 * 0.5 * 0.65 ** 2, 21, 0.2],
  ["herd with 65% luck", longRun(0.65), 0, 0],
  ["push at 400", push(400), 48, 1e-9],
  ["one month: push", push(400) / 12, 4, 1e-9],
  ["one month: luck", 120 * Math.sqrt(1 / 12) * 0.5, 17.3, 0.03],
  ["after month 1", one, 421.3, 0.05],
  ["push at 421", push(one), 48.8, 0.05],
  ["luck at 421", 0.3 * one, 126.4, 0.05],
  ["month 2: push", push(one) / 12, 4.1, 0.05],
  ["month 2: luck", -0.3 * one * Math.sqrt(1 / 12), -36.5, 0.05],
  ["after month 2", two, 388.9, 0.05],
  ["push at 389", push(two), 47.5, 0.05],
  ["luck at 389", 0.3 * two, 116.7, 0.05],
  ["month 3: push", push(two) / 12, 4, 0.05],
  ["month 3: luck", 0.3 * two * Math.sqrt(1 / 12) * 1.2, 40.4, 0.05],
  ["after month 3", month(two, 1.2), 433.3, 0.05],
  ["street: same side at the last halving", last.same, 0.5, 0.25],
  ["street: distance settles", last.size, 0, 6],
  ["volatility rule: chance in five years", 100 * gone(0.2, 5), 2.5, 0.05],
  ["volatility rule: simulated", (100 * lost) / 40_000, 2.53, 0.25],
  ["volatility rule: chance in ten years", 100 * gone(0.2, 10), 11.4, 0.05],
  ["volatility rule: push as a share", 100 * 0.2 ** 2, 4, 1e-9],
  ["feed ordered for too many", 1000 - longRun(0.3), 225, 1e-9],
  ["long run, 20% less growth", 1000 * (1 - 0.09 / 0.32), 718.8, 0.06],
  ["long run, 20% more luck", 1000 * (1 - 0.36 ** 2 / 0.4), 676, 1e-9],
  ["long run, 20% less luck", 1000 * (1 - 0.24 ** 2 / 0.4), 856, 1e-9],
  ["problem 1: push", 0.5 * (10 - 14), -2, 1e-9],
  ["problem 1: a month", -2 / 12, -0.167, 0.0005],
  ["problem 1: luck in a month", 2 * Math.sqrt(1 / 12), 0.577, 0.0005],
  ["problem 1: chance of a rise, z", 2 / 12 / (2 * Math.sqrt(1 / 12)), 0.289, 0.0005],
  ["problem 2: close to the end", square(0.49), 100, 1e-6],
];
