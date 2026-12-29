import type { Fact } from "@/lib/lesson-types";
import { createRng } from "@/lib/quant/rng";
import { carry, join, uncross } from "./maths";

const rng = createRng(2391);
const year = () => Float64Array.from({ length: 250 }, () => 0.8 * rng.normal()).sort();
const noise = Array.from({ length: 400 }, () => {
  const [a, b] = [year(), year()];
  return a.reduce((s, v, i) => s + Math.abs(v - b[i]), 0) / 250;
}).sort((a, b) => a - b);
const crash = carry("crash");

export const facts: Fact[] = [
  ["guess: all-prices-that-fit", join("move", true).lowest, 3.6, 0.05],
  ["size of the move, highest", join("move", true).highest, 9.78, 0.005],
  ["size of the move, any joining", join("move", false).highest, 19.25, 0.005],
  ["size of the move, lowest of any", join("move", false).lowest, 3.3, 0.005],
  ["both above 105, highest", join("both", true).highest, 22, 0.05],
  ["both above 105, lowest", join("both", true).lowest, 9.2, 0.05],
  ["square of the move, lowest", join("square", true).lowest, 101.5, 0.05],
  ["square of the move, highest", join("square", true).highest, 101.5, 0.05],
  ["shift by one", carry("shift").distance, 1, 0.001],
  ["twice as wide", carry("wider").distance, 0.8, 0.005],
  ["crash", crash.distance, 0.46, 0.005],
  ["crash, change of the mean", 0.9 * 0.4 - 0.1 * 4, -0.04, 1e-9],
  ["pairs: sorted is the shortest", uncross(12, 3).cost.every((c, i, all) => i === 0 || c <= all[i - 1] + 1e-12) ? 1 : 0, 1, 0],
  ["street: sorted", 1 + 1 + 4, 6, 0],
  ["street: one crossing", 1 + 6 + 1, 8, 0],
  ["street: nearest first", 9 + 2 + 1, 12, 0],
  ["two calm years: average distance", noise.reduce((a, b) => a + b, 0) / 400, 0.09, 0.005],
  ["two calm years: 95%", noise[380], 0.15, 0.015],
  ["problem 1", (1 + 3) / 2, 2, 0],
  ["problem 2", Math.sqrt(2 / Math.PI), 0.8, 0.005],
  ["four pairs, start", uncross(4, 51).cost[0], 2.7, 0.05],
  ["four pairs, end", uncross(4, 51).cost[5], 0.8, 0.05],
  ["four pairs, crossings", uncross(4, 51).states.length - 1, 5, 0],
];
