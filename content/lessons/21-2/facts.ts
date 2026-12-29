import type { Fact } from "@/lib/lesson-types";
import { CALL, different, FIRST_ELEVEN, holds, race, ranges, welford } from "./maths";

const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
const one = welford([...FIRST_ELEVEN, 22]);
const last34 = welford([...FIRST_ELEVEN, 34]);
const a = welford(FIRST_ELEVEN.slice(0, 6));
const b = welford([...FIRST_ELEVEN.slice(6), 22]);
const pieces = (w: typeof one) => sum(w.map((x) => x.piece));
const gap = b[5].mean - a[5].mean;
const hand = welford([4, 10, 1]);
const held = (threads: number, same: boolean) => ranges(threads, same, 6).filter((r) => r.held).length;

export const facts: Fact[] = [
  ["guess: one-seed-for-all", 100 * holds(4), 67, 0.5],
  ["guess: mean-never-recomputed", one[11].mean, 11, 1e-9],
  ["guess: two-threads-one-generator", different(race("none", 2).draws, 1e9), 17, 0],
  ["call over a grid", CALL, 10.4506, 5e-5],
  ["holds with 2 repeats, %", 100 * holds(2), 83.4, 0.05],
  ["holds with 4 repeats, %", 100 * holds(4), 67.3, 0.05],
  ["holds with 16 repeats, %", 100 * holds(16), 37.6, 0.05],
  ["100 ranges in the picture, one seed, four threads", held(4, true), 67, 5],
  ["100 ranges in the picture, own seeds", held(4, false), 95, 5],
  ["sum of squares with 34", last34[11].piece, 528, 1e-9],
  ["mean with 34", last34[11].mean, 12, 1e-9],
  ["one thread, sum of squares", pieces(one), 242, 1e-9],
  ["thread 1", pieces(a), 46.8, 0.05],
  ["thread 2", pieces(b), 178.8, 0.05],
  ["piece from the gap", (gap * gap * 36) / 12, 16.3, 0.05],
  ["different numbers with a lock", different(race("lock", 2).draws, 1e9), 32, 0],
  ["two interviewers, 1,000 people, points", 196 * Math.sqrt(0.25 / 1000), 3.1, 0.05],
  ["two interviewers, 500 people, points", 196 * Math.sqrt(0.25 / 500), 4.4, 0.05],
  ["paths for a cent, millions", (0.0167 / 0.01) ** 2, 2.8, 0.05],
  ["range of the difference", Math.SQRT2 * 0.0167, 0.024, 0.0005],
  ["difference of the two prices", 6.1643 - 6.1416, 0.023, 0.0005],
  ["Welford by hand, mean", hand[2].mean, 5, 1e-9],
  ["Welford by hand, sum of squares", pieces(hand), 42, 1e-9],
  ["share without the drift term", 100 * Math.exp(0.02), 102.02, 0.005],
  ["factor for the race", Math.sqrt(1 + (2 * 47_254) / 1e7), 1.0047, 0.00005],
];
