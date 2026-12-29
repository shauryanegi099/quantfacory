import type { Fact } from "@/lib/lesson-types";
import { LEVELS, price, repeat, solve } from "./maths";

const fly = solve("butterfly", 0.15, 0.25);
const now = fly.bend[LEVELS];
const near = fly.S.findIndex((s) => s >= 100);
const noise = (e: number) => 1 - e * (1 - Math.exp(-1 / e));

export const facts: Fact[] = [
  ["guess: the-worst-volatility", price("butterfly", 0.15, 0.25), 4.2, 0.05],
  ["butterfly at 15%", price("butterfly", 0.15, 0.15), 3.51, 0.005],
  ["butterfly at 25%", price("butterfly", 0.25, 0.25), 2.2, 0.01],
  ["spread, worst case", price("spread", 0.15, 0.25), 5.64, 0.01],
  ["spread at 15%", price("spread", 0.15, 0.15), 4.8, 0.05],
  ["spread at 25%", price("spread", 0.25, 0.25), 4.7, 0.05],
  ["call: worst case is 25%", price("call", 0.15, 0.25) - price("call", 0.25, 0.25), 0, 1e-6],
  ["near 100 the butterfly bends down", now[near] < 0 ? 1 : 0, 1, 0],
  ["at 80 it bends up", now[fly.S.findIndex((s) => s >= 80)] > 0 ? 1 : 0, 1, 0],
  ["the rule needs 50 uses", Math.max(...(["teeth", "zero", "high", "random"] as const).map((s) => repeat(s, 4, 50).error[50])), 0, 1e-9],
  ["noise 0.1: value in the middle", noise(0.1), 0.9, 0.001],
  ["noise 0.5: value in the middle", noise(0.5), 0.568, 0.001],
  ["problem 1: bend", 3 - 2 * 4 + 4.5, -0.5, 0],
  ["problem 2: the place", 1 / 4, 0.25, 0],
  ["problem 2: left equals right", 1 + 2 * 0.25 - 2 * (1 - 0.25), 0, 1e-12],
];
