import type { Fact } from "@/lib/lesson-types";
import { blackScholes } from "@/lib/quant/options";
import { CALL } from "../11-1/maths";
import { butterfly, fourChanges, grams, heat, RIVER } from "./maths";

const put = blackScholes({ ...CALL, kind: "put" });
const world = fourChanges(0.1, 0.2);
const last = world.curves[2];
const m = 0.05 - 0.02;
/** the explicit scheme of the Python cells, for a call or a put with strike 100 */
const grid = (sign: number, S: number, dy: number, lambda: number, width = 7) => {
  const half = Math.ceil((width * 0.2) / dy);
  const start = Float64Array.from({ length: 2 * half + 1 }, (_, i) => Math.max(sign * (Math.exp(Math.log(S) + m + (i - half) * dy) - 100), 0));
  const steps = Math.ceil(0.02 / (lambda * dy ** 2) - 1e-9);
  return Math.exp(-0.05) * heat(start, 0.02 / (steps * dy ** 2), steps)[half];
};

export const facts: Fact[] = [
  ["guess: ink-in-a-river", grams(RIVER.post, RIVER.minutes), 3.5, 0.05],
  ["guess: payoff-melts-back", butterfly(100, 1, 10, 0.2), 1.84, 0.005],
  ["middle of the ink", RIVER.flow * RIVER.minutes, 16, 1e-9],
  ["ink that is left", 100 * Math.exp(-RIVER.fade * RIVER.minutes), 67, 0.05],
  ["spread of the ink", Math.sqrt(2 * RIVER.D * RIVER.minutes), 2.83, 0.005],
  ["ink 4 m ahead of the middle, none faded", grams(4, RIVER.minutes, 0, 0), 5.19, 0.005],
  ["ink at the post", 5.19 * 0.67, 3.48, 0.005],
  ["two-year area before the interest", 100 * last.area, 82, 0.5],
  ["y for the put", Math.log(100) + m, 4.6352, 0.00005],
  ["that as a share price", 100 * Math.exp(m), 103.05, 0.005],
  ["u there", put * Math.exp(0.05), 5.859, 0.0005],
  ["put", put, 5.5735, 0.00005],
  ["call by parity", put + 100 - 100 * Math.exp(-0.05), 10.4506, 0.00005],
  ["spread after a year", 100 * 0.2, 20, 1e-9],
  ["butterfly with 40%, 3 months", butterfly(100, 0.25, 10, 0.4), 1.9, 0.05],
  ["butterfly on A, one year, rate 0", butterfly(100, 1, 10, 0.2, 0), 1.95, 0.005],
  ["butterfly on B, 3 months, rate 0", butterfly(100, 0.25, 10, 0.4, 0), 1.95, 0.005],
  ["butterfly on A, 3 months, rate 0", butterfly(100, 0.25, 10, 0.2, 0), 3.69, 0.005],
  ["grid: put", grid(-1, 100, 0.01, 0.25), 5.5723, 0.00006],
  ["grid: call, dy 0.02", grid(1, 100, 0.02, 0.25), 10.4552, 0.00006],
  ["exercise: put at 90", blackScholes({ ...CALL, S: 90, kind: "put" }), 10.21, 0.005],
  ["exercise: put at 110", blackScholes({ ...CALL, S: 110, kind: "put" }), 2.79, 0.005],
  ["problem 1, y", Math.log(50) + (0.03 - 0.045) * 0.5, 3.9045, 0.00005],
  ["problem 1, price", 4.2 * Math.exp(-0.015), 4.14, 0.005],
  ["problem 2, price", 10 * Math.exp(-(0.05 / 2 + 0.04 / 8)), 9.7, 0.005],
  ["problem 5, alpha", -m / 0.04, -0.75, 1e-9],
  ["problem 5, beta", -(m ** 2) / 0.08, -0.01125, 1e-9],
  ["problem 5, theta", m / 0.2, 0.15, 1e-9],
  ["lambda after halving dy", 0.02 / (200 * 0.01 ** 2), 1, 1e-9],
];
