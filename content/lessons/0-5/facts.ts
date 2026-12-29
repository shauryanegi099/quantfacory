import type { Fact } from "@/lib/lesson-types";
import { containers, COST, explain, G, hill, risk, value } from "./maths";

/** What the slopes in the stock and the volatility miss, for 1,000 options. */
const missed = (dS: number, dSigma: number) => 1000 * (value(dS, dSigma, 0) - value(0, 0, 0) - G.delta * dS - G.vega * dSigma);
const day = explain(1, -0.03, 1);
const along = explain(-2, 0.03, 1);
const bad = explain(-10, 0.08, 1);
/** The best split of a budget, found by trying every hundredth of an hour. */
const bestCranes = (budget: number) => {
  let [best, at] = [0, 0];
  for (let c = 0.01; c < budget / COST.crane; c += 0.01) {
    const q = containers(c, (budget - COST.crane * c) / COST.worker);
    if (q > best) [best, at] = [q, c];
  }
  return { best, at };
};
const lowest = () => {
  let [low, at] = [1, 0];
  for (let a = 0; a <= 1; a += 0.0001) if (risk(a, 1 - a) < low) [low, at] = [risk(a, 1 - a), a];
  return { low, at };
};
const target = (goal: number) => {
  let low = 1;
  for (let a = 0; a <= 1; a += 0.0005) low = Math.min(low, 0.04 * a * a + 0.01 * ((goal - 0.06 * a) / 0.03) ** 2);
  return low;
};
const steepest = Math.max(...Array.from({ length: 3600 }, (_, i) => (hill(Math.cos((i * Math.PI) / 1800) / 1000, Math.sin((i * Math.PI) / 1800) / 1000) - hill(0, 0)) * 1000 * 100));

export const facts: Fact[] = [
  ["guess: compass-walk", steepest, 5, 1e-3],
  ["guess: budget-line", bestCranes(1600).at, 10, 0.02],
  ["guess: pnl-parts", -day.vol, 1126, 0.5],
  ["harbour, 16 and 16", containers(16, 16), 64, 1e-9],
  ["cost of 16 and 16", 16 * COST.crane + 16 * COST.worker, 1600, 0],
  ["one more crane hour", containers(17, 16), 65.97, 0.005],
  ["per money, workers at 16 and 16", (containers(16, 16.001) - 64) / 0.001 / COST.worker, 0.1, 1e-4],
  ["per money, cranes at 16 and 16", (containers(16.001, 16) - 64) / 0.001 / COST.crane, 0.025, 1e-4],
  ["best harbour plan", bestCranes(1600).best, 80, 1e-3],
  ["budget of 2,000", bestCranes(2000).best, 100, 1e-3],
  ["harbour multiplier", bestCranes(1601).best - bestCranes(1600).best, 0.05, 1e-3],
  ["money moved to workers", 16 * COST.crane - 10 * COST.crane, 480, 0],
  ["lowest risk, share", lowest().at, 0.2, 1e-3],
  ["lowest risk", lowest().low, 0.0894, 5e-5],
  ["delta", G.delta, 0.6368, 5e-5],
  ["vega", G.vega, 37.52, 0.005],
  ["theta", G.theta, -6.41, 0.005],
  ["stock part", day.stock, 637, 0.5],
  ["volatility part", day.vol, -1126, 0.5],
  ["time part", day.time, -25, 0.5],
  ["sum", day.sum, -514, 0.5],
  ["truth", day.truth, -486, 0.5],
  ["gap", day.gap, 29, 0.5],
  ["along the contour, stock", along.stock, -1274, 0.5],
  ["along the contour, volatility", along.vol, 1126, 0.5],
  ["along the contour, truth", along.truth, -125, 0.5],
  ["bad day, sum", bad.sum, -3392, 0.5],
  ["bad day, truth", bad.truth, -2534, 0.5],
  ["bad day, gap", bad.gap, 858, 0.5],
  ["map, stock 1.5", missed(1.5, 0), 20, 2],
  ["map, stock 3", (missed(3, 0) + missed(-3, 0)) / 2, 85, 1],
  ["map, stock +10", missed(10, 0), 840, 5],
  ["map, stock -10", missed(-10, 0), 1010, 5],
  ["map, stock +10 and volatility -8 points", missed(10, -0.08), 1700, 50],
  ["total delta", G.delta - 0.002 * G.vega, 0.5618, 5e-5],
  ["ferry, exact", 12.5 * 280 - 3600, -100, 1e-9],
  ["three investments, first share", 100 / 150, 2 / 3, 1e-9],
  ["three investments, volatility", Math.sqrt((0.1 * 2) ** 2 / 9 + (2 * 0.2 ** 2) / 36), 0.0816, 5e-5],
  ["target 3%, variance", target(0.03), 0.005, 1e-6],
  ["target 3%, volatility", Math.sqrt(target(0.03)), 0.0707, 5e-5],
  ["target 4%, variance", target(0.04), 0.0089, 5e-5],
  ["target 4%, forecast by the multiplier", 0.005 + 0.01 / 3, 0.0083, 5e-5],
  ["quiz: total slope", 0.6 - 40 * 0.005, 0.4, 1e-9],
];
