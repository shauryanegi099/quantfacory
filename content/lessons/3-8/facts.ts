import type { Fact } from "@/lib/lesson-types";
import { ASSETS, assetDays, at, CURVE, curveDay, dot, firstShare, ownDirections, risk, WORKERS } from "./maths";
import { createRng } from "@/lib/quant/rng";

const people = ownDirections(WORKERS);
const own = ownDirections(CURVE);
const total = own.values.reduce((s, v) => s + v, 0);
const hedged = at(30).map((x, i) => x - at(2)[i]);
const share = (h: number[], k: number) => (dot(own.vectors[k], h) ** 2 * own.values[k]) / risk(h) ** 2;
// Two hedges: solve two equations for the exposures in 2 and 10 years.
const [a, b, c, d] = [own.vectors[0][2], own.vectors[0][6], own.vectors[1][2], own.vectors[1][6]];
const [p, q] = [-own.vectors[0][9], -own.vectors[1][9]];
const in2 = (p * d - b * q) / (a * d - b * c);
const in10 = (a * q - c * p) / (a * d - b * c);
const two = at(30).map((x, i) => x + at(2, in2)[i] + at(10, in10)[i]);
const rng = createRng(4);
const days = Array.from({ length: 40 }, () => curveDay(rng));
const dayShare = (day: number, k: number) => (100 * dot(own.vectors[k], days[day - 1]) ** 2) / dot(days[day - 1], days[day - 1]);
const lucky = (n: number) => {
  let s = 0;
  for (let k = 0; k < 400; k++) s += firstShare(assetDays(n, 0, 1000 + k), n) / 400;
  return 100 * s;
};
const angle = (x: number, y: number, z: number) => (90 / Math.PI) * Math.atan2(2 * y, x - z);

// The table is linear in the slope variance: risk² = base + s²·x² + 2·link·level·s·x. Find s where hedged and unhedged agree.
const place = (y: number) => (2 * Math.log(y / 0.5)) / Math.log(60) - 1;
const bendOf = (y: number) => 1 - 2 * place(y) ** 2;
const position = (s: number, on2: number, level = 5, bend = 1.5, link = -0.3) => {
  const [l, m, k] = [1 + on2, place(30) + on2 * place(2), bendOf(30) + on2 * bendOf(2)];
  return level ** 2 * l * l + s * s * m * m + 2 * link * level * s * l * m + bend ** 2 * k * k + 0.25 * (1 + on2 * on2);
};
const helps = (level: number, bend: number, link: number) => position(3, -1, level, bend, link) < position(3, 0, level, bend, link);
let levelLimit = 5;
while (helps(levelLimit, 1.5, -0.3)) levelLimit -= 0.001;
let bendLimit = 1.5;
while (helps(5, bendLimit, -0.3)) bendLimit += 0.001;
let linkLimit = -0.3;
while (helps(5, 1.5, linkLimit)) linkLimit -= 0.001;
let slopeLimit = 0;
while (position(slopeLimit, -1) < position(slopeLimit, 0)) slopeLimit += 0.001;

export const facts: Fact[] = [
  ["guess: one-number-per-worker", (100 * 25) / 30, 83, 0.5],
  ["guess: ten-rates-three-moves", Number(own.values[0] + own.values[1] < 0.99 * total) * 3 * Number(own.values[0] + own.values[1] + own.values[2] > 0.99 * total), 3, 0],
  ["guess: a-direction-made-of-luck", lucky(60), 11.5, 0.25],
  ["workers: eigenvalues", people.values[0] * 100 + people.values[1], 2505, 1e-9],
  ["workers: best angle", angle(9, 8, 21), 63, 0.5],
  ["workers: best angle in inches", angle(9, 8 / 2.54, 21 / 2.54 ** 2), 24, 0.5],
  ["workers: share with correlations", 50 * (1 + 8 / Math.sqrt(189)), 79, 0.5],
  ["workers: trousers alone", (100 * 21) / 30, 70, 1e-9],
  ["worker (4, 3): score", 10 / Math.sqrt(5), 4.47, 0.005],
  ["worker (4, 3): miss", Math.sqrt(5), 2.24, 0.005],
  ["level", (100 * own.values[0]) / total, 84.1, 0.05],
  ["slope", (100 * own.values[1]) / total, 11.2, 0.05],
  ["bend", (100 * own.values[2]) / total, 4.1, 0.05],
  ["first two", (100 * (own.values[0] + own.values[1])) / total, 95.3, 0.05],
  ["first three", (100 * (own.values[0] + own.values[1] + own.values[2])) / total, 99.4, 0.05],
  ["day 2 is slope", dayShare(2, 1), 93, 0.5],
  ["day 28 is bend", dayShare(28, 2), 83, 0.6],
  ["day 28, level and slope", dayShare(28, 0) + dayShare(28, 1), 13, 0.6],
  ["30-year alone", risk(at(30)), 5.24, 0.005],
  ["hedged with 2 years", risk(hedged), 4.84, 0.005],
  ["risk left", (100 * risk(hedged)) / risk(at(30)), 92, 0.5],
  ["left variance: level", 100 * share(hedged, 0), 7, 0.5],
  ["left variance: slope", 100 * share(hedged, 1), 65, 0.5],
  ["left variance: bend", 100 * share(hedged, 2), 28, 0.5],
  ["exposure to the level", dot(own.vectors[0], hedged), -0.079, 0.0005],
  ["exposure to the slope", dot(own.vectors[1], hedged), 0.685, 0.0005],
  ["exposure to the bend", dot(own.vectors[2], hedged), 0.74, 0.0005],
  ["correlation of 2 and 30 years", CURVE[2][9] / Math.sqrt(CURVE[2][2] * CURVE[9][9]), 0.6, 0.005],
  ["two hedges: 2 years", in2, 0.717, 0.0005],
  ["two hedges: 10 years", in10, -1.691, 0.0005],
  ["two hedges: risk", risk(two), 2.35, 0.005],
  ["two hedges: share of the bend", 100 * share(two, 2), 82, 0.5],
  ["slope size at which the 2-year hedge stops helping", slopeLimit, 3.5, 0.05],
  ["level size at which the 2-year hedge starts helping", levelLimit, 4.5, 0.05],
  ["bend size at which the 2-year hedge stops helping", bendLimit, 2, 0.05],
  ["link at which the 2-year hedge stops helping", linkLimit, -0.4, 0.05],
  ["30-year alone: variance from the level", 100 * share(at(30), 0), 61, 0.5],
  ["30-year alone: exposure to the slope", dot(own.vectors[1], at(30)), 0.49, 0.005],
  ["30-year alone: exposure to the bend", dot(own.vectors[2], at(30)), 0.5, 0.0055],
  ["second year expected, 2-year hedge", Math.sqrt(position(4.5, -1)), 6.6, 0.05],
  ["second year expected, no hedge", Math.sqrt(position(4.5, 0)), 5.9, 0.05],
  ["days that are mostly level", Number(days.filter((x) => dot(own.vectors[0], x) ** 2 > 0.5 * dot(x, x)).length > 20), 1, 0],
  ["luck after 1,000 days", 100 * firstShare(assetDays(1000, 0, 7), 1000), 6.1, 0.05],
  ["real common move", (100 * (1 + (ASSETS - 1) * 0.3)) / ASSETS, 33.5, 1e-9],
  ["equal correlations: 50 shares", (100 * (1 + 49 * 0.3)) / 50, 31.4, 1e-9],
  ["equal correlations: each of the others", (100 * 0.7) / 50, 1.4, 1e-9],
  ["2 by 2 problem: covariances", (100 * ownDirections([[5, 2], [2, 2]]).values[0]) / 7, 86, 0.5],
  ["2 by 2 problem: correlations", 50 * (1 + 2 / Math.sqrt(10)), 82, 0.5],
];
