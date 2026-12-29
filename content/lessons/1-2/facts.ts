import type { Fact } from "@/lib/lesson-types";
import { mean, std, variance } from "@/lib/quant/stats";
import { callAt, DELTA, dot, fits, PRICE, risk, table } from "./maths";

const ships = [[6, 2, 15], [6, 3, 12], [7, 1, 20], [6, 4, 9], [8, 2, 30]];
const fees = [120, 900, 40];
const income = ships.map((row) => dot(row, fees));
const column = (j: number) => ships.reduce((s, row) => s + row[j], 0);

const a = [-50, 20, 10, -5, 30];
const b = [45, -40, 5, 10, -20];
const both = a.map((x, i) => x + b[i]);

const v = [600_000, 400_000, -900_000];
const ten = table(10, 47);
const hedged = ten.map((r) => dot(r, v));
const open = ten.map((r) => dot(r, [600_000, 400_000, 0]));

/** Sample covariance matrix of the ten rows, and the variance it gives. */
const means = [0, 1, 2].map((j) => mean(ten.map((r) => r[j])));
const C = means.map((mi, i) => means.map((mj, j) => ten.reduce((s, r) => s + (r[i] - mi) * (r[j] - mj), 0) / 9));
const byTheorem = v.reduce((s, vi, i) => s + vi * dot(C[i], v), 0);
const spread = (x: number[]) => x.reduce((s, y) => s + (y - mean(x)) ** 2, 0) / (x.length - 1);

const two = (x: number, y: number) => Math.sqrt((0.02 * x) ** 2 + (0.01 * y) ** 2 + 2 * 0.5 * 0.02 * 0.01 * x * y);
const cov = 0.015 ** 2 * 0.8 * 1_000_000;

export const facts: Fact[] = [
  ["guess: row-by-row", -dot([-0.02, -0.02, -0.02], v), 2000, 1e-6],
  ["guess: stretch-to-fit", fits([5], [5, 1])!.reduce((x, y) => x * y, 1), 25, 0],
  ["guess: line-lets-go", PRICE - callAt(70), 10, 0.05],
  ["harbour, day 1", income[0], 3120, 0],
  ["harbour, day 2", income[1], 3900, 0],
  ["harbour, day 3", income[2], 2540, 0],
  ["harbour, day 4", income[3], 4680, 0],
  ["harbour, day 5", income[4], 3960, 0],
  ["harbour, total", income.reduce((x, y) => x + y, 0), 18_200, 0],
  ["harbour, cargo", column(1) * 900, 10_800, 0],
  ["harbour, cargo fee up by 50", column(1) * 50, 600, 0],
  ["shares owned lose", 0.02 * 1_000_000, 20_000, 1e-6],
  ["the short sale earns", 0.02 * 900_000, 18_000, 1e-6],
  ["desk A, worst day", Math.min(...a), -50, 0],
  ["desk B, worst day", Math.min(...b), -40, 0],
  ["both, worst day", Math.min(...both), -20, 0],
  ["both, day 1", both[0], -5, 0],
  ["both, day 3", both[2], 15, 0],
  ["both, day 4", both[3], 5, 0],
  ["both, day 5", both[4], 10, 0],
  ["no hedge, typical day", risk([600_000, 400_000, 0], 0.8), 14_262, 0.5],
  ["900,000 short, typical day", risk(v, 0.8), 7852, 0.5],
  ["800,000 short, typical day", risk([600_000, 400_000, -800_000], 0.8), 7707, 1],
  ["750,000 is worse", Math.sign(risk([600_000, 400_000, -750_000], 0.8) - risk([600_000, 400_000, -800_000], 0.8)), 1, 0],
  ["850,000 is worse", Math.sign(risk([600_000, 400_000, -850_000], 0.8) - risk([600_000, 400_000, -800_000], 0.8)), 1, 0],
  ["best hedge", cov / 0.015 ** 2, 800_000, 1e-6],
  ["correlation of the portfolio with C", cov / (risk([600_000, 400_000, 0], 0.8) * 0.015), 0.841, 0.0005],
  ["what is left of the risk", Math.sqrt(1 - (cov / (risk([600_000, 400_000, 0], 0.8) * 0.015)) ** 2), 0.54, 0.005],
  ["best hedge at correlation 0.3, risk", risk([600_000, 400_000, -300_000], 0.3), 11_364, 0.5],
  ["900,000 short at correlation 0.3, risk", risk(v, 0.3), 14_497, 0.5],
  ["no hedge at correlation 0.3, risk", risk([600_000, 400_000, 0], 0.3), 12_223, 0.5],
  ["the theorem on the ten days of the animation", Math.sqrt(byTheorem / spread(hedged)), 1, 1e-9],
  ["animation, the short sale shrinks the profits", Math.sign(std(open) - 1.5 * std(hedged)), 1, 0],
  ["animation, variances agree with the library", spread(open) / variance(open), 1, 0.12],
  ["price of the option", PRICE, 10.45, 0.005],
  ["slope at 100", DELTA, 0.6368, 5e-5],
  ["fall of 30, linear", 30 * DELTA, 19.1, 0.05],
  ["seller after a fall of 30", PRICE - callAt(70) - 30 * DELTA, -9.1, 0.05],
  ["seller after a rise of 30", PRICE - callAt(130) + 30 * DELTA, -5.9, 0.05],
  ["seller after a move of 1", PRICE - callAt(99) - DELTA, -0.009, 0.0006],
  ["10,000 hedged options, fall of 30", 10_000 * (PRICE - callAt(70) - 30 * DELTA), -91_000, 500],
  ["two shares, one short", two(100_000, -200_000), 2000, 1e-6],
  ["two shares, both owned", two(100_000, 200_000), 3464, 0.5],
  ["bakery, first day", 40 * 3 + 25 * 4 + 10 * 2.5, 245, 0],
];
