import type { Fact } from "@/lib/lesson-types";
import { climb, edges, noiseByDays, promises, seenAt, seenDirection } from "./maths";

const [few, many] = noiseByDays([250, 2000], 3);
const wild = noiseByDays([250], 3, true)[0];
const [low, high] = edges(0.4);
const strong = climb([1.5, 6], 250, 3);
const rows = promises([120, 256, 1500], 1);
const alike = promises([256], 1, 0);

export const facts: Fact[] = [
  ["guess: noise-has-a-shape", few[99], 2.58, 0.005],
  ["smallest after 250 days", few[0], 0.14, 0.005],
  ["smallest after 2000 days", many[0], 0.62, 0.005],
  ["largest after 2000 days", many[99], 1.46, 0.005],
  ["lower edge", low, 0.14, 0.005],
  ["upper edge", high, 2.66, 0.005],
  ["wild days: how many above the edge", wild.filter((v) => v > high).length >= 2 ? 1 : 0, 1, 0],
  ["visible from, 250 days", 1 + Math.sqrt(0.4), 1.63, 0.005],
  ["visible from, 1000 days", 1 + Math.sqrt(0.1), 1.32, 0.005],
  ["direction at 1.5 is hidden", strong[0].seen < 0.05 ? 1 : 0, 1, 0],
  ["direction at 6", 100 * strong[1].seen, 92, 0.5],
  ["promise, 120 days", rows.rows[0].promised, 0.11, 0.005],
  ["truth, 120 days", rows.rows[0].real, 0.8, 0.005],
  ["promise, 256 days", rows.rows[1].promised, 0.22, 0.005],
  ["truth, 256 days", rows.rows[1].real, 0.37, 0.005],
  ["cleaned, 256 days", rows.rows[1].cleaned, 0.31, 0.005],
  ["best possible", rows.best, 0.28, 0.005],
  ["cleaned is worse at 1500 days", rows.rows[2].cleaned > rows.rows[2].real ? 1 : 0, 1, 0],
  ["assets alike: equal parts are best", Math.abs(alike.equal - alike.best), 0, 1e-9],
  ["ratio of variances at q = 0.4", 1 / 0.6 ** 2, 2.8, 0.05],
  ["ratio of risks at q = 0.4", 1 / 0.6, 1.67, 0.005],
  ["average of the squares", 1 + 101 / 250, 1.404, 1e-9],
  ["real world: pairs", (100 * 99) / 2, 4950, 0],
  ["problem 1: upper edge", edges(0.25)[1], 2.25, 1e-9],
  ["problem 1: lower edge", edges(0.25)[0], 0.25, 1e-9],
  ["problem 2: all assets", Math.sqrt(0.4) / 99, 0.0064, 0.00005],
  ["problem 2: five assets", Math.sqrt(0.4) / 4, 0.158, 0.0005],
  ["problem 5: seen at", seenAt(3, 0.4), 3.6, 1e-9],
  ["problem 5: direction", 100 * seenDirection(3, 0.4), 75, 1e-9],
];
