import type { Fact } from "@/lib/lesson-types";
import { normCdf } from "@/lib/quant/normal";
import { above, average, bees, density, endings, middle, owners, richest, sharedGrowth } from "./maths";

/** Chance of k good summers in ten, and the bees after them. */
const choose = [1, 10, 45, 120, 210, 252, 210, 120, 45, 10, 1];
const chance = (k: number) => choose[k] / 1024;
const left = (k: number) => 1.5 ** k * 0.6 ** (10 - k);
const mean = choose.reduce((s, _, k) => s + chance(k) * left(k), 0);

const leaf = owners(0.4, 4).sorted[120];
const { rough } = endings(2, 40_000);
const leveraged = (w: number) => 0.03 + w * 0.05 - (w * w * 0.2 ** 2) / 2;
const shared = bees(10, 29);

/** Area under the density up to b, by strips. */
let area = 0;
for (let i = 0; i < 40_000; i++) area += density((i + 0.5) * 0.005) * 0.005;

export const facts: Fact[] = [
  ["guess: volatility-drag", 100 * middle(10, 0.4), 100, 1e-9],
  ["guess: share-the-bees", 100 * sharedGrowth(10), 4, 0.05],
  ["guess: one-long-step", 100 * normCdf(-1.8 / (0.4 * Math.sqrt(10))), 8, 0.5],
  // the fact of the signature scene
  ["average after ten years", average(10), 2.2255, 0.0001],
  ["middle after ten years, 40%", middle(10, 0.4), 1, 1e-12],
  ["simulated middle", (leaf[499] + leaf[500]) / 2, 1, 0.12],
  ["middle, 20%", 100 * middle(10, 0.2), 182, 0.3],
  ["middle, 60%", 100 * middle(10, 0.6), 37, 0.3],
  ["held by the richest tenth", 100 * richest(10, 0.4), 49, 0.5],
  ["chance to end below the average", 100 * normCdf((0.4 * Math.sqrt(10)) / 2), 74, 0.5],
  ["standard deviation after ten years", 100 * average(10) * Math.sqrt(Math.exp(1.6) - 1), 442, 0.5],
  ["density adds up to 1", area, 1, 0.001],
  ["bees: alone, a year", 100 * (Math.sqrt(0.9) - 1), -5.1, 0.05],
  ["bees: average of ten years", 100 * mean, 163, 0.2],
  ["bees: 3 good", 100 * left(3), 9, 0.5],
  ["bees: 4 good", 100 * left(4), 24, 0.5],
  ["bees: 5 good", 100 * left(5), 59, 0.5],
  ["bees: 6 good", 100 * left(6), 148, 0.5],
  ["bees: 7 good", 100 * left(7), 369, 0.5],
  ["bees: 10 good", 100 * left(10), 5767, 0.6],
  ["chance of 3 or 7 good", 100 * chance(3), 11.7, 0.05],
  ["chance of 4 or 6 good", 100 * chance(4), 20.5, 0.05],
  ["chance of 5 good", 100 * chance(5), 24.6, 0.05],
  ["chance of 10 good", 100 * chance(10), 0.1, 0.01],
  ["bees: fewer than at the start", 100 * [0, 1, 2, 3, 4, 5].reduce((s, k) => s + chance(k), 0), 62, 0.5],
  ["bees: chance of eight or more", 100 * (chance(8) + chance(9) + chance(10)), 5.5, 0.05],
  ["bees: their part of the average", (100 * [8, 9, 10].reduce((s, k) => s + chance(k) * left(k), 0)) / mean, 42, 0.5],
  ["bees: twenty share", 100 * sharedGrowth(20), 4.5, 0.05],
  ["bees: two share", 100 * sharedGrowth(2), -0.2, 0.05],
  ["bees: sharing ends above the start", shared.shared[20] > 100 ? 1 : 0, 1, 0],
  ["wild fund: average", 100_000 * average(10), 222_554, 0.5],
  ["wild fund: reaches the goal", 100 * above(1.5, 10, 0.4), 37.4, 0.05],
  ["quiet fund: average", 100_000 * average(10, 0.05), 164_872, 0.5],
  ["quiet fund: middle", 100_000 * middle(10, 0.1, 0.05), 156_831, 0.5],
  ["quiet fund: reaches the goal", 100 * above(1.5, 10, 0.1, 0.05), 55.6, 0.05],
  ["quiet fund: loses", 100 * (1 - above(1, 10, 0.1, 0.05)), 7.7, 0.05],
  ["one rough step: spread", 0.4 * Math.sqrt(10), 1.26, 0.006],
  ["one rough step: below zero", 100 * normCdf(-1.8 / (0.4 * Math.sqrt(10))), 7.7, 0.05],
  ["four rough steps are worse than one", rough[2].filter((x) => x < 0).length > rough[0].filter((x) => x < 0).length ? 1 : 0, 1, 0],
  ["yearly steps: a factor below zero in ten years", 100 * (1 - (1 - normCdf(-1.08 / 0.4)) ** 10), 3.4, 0.05],
  ["ten shares: growth", 8 - 16 / 2 / 10, 7.2, 1e-9],
  ["ten shares: middle after ten years", 100 * Math.exp(0.72), 205, 0.5],
  ["ten linked shares: growth", 8 - 8 * (0.3 + 0.7 / 10), 5.0, 0.05],
  ["ten linked shares: middle", 100 * Math.exp(10 * (0.08 - 0.08 * 0.37)), 166, 0.5],
  ["standard error of the growth, ten years", 20 / Math.sqrt(10), 6.3, 0.05],
  ["standard error of the volatility, 2,520 days", 20 / Math.sqrt(2 * 2520), 0.3, 0.05],
  ["problem 1: average", 50 * Math.exp(0.3), 67.49, 0.005],
  ["problem 1: middle", 50 * Math.exp(0.075), 53.89, 0.005],
  ["problem 1: below the average", 100 * normCdf((0.3 * Math.sqrt(5)) / 2), 63, 0.2],
  ["problem 2: below 70 at the end", 100 * normCdf(Math.log(0.7) / 0.4), 18.6, 0.05],
  ["problem 3: once", 100 * leveraged(1), 6, 1e-9],
  ["problem 3: twice", 100 * leveraged(2), 5, 1e-9],
  ["problem 3: three times", 100 * leveraged(3), 0, 1e-9],
  ["problem 3: best", 100 * leveraged(1.25), 6.125, 1e-9],
  ["problem 4: growth of the other rate", 100 * (Math.exp(0.2 ** 2) - 1), 4.1, 0.05],
  ["problem 5: independent", 100 * normCdf(-0.45 / Math.sqrt(1.7)), 36.5, 0.05],
  ["problem 5: linked", 100 * normCdf(-0.45 / Math.sqrt(1.3)), 34.7, 0.05],
];
