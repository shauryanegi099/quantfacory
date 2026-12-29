import type { Fact } from "@/lib/lesson-types";
import { bound, bridgeSd, days, freeSd, levy, touch, walks } from "./maths";

const middle = walks(400, 160, 0, 20).map((p) => p[80]);
const spread = Math.sqrt(middle.reduce((s, v) => s + v * v, 0) / 400);
const path = levy(33);
const share = (a: number, b: number) => days(400, a, b, 2, 30).filter((d) => d.hit).length / 400;
/** Combine two clues with variances u and v. */
const both = (u: number, v: number) => 1 / (1 / u + 1 / v);

export const facts: Fact[] = [
  ["guess: home-by-six", bridgeSd(2), 100, 1e-9],
  ["guess: between-two-closes", 100 * touch(2, 2, 2), 13.5, 0.05],
  ["cat: 400 walks at four o'clock", spread, 100, 1],
  ["cat: four o'clock without the end", freeSd(2), 141, 0.5],
  ["cat: three o'clock with the end", bridgeSd(1), 87, 0.5],
  ["cat: five o'clock without the end", freeSd(3), 173, 0.5],
  ["cat: two clues at three o'clock", both(10_000, 30_000), 7500, 1e-6],
  ["cat: two clues at four o'clock", both(20_000, 20_000), 10_000, 1e-6],
  ["halving: from one round to the next", 1 / Math.sqrt(2), 0.71, 0.005],
  ["halving: this path stays below the limit", path.largest.every((v, n) => n === 0 || v < bound(n)) ? 1 : 0, 1, 0],
  ["halving: largest change in round 1", path.largest[1], 0.66, 0.005],
  ["halving: largest change in round 10", path.largest[10], 0.08, 0.005],
  ["closes: share in the picture, 2 and 2", share(2, 2), 0.1325, 1e-9],
  ["closes: share in the picture, 4 and 1", share(4, 1), 0.145, 1e-9],
  ["closes: 4 and 1", touch(4, 1, 2), touch(2, 2, 2), 1e-12],
  ["closes: half the volatility, percent", 100 * touch(2, 2, 1), 0.03, 0.005],
  ["problem 1: mean", 100 + 6 / 4, 101.5, 1e-9],
  ["problem 1: spread", Math.sqrt((4 * 1 * 3) / 4), 1.73, 0.005],
  ["problem 2: percent", 100 * touch(3, 2, 1.5), 0.48, 0.005],
  ["problem 2: twice the volatility, percent", 100 * touch(3, 2, 3), 26.4, 0.05],
  ["problem 4: correlation", 1 / 3 / (2 / 3), 0.5, 1e-9],
  ["problem 5: average highest point", Math.sqrt(Math.PI / 8), 0.627, 0.0005],
];
