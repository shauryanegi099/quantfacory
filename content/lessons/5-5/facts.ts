import type { Fact } from "@/lib/lesson-types";
import { blackScholes } from "@/lib/quant/options";
import { blur, dist2, FLATS, landscape, meanSquare, onLine, onPlane, type Vec, waitValue } from "./maths";

const mean = (v: number[]) => v.reduce((a, b) => a + b, 0) / v.length;
const around = (v: number[], m: number) => v.reduce((s, x) => s + (x - m) ** 2, 0);
const all = Object.values(FLATS).flat();
const within = Object.values(FLATS).reduce((s, v) => s + around(v, mean(v)), 0);
const between = Object.values(FLATS).reduce((s, v) => s + v.length * (mean(v) - mean(all)) ** 2, 0);
const x: Vec = [2, 3, 7];
const picture = landscape();
/** E[first | larger of two uniform numbers = m], for m = 1, by a fine sum over a thin strip */
const larger = 0.5 * 1 + 0.5 * mean(Array.from({ length: 1000 }, (_, i) => (i + 0.5) / 1000));

export const facts: Fact[] = [
  ["guess: one-grey-per-block", mean([10, 20, 30, 80]), 35, 0],
  ["guess: foot-on-the-plane", dist2(x, onLine(x)), 14, 1e-9],
  ["guess: price-from-noise", waitValue(110), 14.1, 0.05],
  ["leg to the plane", dist2(x, onPlane(x)), 8, 1e-9],
  ["leg in the plane", dist2(onPlane(x), onLine(x)), 6, 1e-9],
  ["another answer", dist2(x, [3, 7, 7]), 17, 1e-9],
  ["another payoff, same foot", dist2(onPlane([2, 8, 2]), [2, 5, 5]), 0, 1e-12],
  ["blur twice or once", Math.max(...blur(blur(picture, 4), 16).map((v, i) => Math.abs(v - blur(picture, 16)[i]))), 0, 1e-9],
  ["loss of a shift by 15", meanSquare(blur(picture, 8).map((v) => v + 15), picture) - meanSquare(blur(picture, 8), picture), 225, 1e-6],
  ["rent, all", mean(all), 925, 0],
  ["rent, Centre", mean(FLATS.Centre), 1150, 0],
  ["rent, North", mean(FLATS.North), 700, 0],
  ["squares, total", around(all, mean(all)), 675_000, 0],
  ["squares, inside the districts", within, 270_000, 0],
  ["squares, between the districts", between, 405_000, 0],
  ["typical error without the district", Math.sqrt(around(all, mean(all)) / 8), 290, 0.5],
  ["typical error with the district", Math.sqrt(within / 8), 184, 0.5],
  ["value at 90", waitValue(90), 2.35, 0.005],
  ["value at 110", waitValue(110), 14.08, 0.005],
  ["today", blackScholes({ S: 100, K: 100, T: 1, r: 0.05, sigma: 0.2, q: 0, kind: "call" }), 10.45, 0.005],
  ["forecast of 4, shrunk", (4 * 1) / (1 + 3), 1, 0],
  ["die, open variance", (around([1, 3, 5], 3) + around([2, 4, 6], 4)) / 6, 8 / 3, 1e-12],
  ["die, total variance", around([1, 2, 3, 4, 5, 6], 3.5) / 6, 8 / 3 + 1 / 4, 1e-12],
  ["larger of two numbers", larger, 0.75, 1e-9],
  ["share of the spread that is kept", Math.sqrt(0.43), 0.66, 0.005],
];
