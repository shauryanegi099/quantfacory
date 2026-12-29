import type { Fact } from "@/lib/lesson-types";
import { brownianPath } from "@/lib/engine/sims";
import { normCdf } from "@/lib/quant/normal";
import { mixSeed } from "@/lib/quant/rng";
import { mean } from "@/lib/quant/stats";

/** Variance of a weighted sum of the values of one Brownian path. */
const varianceOf = (w: number[], t: number[]) => w.reduce((all, a, i) => all + w.reduce((sum, b, j) => sum + a * b * Math.min(t[i], t[j]), 0), 0);

const months = Array.from({ length: 12 }, (_, i) => (i + 1) / 12);
const equal = months.map(() => 1 / 12);
const right = 0.1 * Math.sqrt(varianceOf(equal, months));
const wrong = 0.1 * Math.sqrt(months.reduce((s, t) => s + t / 144, 0));
const rest = 0.1 * Math.sqrt(varianceOf(equal.slice(0, 9), months.slice(0, 9)));

/** Paths drawn with the simulator of the animations. */
const paths = Array.from({ length: 6000 }, (_, i) => brownianPath(8, 4, mixSeed(12, i)));
const both = paths.filter((b) => b[2] > 0 && b[4] > 0).length / paths.length;
const bill = 12;
const km = (h: number) => 2 * Math.sqrt(h);

export const facts: Fact[] = [
  ["guess: boat-in-the-fog", km(4), 4, 1e-9],
  ["guess: the-part-they-share", 1 / Math.sqrt(1 * 4), 0.5, 1e-9],
  ["guess: same-bell-other-paths", 200 * (1 - normCdf(1)), 32, 0.3],
  ["same bell: above 1 at the end", 100 * (1 - normCdf(1)), 16, 0.2],
  ["same bell: above 2 at the end", 100 * (1 - normCdf(2)), 2.3, 0.03],
  ["same bell: above 2 at some time", 200 * (1 - normCdf(2)), 4.6, 0.06],
  ["simulated covariance of times 1 and 4", mean(paths.map((b) => b[2] * b[8])), 1, 0.12],
  ["boat: 2 hours", km(2), 2.83, 0.002],
  ["boat: 9 hours", km(9), 6, 1e-9],
  ["boat: half length after 1 hour", 1.96 * km(1), 3.9, 0.03],
  ["boat: half length after 2 hours", 1.96 * km(2), 5.5, 0.05],
  ["boat: half length after 4 hours", 1.96 * km(4), 7.8, 0.05],
  ["boat: half length after 9 hours", 1.96 * km(9), 11.8, 0.05],
  ["boat: west end after the sighting", 3 - 1.96 * km(2), -2.5, 0.05],
  ["boat: east end after the sighting", 3 + 1.96 * km(2), 8.5, 0.05],
  ["boat: length with the sighting", 2 * 1.96 * km(2), 11.1, 0.05],
  ["boat: length without the sighting", 2 * 1.96 * km(4), 15.7, 0.05],
  ["boat: covariance of 14:00 and 16:00", 4 * Math.min(2, 4), 8, 1e-9],
  ["boat: correlation of 14:00 and 16:00", Math.sqrt(2 / 4), 0.71, 0.005],
  ["Var(B1 + B4)", varianceOf([1, 1], [1, 4]), 7, 1e-9],
  ["Var(B4 - B1)", varianceOf([1, -1], [4, 1]), 3, 1e-9],
  ["importer: sum of the table, in months", 144 * 12 * varianceOf(equal, months), 650, 1e-6],
  ["importer: 650 / 144", 650 / 144, 4.51, 0.005],
  ["importer: spread of the average, percent", 100 * right, 6.13, 0.005],
  ["importer: as if independent, percent", 100 * wrong, 2.12, 0.005],
  ["importer: reserve", 1.96 * right * bill, 1.44, 0.004],
  ["importer: reserve as if independent", 1.96 * wrong * bill, 0.5, 0.004],
  ["importer: reserve for one payment at the end", 1.96 * 0.1 * bill, 2.35, 0.005],
  ["importer: how often the small reserve fails, percent", 100 * (1 - normCdf((1.96 * wrong) / right)), 25, 0.3],
  ["importer: after three months, sum of the table", (9 * 10 * 19) / 6, 285, 1e-9],
  ["importer: after three months, percent", 100 * rest, 4.06, 0.005],
  ["importer: after three months, reserve", 1.96 * rest * bill, 0.96, 0.006],
  ["fit: smallest error of a covariance from 40 years, percent", 100 * Math.sqrt(2 / 40), 22, 0.4],
  ["easy: nine hours", 1.96 * 3 * 3, 17.6, 0.05],
  ["easy: one hour after the sighting", 1.96 * 3, 5.9, 0.03],
  ["medium: Cov(B1 + B3, B2)", Math.min(1, 2) + Math.min(3, 2), 3, 1e-9],
  ["medium: Var(B1 + B2 + B3)", varianceOf([1, 1, 1], [1, 2, 3]), 14, 1e-9],
  ["medium: P(sum > 5), percent", 100 * (1 - normCdf(5 / Math.sqrt(14))), 9.1, 0.05],
  ["medium: with the diagonal only, percent", 100 * (1 - normCdf(5 / Math.sqrt(6))), 2.1, 0.05],
  ["interview: both above 0, from the angle", 135 / 360, 0.375, 1e-12],
  ["interview: both above 0, simulated", both, 0.375, 0.02],
];
