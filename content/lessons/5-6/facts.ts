import type { Fact } from "@/lib/lesson-types";
import { normCdf, normPdf } from "@/lib/quant/normal";
import { blackScholes } from "@/lib/quant/options";
import { COVER, coverChance, coverPrice, healed, tilt, weights } from "./maths";

const [p, q] = [0.6, 1 / 3];
const cover = (sigma: number) => COVER.book * blackScholes({ S: 100, K: COVER.K, T: COVER.T, r: COVER.r, sigma, q: 0, kind: "put" });
/** average over the standard bell by a fine sum */
const bell = (f: (z: number) => number) => Array.from({ length: 24_000 }, (_, i) => -12 + (i + 0.5) / 1000).reduce((s, z) => s + (f(z) * normPdf(z)) / 1000, 0);
const rare = 1 - normCdf(4);
const s = 1.1;
const affinity = Math.sqrt((2 * s) / (1 + s * s));

export const facts: Fact[] = [
  ["guess: weights-on-patients", 100 * healed("A", 0.6), 74, 1e-9],
  ["guess: tilt-the-bell", 1000 * Math.exp(-1), 368, 0.5],
  ["guess: simulate-the-crash", 10_000 * coverChance(), 21, 0.5],
  ["hospital A, reported", 100 * healed("A", 0.6, 0), 88, 1e-9],
  ["hospital B, reported", 100 * healed("B", 0.6, 0), 79.5, 1e-9],
  ["hospital B, for the town", 100 * healed("B", 0.6), 81, 1e-9],
  ["A, weight of a simple case", weights("A", 0.6).simple, 0.5, 1e-12],
  ["A, weight of a hard case", weights("A", 0.6).hard, 3, 1e-12],
  ["one period, weight up", q / p, 0.556, 0.0005],
  ["one period, weight down", (1 - q) / (1 - p), 1.667, 0.0005],
  ["one period, average weight", p * (q / p) + (1 - p) * ((1 - q) / (1 - p)), 1, 1e-12],
  ["one period, share under Q", q * 120 + (1 - q) * 90, 100, 1e-9],
  ["one period, call under P", p * 20, 12, 1e-12],
  ["one period, call under Q", q * 20, 6.67, 0.005],
  ["one period, cost of the hedge", (2 / 3) * 100 - 60, 6.67, 0.005],
  ["average of the tilt", bell((z) => tilt(z, 1)), 1, 1e-6],
  ["centre after the tilt", bell((z) => z * tilt(z, 1)), 1, 1e-6],
  ["width after the tilt", bell((z) => (z - 1) ** 2 * tilt(z, 1)), 1, 1e-6],
  ["draws after a shift by 2", 1000 * Math.exp(-4), 18, 0.5],
  ["risk-neutral shift", (0.09 - 0.05) / 0.2, 0.2, 1e-12],
  ["weight of a bad year", tilt(-2, -0.2), 1.46, 0.005],
  ["weight of a good year", tilt(2, -0.2), 0.66, 0.005],
  ["price of the cover", coverPrice(), 30.07, 0.005],
  ["cover at 21%", cover(0.21), 50, 0.5],
  ["cover at 25%", cover(0.25), 236, 0.5],
  ["chance to end below 85", 100 * coverChance(), 0.21, 0.005],
  ["problem 1, average weight", (5 * 0.6 + 3) / 6, 1, 1e-12],
  ["problem 1, loaded die", (0.6 * 15 + 3 * 6) / 6, 4.5, 1e-12],
  ["problem 2, shift", (0.11 - 0.05) / 0.15, 0.4, 1e-12],
  ["problem 2, bad year", tilt(-1, -0.4), 1.38, 0.005],
  ["problem 2, good year", tilt(1, -0.4), 0.62, 0.005],
  ["problem 2, draws", 1000 * Math.exp(-0.16), 852, 0.5],
  ["P(Z > 4), in millionths", 1e6 * rare, 31.7, 0.05],
  ["plain draws for 10%, in millions", (1 - rare) / rare / 0.01 / 1e6, 3.16, 0.005],
  ["shifted draws for 10%", ((Math.exp(16) * normCdf(-8)) / rare ** 2 - 1) / 0.01, 451, 0.5],
  ["overlap of one step", affinity, 0.9977, 0.00005],
  ["overlap after 252 steps", affinity ** 252, 0.56, 0.005],
  ["overlap after 2,520 steps", affinity ** 2520, 0.0033, 0.00005],
  ["overlap by definition", bell((z) => Math.sqrt(Math.exp((z * z) / 2 - (z * z) / (2 * s * s)) / s)), affinity, 1e-6],
  ["overlap of a drift", bell((z) => Math.sqrt(tilt(z, 0.3))), Math.exp(-0.09 / 8), 1e-6],
];
