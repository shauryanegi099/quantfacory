import type { Fact } from "@/lib/lesson-types";
import { normCdf } from "@/lib/quant/normal";
import { createRng } from "@/lib/quant/rng";
import { above, beyond, cells, crowd, forward, FRAMES, HALL, heap, shaken, walkers } from "./maths";

/** The promenade. */
const table = [
  [0.7, 0.3, 0],
  [0.1, 0.8, 0.1],
  [0, 0.3, 0.7],
];
const ahead = (p: number[]) => [0, 1, 2].map((j) => p.reduce((s, v, i) => s + v * table[i][j], 0));
const back = (u: number[]) => table.map((row) => row.reduce((s, v, j) => s + v * u[j], 0));
let long = [100, 0, 0];
for (let i = 0; i < 300; i++) long = ahead(long);

/** The variance: dV = 2 (0.04 − V) dt + xi √V dB, from 0.09, after a quarter. */
const v = cells(0, 0.6, 150);
const square = (xi: number, start: number, T: number) => {
  const p0 = v.map((x) => (Math.abs(x - start) < 1e-9 ? 1 / 0.004 : 0));
  return forward((x) => 2 * (0.04 - x), (x) => xi * Math.sqrt(x), v, p0, T, 1)[1];
};
const quarter = square(0.4, 0.09, 0.25);

/** Chance that dV = 2(0.04 − V)dt + 0.6 √V dB from 0.04 has not touched 0 after a year: simulated as a squared Bessel path would be slow, so by its formula. */
const nu = 1 - (2 * 2 * 0.04) / 0.36;
const z = (2 * 2 * 0.04) / (0.36 * (Math.exp(2) - 1));
let [term, sum] = [1 / nu, 1 / nu];
for (let k = 1; k < 60; k++) {
  term *= z / (nu + k);
  sum += term;
}
/** Gamma function by its integral, with y = x^nu to remove the peak at zero. */
let gamma = 0;
for (let i = 0; i < 200000; i++) gamma += Math.exp(-(((i + 0.5) / 5000) ** (1 / nu))) / 5000 / nu;
const kept = (z ** nu * Math.exp(-z) * sum) / gamma;

/** Problem 4: the deer, by adding up the density. */
let [top, bottom] = [0, 0];
for (let x = 0.5; x < 8000; x++) {
  const p = x ** (0.4 / 0.09 - 2) * Math.exp((-0.4 * x) / 90);
  top += x * p;
  bottom += p;
}

/** Problem 6: second moment of dX = √(1 + X²) dB from 0 after half a year. */
const rng = createRng(6);
let square6 = 0;
for (let i = 0; i < 40000; i++) {
  let x = 0;
  for (let k = 0; k < 50; k++) x += Math.sqrt(1 + x * x) * 0.1 * rng.normal();
  square6 += (x * x) / 40000;
}

const tray = heap("two", 0.7);
const wild = heap("two", 0.95);
const hall = crowd(2);
const counted = shaken("two", 0.7, 99, 4000)[FRAMES].filter((x) => x > 0).length / 4;
const strolling = walkers(2, 5, 6000).x[FRAMES].filter((x) => x < HALL / 2).length / 6;

export const facts: Fact[] = [
  ["guess: cloud-becomes-density", 1000 * beyond(tray.x, tray.p[FRAMES], 0), 360, 3],
  ["the marbles, counted on their own", counted, 360, 30],
  ["shaken harder", 1000 * beyond(wild.x, wild.p[FRAMES], 0), 490, 3],
  ["guess: calm-half-fills-up", 1000 * (1 - beyond(hall.x, hall.p[FRAMES], HALL / 2)), 800, 3],
  ["the people, counted on their own", strolling, 800, 25],
  ["steps three times as long", (1000 * 9) / 10, 900, 1e-9],
  ["long-run chance above the level", 100 * above(0.5, 1, 2, 1, 50), 16, 0.2],
  ["promenade forward: West", ahead(ahead([100, 0, 0]))[0], 52, 1e-9],
  ["promenade forward: Stand", ahead(ahead([100, 0, 0]))[1], 45, 1e-9],
  ["promenade forward: East", ahead(ahead([100, 0, 0]))[2], 3, 1e-9],
  ["promenade backward: West", back(back([0, 1, 0]))[0], 0.45, 1e-9],
  ["promenade backward: Stand", back(back([0, 1, 0]))[1], 0.7, 1e-9],
  ["promenade in the long run: West", long[0], 20, 1e-6],
  ["promenade in the long run: Stand", long[1], 60, 1e-6],
  ["problem 2: West", ahead(ahead([0, 100, 0]))[0], 15, 1e-9],
  ["above 0.04, percent", 100 * beyond(v, quarter, 0.04), 72, 0.5],
  ["above 0.08, percent", 100 * beyond(v, quarter, 0.08), 35, 0.5],
  ["above 0.12, percent", 100 * beyond(v, quarter, 0.12), 13, 0.5],
  ["above 0.16, percent", 100 * beyond(v, quarter, 0.16), 4.2, 0.05],
  ["above 0.20, percent", 100 * beyond(v, quarter, 0.2), 1.2, 0.05],
  ["above 0.12 from 0.018", 100 * beyond(v, square(0.4, 0.018, 0.25), 0.12), 0.6, 0.05],
  ["above 0.12 from 0.042", 100 * beyond(v, square(0.4, 0.042, 0.25), 0.12), 2.8, 0.05],
  ["above 0.12 from 0.15", 100 * beyond(v, square(0.4, 0.15, 0.25), 0.12), 36, 0.5],
  ["volatility for a variance of 0.12", 100 * Math.sqrt(0.12), 35, 0.5],
  ["limit broken: bell", 100 * (1 - normCdf(2)), 2.3, 0.05],
  ["limit broken: exponential", 100 * Math.exp(-3), 5, 0.05],
  ["bell below zero", 100 * normCdf(-1), 16, 0.2],
  ["has touched zero within a year, percent", 100 * (1 - kept), 75, 0.2],
  ["problem 1: ln", 0.08 - 0.5 * 0.4 ** 2, 0, 1e-9],
  ["problem 1: square", 2 * 0.08 + 0.4 ** 2, 0.32, 1e-9],
  ["problem 4: mean", top / bottom, 775, 0.5],
  ["problem 4: alpha", 0.4 / 0.09 - 1, 3.44, 0.005],
  ["problem 4: beta", 0.4 / 90, 0.00444, 0.00001],
  ["problem 4: largest sigma", Math.sqrt(0.4), 0.63, 0.005],
  ["problem 5: mean", 1 / (2 * 0.5), 1, 1e-9],
  ["problem 6: second moment after half a year, simulated", square6, Math.exp(0.5) - 1, 0.03],
];
