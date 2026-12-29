import type { Fact } from "@/lib/lesson-types";
import { AMERICAN, gammas, left, march, quarter, solve3, sweeps, trueGamma, truth } from "./maths";

const EUROPEAN = 5.573526;
const wild = march({ steps: 20, start: 0 });
const calm = march({ steps: 20 });
const last = (run: ReturnType<typeof march>) => gammas(run.S, run.values[run.values.length - 1]);
const J = (wild.S.length - 1) / 2;
const q = quarter();
const gap = q.inside.map((v, j) => v - q.after[j]);
const miss = (steps: number, early: "after" | "inside") => march({ steps, early }).price - AMERICAN;
const small = (floor?: number[]) =>
  solve3(Float64Array.from([0, -1, -1]), Float64Array.from([3, 3, 3]), Float64Array.from([-1, -1, 0]), Float64Array.from([5, -2, 8]), floor && Float64Array.from(floor));
const shrink = 25 / 26.0125;
const far = Math.max(...q.inside.map((v, j) => v - q.pays[j]));

export const facts: Fact[] = [
  ["guess: medicine-in-long-steps", 100 * left("start", 4), -100, 1e-9],
  ["guess: three-schemes-on-every-wave", Math.log(0.01) / Math.log(19 / 21), 46, 0.5],
  ["guess: sweep-by-node", sweeps(1.6, 1, q).enough, 13, 0],
  ["truth after four hours", truth(4), 13.5, 0.05],
  ["truth after two hours", truth(2), 36.8, 0.05],
  ["truth after six hours", truth(6), 5, 0.05],
  ["end, four hours", 100 * left("end", 4), 33.3, 0.05],
  ["end, six hours", 100 * left("end", 6), 25, 1e-9],
  ["average, two hours", 100 * left("both", 2), 33.3, 0.05],
  ["average, four hours", 100 * left("both", 4), 0, 1e-9],
  ["average, six hours", 100 * left("both", 6), -20, 1e-9],
  ["average, one hour", 100 * left("both", 1), 60, 1e-9],
  ["truth after one hour", truth(1), 60.7, 0.05],
  ["end, one hour", 100 * left("end", 1), 66.7, 0.05],
  ["shortest wave at 10, Crank-Nicolson", -19 / 21, -0.905, 0.0005],
  ["shortest wave at 20, Crank-Nicolson", -39 / 41, -0.95, 0.002],
  ["left of the zigzag after 10 steps", (19 / 21) ** 10, 0.37, 0.005],
  ["left of the zigzag after 20 steps", (19 / 21) ** 20, 0.135, 0.001],
  ["four implicit halves at 10", (1 / 21) ** 4 * 1e6, 5, 0.2],
  ["price at 100, plain", EUROPEAN - wild.price, 0.015, 0.0005],
  ["gamma at 100, plain", last(wild)[J], 0.064, 0.0005],
  ["gamma next to it, plain", last(wild)[J + 1], -0.015, 0.0005],
  ["gamma at 100, repaired", last(calm)[J], 0.0188, 0.00005],
  ["gamma at 100, truth", trueGamma(100, 1), 0.0188, 0.00005],
  ["five implicit steps", march({ steps: 5, start: 0, theta: 1 }).price - EUROPEAN, -0.186, 0.001],
  ["maximum afterwards, 40 steps", miss(40, "after"), -0.0176, 0.0001],
  ["inside, 40 steps", miss(40, "inside"), -0.0056, 0.0001],
  ["American, 40 steps", march({ steps: 40, early: "inside" }).price, 6.085, 0.0005],
  ["gap near the line", Math.max(...gap), 0.25, 0.005],
  ["gap at the strike", gap[q.J], 0.07, 0.006],
  ["one step at 100", q.inside[q.J], 2.964, 0.0005],
  ["sweeps with 1", sweeps(1, 1, q).enough, 71, 0],
  ["sweeps with 1.9", sweeps(1.9, 1, q).enough, 57, 0],
  ["explicit steps for this grid", Math.ceil(0.04 / 0.0001 + 0.05), 401, 0],
  ["operations, 401 explicit against 40 steps", (401 * 5) / (40 * 13), 3.9, 0.05],
  ["problem 1, start", left("start", 3), -0.5, 1e-9],
  ["problem 1, end", left("end", 3), 0.4, 1e-9],
  ["problem 1, both", left("both", 3), 0.143, 0.0005],
  ["problem 1, truth", truth(3) / 100, 0.223, 0.0005],
  ["problem 2, first", small()[0], 2, 1e-9],
  ["problem 2, second", small()[1], 1, 1e-9],
  ["problem 2, third", small()[2], 3, 1e-9],
  ["problem 2, second with floor", small([2.5, 0, 0])[1], 1.1875, 1e-9],
  ["problem 2, third with floor", small([2.5, 0, 0])[2], 3.0625, 1e-9],
  ["problem 4, lambda", (0.04 / 50) / (2 * 0.000025), 16, 1e-9],
  ["problem 4, after 50 steps", (31 / 33) ** 50, 0.044, 0.0005],
  ["problem 4, after four halves", (1 / 33) ** 4 * 1e7, 8.4, 0.05],
  ["problem 6, factor of one sweep", shrink, 0.961, 0.0005],
  ["problem 6, first error", far, 2.96, 0.05],
  ["problem 6, sweeps that are enough", Math.log(0.001 / 3) / Math.log(shrink), 201.7, 0.1],
];
