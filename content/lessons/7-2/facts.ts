import type { Fact } from "@/lib/lesson-types";
import { FINE, followers, moves, onePath, SCALE, sums, WEEK } from "./maths";
import { normCdf } from "@/lib/quant/normal";

const last = (x: number[]) => x[x.length - 1];
const squares = WEEK.slice(1).reduce((s, v, i) => s + (v - WEEK[i]) ** 2, 0);
const seeds = Array.from({ length: 40 }, (_, i) => i + 1);
const mean = (x: number[]) => x.reduce((a, b) => a + b, 0) / x.length;
const atEnd = seeds.map((seed) => {
  const path = onePath(seed);
  return { ...sums(path, 11), square: path[FINE] ** 2 };
});
const typical = (x: number[]) => Math.sqrt(mean(x.map((v) => v * v)));
const run = followers(4000, 6, 77);
const size = (level: number) => typical(Array.from(run.errors[level]));
const below = (z: number) => 1 - 2 * (1 - normCdf(z));

export const facts: Fact[] = [
  ["guess: decide-then-move", last(moves(WEEK, 0).total), -5, 1e-9],
  ["read in the morning", last(moves(WEEK, 1).total), 14, 1e-9],
  ["read halfway", last(moves(WEEK, 0.5).total), 4.5, 1e-9],
  ["evening tonnes times moves", 0 * 2 + 2 * -1 + 1 * 3 + 4 * -2 + 2 * 1, -5, 1e-9],
  ["morning tonnes times moves", 2 * 2 + 1 * -1 + 4 * 3 + 2 * -2 + 3 * 1, 14, 1e-9],
  ["squared moves of the week", squares, 19, 1e-9],
  ["half of square minus squares", (9 - squares) / 2, -5, 1e-9],
  ["half of square plus squares", (9 + squares) / 2, 14, 1e-9],
  ["guess: left-middle-right", mean(atEnd.map((s) => s.right - s.left)), 1, 0.02],
  ["left totals against their limit", typical(atEnd.map((s) => s.left - (s.square - 1) / 2)), 0, 0.03],
  ["middle totals against their limit", typical(atEnd.map((s) => s.middle - s.square / 2)), 0, 0.03],
  ["right totals against their limit", typical(atEnd.map((s) => s.right - (s.square + 1) / 2)), 0, 0.03],
  ["guess: steps-close-in", 16 * (size(4) / size(6)) ** 2, 64, 5],
  ["miss with 16 trades", SCALE / Math.sqrt(2 * 16), 707, 0.5],
  ["miss with 16 trades, simulated", size(4) / 707.1, 1, 0.05],
  ["miss with daily trades", SCALE / Math.sqrt(2 * 252), 178, 0.5],
  ["trend follower, price moves 40", (10 * (40 ** 2 - 400)) / 2, 6000, 1e-9],
  ["trend follower, price ends where it began", (10 * (0 - 400)) / 2, -2000, 1e-9],
  ["trend follower, price moves 10", (10 * (100 - 400)) / 2, -1500, 1e-9],
  ["chance to move more than 20", 1 - below(1), 0.317, 5e-4],
  ["chance to move more than 40", 1 - below(2), 0.046, 5e-4],
  ["average with the position read after", 10 * 400, 4000, 1e-9],
  ["read a tenth of the way", 0.1 * 10 * 400, 400, 1e-9],
  ["quiz: B_1 = 1.5", (1.5 ** 2 - 1) / 2, 0.625, 1e-9],
  ["quiz: 3 shares, then 5", 3 * 2 + 5 * -1, 1, 1e-9],
  ["easy problem, before", 0 * 1 + 1 * 2 + 3 * -4 + -1 * 2, -12, 1e-9],
  ["easy problem, squares", 1 + 4 + 16 + 4, 25, 1e-9],
  ["easy problem, formula", (1 - 25) / 2, -12, 1e-9],
  ["easy problem, after", (1 + 25) / 2, 13, 1e-9],
];
