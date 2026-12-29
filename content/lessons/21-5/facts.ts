import type { Fact } from "@/lib/lesson-types";
import { meanWait, searches, SEARCHES, sticks, STICKS, waits, win } from "./maths";

const best = (n: number) => Array.from({ length: n }, (_, r) => win(r, n)).reduce((a, p, r, all) => (p > all[a] ? r : a), 0);
const area = (f: (x: number) => number, a: number, b: number, n = 4000) => {
  let sum = 0;
  for (let i = 0; i < n; i++) sum += f(a + ((i + 0.5) * (b - a)) / n);
  return (sum * (b - a)) / n;
};
/** Best or second best, for large n. */
const two = (x: number) => -2 * x * Math.log(x) - x + x * x;
let x = 0.2;
while (two(x + 1e-5) > two(x)) x += 1e-5;

export const facts: Fact[] = [
  ["guess: best-of-a-hundred", 100 * win(37, 100), 37, 0.2],
  ["guess: stick-in-three", 100 * area((u) => Math.min(u, 1 - u), 0, 1), 25, 0.01],
  ["guess: hth-against-htt", meanWait("HTH"), 10, 0],
  ["wait for HTT", meanWait("HTT"), 8, 0],
  ["best number to skip of 3", best(3), 1, 0],
  ["best number to skip of 10", best(10), 3, 0],
  ["best number to skip of 20", best(20), 7, 0],
  ["best number to skip of 50", best(50), 18, 0],
  ["best number to skip of 100", best(100), 37, 0],
  ["chance of 3", win(1, 3), 0.5, 1e-9],
  ["chance of 10", win(3, 10), 0.399, 0.0005],
  ["skip 10 of 100, %", 100 * win(10, 100), 23, 0.5],
  ["skip 25 of 50, %", 100 * win(25, 50), 35, 0.6],
  ["skip 45 of 100, %", 100 * win(45, 100), 36, 0.5],
  ["longer piece again", area((s) => (2 * (1 - s)) / s, 0.5, 1), 0.386, 0.0005],
  ["a coin chooses the piece", area((s) => (s < 0.5 ? s / (1 - s) : 0), 0, 1), 0.193, 0.0005],
  ["bet on the triangle", 3 * (2 * Math.log(2) - 1), 1.16, 0.002],
  ["first ace", 53 / 5, 10.6, 1e-9],
  ["last ace", (4 * 53) / 5, 42.4, 1e-9],
  ["full set of six", 6 * (1 + 1 / 2 + 1 / 3 + 1 / 4 + 1 / 5 + 1 / 6), 14.7, 1e-9],
  ["envelopes, between the two", Math.exp(-0.5) - Math.exp(-1), 0.239, 0.0005],
  ["envelopes, random limit, %", 50 * (1 + Math.exp(-0.5) - Math.exp(-1)), 62, 0.1],
  ["second best, x", x, 0.302, 0.0005],
  ["second best, chance", two(x), 0.512, 0.0006],
  ["searches in the picture, %", (100 * searches(37, 2).filter((s) => s.won).length) / SEARCHES, 37, 5],
  ["sticks in the picture, %", (100 * sticks("both", 4).filter((s) => s.triangle).length) / STICKS, 25, 2],
  ["games in the picture", waits(6).reduce((a, g) => a + g.hth, 0) / 400, 10, 0.5],
];
