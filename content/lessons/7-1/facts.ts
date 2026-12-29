import type { Fact } from "@/lib/lesson-types";
import { brownianPath } from "@/lib/engine/sims";
import { distance, rebuilt, sellers, sides, smoothPath } from "./maths";

const strips = (x: number[]) => x.slice(1).reduce((s, v, i) => s + 2 * x[i] * (v - x[i]), 0);
const squares = (x: ArrayLike<number>) => Array.from(x).slice(1).reduce((s, v, i) => s + (v - x[i]) ** 2, 0);
const month = Array.from({ length: 61 }, (_, i) => 20 + (i % 2));
const size = Math.sqrt(2 / Math.PI);
const h = 1 / 10_000;
const average = (x: ArrayLike<number>) => Array.from(x).reduce((a, b) => a + b, 0) / x.length;
const traders = sellers(4000, 9, 5);
const smooth = smoothPath();
const rough = brownianPath(4096, 1, 3);

export const facts: Fact[] = [
  ["guess: square-corners", strips(month), -60, 1e-9],
  ["record of a night", 2 * 20 * 1, 40, 1e-9],
  ["record of a day", 2 * 21 * -1, -42, 1e-9],
  ["cover ordered", 400 + strips(month), 340, 1e-9],
  ["corners, 60 steady moves", squares(sides("grow", 60, 0)), 1.7, 0.05],
  ["corners, 10 steady moves", squares(sides("grow", 10, 0)), 10, 1e-9],
  ["corners, 1,000 steady moves", squares(sides("grow", 1000, 0)), 0.1, 1e-9],
  ["typical distance after 60 random moves of 1 m", Math.sqrt(60), 7.7, 0.05],
  ["size of one of 600 random moves", Math.sqrt(60 / 600), 0.316, 5e-4],
  ["size of one of 6,000 random moves", Math.sqrt(60 / 6000), 0.1, 1e-9],
  ["corners of 600 random moves, over many paths", average(Array.from({ length: 400 }, (_, s) => squares(sides("random", 600, s)))), 60, 0.6],
  ["average size of a standard normal", size, 0.8, 0.005],
  ["sum of sizes, 10,000 pieces", size / Math.sqrt(h), 80, 0.5],
  ["sum of cubes, 10,000 pieces", 2 * size * Math.sqrt(h), 0.016, 5e-4],
  ["factor of the cubes", 2 * size, 1.6, 0.005],
  ["sum of time times size", size * Math.sqrt(h), 0.008, 5e-5],
  ["spread of the signed cubes", Math.sqrt(10_000 * 15 * h ** 3), 0.0004, 2e-5],
  ["guess: seller-of-squares", -average(traders.lost[9]), -400, 2],
  ["spread with 512 trades against the formula", Math.sqrt(average(traders.lost[9].map((v) => (v - 400) ** 2))) / (400 * Math.sqrt(2 / 512)), 1, 0.05],
  ["spread with daily trades", 400 * Math.sqrt(2 / 252), 36, 0.5],
  ["spread with weekly trades", 400 * Math.sqrt(2 / 52), 78, 0.5],
  ["spread with 1,000 trades", 400 * Math.sqrt(2 / 1000), 18, 0.5],
  ["typical daily move", 20 / Math.sqrt(252), 1.26, 0.005],
  ["jump from 100 to 80: what the slope misses", 80 ** 2 - 100 ** 2 - 2 * 100 * -20, 400, 1e-9],
  ["record of the uneven days", strips([20, 22, 19, 21]), 24, 1e-9],
  ["corners of the uneven days", squares([20, 22, 19, 21]), 17, 1e-9],
  ["quiz: 20 to 23 and back", strips([20, 23, 20]), -18, 1e-9],
  ["smooth curve: distance halves when the pieces double", distance(smooth, "square", 9) / distance(smooth, "square", 10), 2, 0.1],
  ["Brownian path: distance does not change", distance(rough, "square", 9) / distance(rough, "square", 12), 1, 0.12],
  ["2B dB misses the time", rough[4096] ** 2 - rebuilt(rough, (x) => x * x, (x) => 2 * x)[4096], 1, 0.07],
];
