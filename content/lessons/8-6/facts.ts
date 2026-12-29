import type { Fact } from "@/lib/lesson-types";
import { createRng } from "@/lib/quant/rng";
import { std } from "@/lib/quant/stats";
import { arrives, backward, bond, cells, couriers, flights, leaky, leakyDraws, ROWS, surface, TICKS } from "./maths";

const net = surface();
const all = flights(0.05, 0.2, 77);
/** The contract at 100, simulated once more on its own. */
const rng = createRng(860);
const paid = Float64Array.from({ length: 400_000 }, () => Math.exp(-0.05) * Math.max(100 * Math.exp(0.03 + 0.2 * rng.normal()) - 100, 0));
const { sun, patience } = couriers(860, 8000);
const kept = (rate: number) => sun.filter((s, k) => rate * s[TICKS] < patience[k]).length / 80;
const melted = (rate: number) => sun.reduce((s, x) => s + Math.exp(-rate * x[TICKS]), 0) / 80;

/** exp(∓½∫B²) over a time T, by the equation on a grid. */
const x = cells(-12, 12, 480);
const middle = (sign: number, T: number) => backward(() => 0, () => 1, (v) => (sign * v * v) / 2, x, x.map(() => 1), T, 1)[1][240];

/** The bond by the equation. */
const r = cells(-0.0505, 0.1305, 181);
const byGrid = backward((v) => 0.5 * (0.04 - v), () => 0.01, (v) => v, r, r.map(() => 1), 5, 1)[1][80];
const five = bond(0.03, 0.5, 0.04, 0.01, 5);
const area = 0.04 * 5 - (0.01 * (1 - Math.exp(-2.5))) / 0.5;

/** The lower solution satisfies v_t = ½ x⁴ v_xx, with t the time that is left. */
const h = 1e-3;
const inTime = (leaky(1 + h, 2) - leaky(1 - h, 2)) / (2 * h);
const inPlace = (0.5 * 16 * (leaky(1, 2 + h) - 2 * leaky(1, 2) + leaky(1, 2 - h))) / h ** 2;

export const facts: Fact[] = [
  ["guess: average-flies-back", net[0][4], 10.45, 0.01],
  ["the same, simulated", paid.reduce((s, v) => s + v, 0) / paid.length, 10.45, 0.08],
  ["standard deviation of one payment", std(paid), 15, 0.5],
  ["sampling error of 3,000 paths", std(paid) / Math.sqrt(3000), 0.3, 0.05],
  ["error of 100,000 paths", 15 / Math.sqrt(1e5), 0.05, 0.003],
  ["largest distance between net and dots, in value", Math.max(...all.map((a) => Math.abs(a.average - net[Math.round([0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.9][a.row] * ROWS)][a.col]))), 0.5, 1],
  ["guess: melt-or-steal", 100 * arrives(1, 2), 47, 0.5],
  ["ice melted, simulated", melted(1), 47, 1.5],
  ["trays kept, simulated", kept(1), 47, 2],
  ["average time in the sun", 100 * Math.exp(-1), 37, 0.3],
  ["strong thieves: trays kept", 100 * arrives(3, 2), 24, 0.5],
  ["strong thieves, simulated", kept(3), 24, 2],
  ["strong thieves: less than half an hour of sun, percent of the trays kept", (100 * sun.reduce((s, x) => s + (x[TICKS] < 0.5 ? Math.exp(-3 * x[TICKS]) : 0), 0)) / sun.reduce((s, x) => s + Math.exp(-3 * x[TICKS]), 0), 90, 1.5],
  ["strong thieves: one hour in the sun", 100 * Math.exp(-3), 5, 0.05],
  ["trays of ice: average", 0.25 + 0.5 * 0.9 + 0.25 * 0.81, 0.9025, 1e-9],
  ["lower solution at 2 after a year", leaky(1, 2), 0.77, 0.005],
  ["the same, simulated", leakyDraws(9, 200_000)(1, 2), 0.77, 0.01],
  ["the lower curve solves the equation", inTime / inPlace, 1, 1e-4],
  ["ceiling of the average after a year", leaky(1, 1e6), Math.sqrt(2 / Math.PI), 1e-5],
  ["bond by formula", five, 0.8343, 0.00005],
  ["bond by the equation", byGrid, 0.8343, 0.0001],
  ["area of the average rate", area, 0.1816, 0.0001],
  ["bond with the average rate", Math.exp(-area), 0.8339, 0.00005],
  ["believed gain on 10 million", 1e7 * (0.8341 - Math.exp(-area)), 2000, 5],
  ["true loss on 10 million", 1e7 * (five - 0.8341), 1900, 40],
  ["seven years: record too high, percent", 100 * (bond(0.03, 0.5, 0.0272, 0.01, 7) / bond(0.03, 0.5, 0.04, 0.01, 7) - 1), 6.7, 0.1],
  ["seven years: fair", bond(0.03, 0.5, 0.04, 0.01, 7), 0.7712, 0.0001],
  ["reward for being far away, T = 1", middle(-1, 1), 1.36, 0.01],
  ["reward for being far away, T = 1.5", 1 / Math.sqrt(Math.cos(1.5)), 3.76, 0.005],
  ["problem 4", (1 - Math.exp(-0.5)) / 0.05, 7.87, 0.005],
  ["problem 6, by the equation", middle(1, 1), 0.805, 0.0006],
  ["problem 6, by the formula", 1 / Math.sqrt(Math.cosh(1)), 0.805, 0.0005],
  ["problem 6: average area", Math.exp(-0.25), 0.779, 0.0005],
  ["quiz: survivors", Math.exp(-0.5), 0.61, 0.005],
  ["quiz: 50 to the power 8, in millions of millions", 50 ** 8 / 1e12, 39, 0.1],
];
