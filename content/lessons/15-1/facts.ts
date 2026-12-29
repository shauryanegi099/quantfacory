import type { Fact } from "@/lib/lesson-types";
import { digital } from "@/lib/quant/options";
import { createRng } from "@/lib/quant/rng";
import { mean, std } from "@/lib/quant/stats";
import { AVERAGE_CALL, BASE, best, CALL, FILLED_SPREAD, highest, museumDay, oneStep, seenAt, SPREAD, tooHigh, twelve, WATCHED } from "./maths";

const rng = createRng(77);
const peak: number[] = [];
const gap: Record<number, number[]> = { 60: [], 15: [], 5: [] };
for (let d = 0; d < 20_000; d++) {
  const day = museumDay(rng);
  const top = highest(day, 1);
  peak.push(top);
  for (const every of [60, 15, 5]) gap[every].push(top - highest(day, every));
}
const missed = (every: number) => mean(gap[every]);
/** Total error of a plan with 960 counts. */
const plan = (every: number) => Math.hypot(missed(every), std(peak) / Math.sqrt(960 / (480 / every)));

const pay = createRng(5);
const runs = Array.from({ length: 200_000 }, () => twelve(pay));
const averageCall = Float64Array.from(runs, (x) => x.average);
const monthly = seenAt(12);
/** One step per path, and the chance that the path has not touched the barrier in between (lesson 6.7). */
const filled = Float64Array.from({ length: 400_000 }, () => {
  const end = 0.03 + 0.2 * pay.normal();
  const alive = 1 - Math.exp((-2 * Math.log(100 / 90) * Math.max(end + Math.log(100 / 90), 0)) / 0.04);
  return Math.exp(-0.05) * alive * Math.max(100 * Math.exp(end) - 100, 0);
});
/** Smallest error for bias b/m^beta, spread s and W random numbers. */
const smallest = (beta: number, W: number, b = 4, s = 16) => {
  const m = ((2 * beta * b * b * W) / (s * s)) ** (1 / (2 * beta + 1));
  return Math.hypot(b / m ** beta, s * Math.sqrt(m / W));
};

export const facts: Fact[] = [
  ["guess: busiest-minute", missed(60), 23, 0.4],
  ["guess: price-of-an-average", averageCall.reduce((a, b) => a + b, 0) / averageCall.length, 6.16, 0.06],
  ["guess: one-budget-two-errors", monthly - WATCHED, 0.91, 0.003],
  ["museum: gap with four counts an hour", missed(15), 9.3, 0.25],
  ["museum: gap with twelve counts an hour", missed(5), 4.0, 0.15],
  ["museum: spread of the peak from day to day", std(peak), 52, 1],
  ["museum: luck of 120 days", 52 / Math.sqrt(120), 4.7, 0.06],
  ["museum: luck of 30 days", 52 / Math.sqrt(30), 9.5, 0.06],
  ["museum: luck of 10 days", 52 / Math.sqrt(10), 16.4, 0.06],
  ["museum: total, hourly", Math.hypot(23, 4.7), 23.5, 0.06],
  ["museum: total, 15 minutes", Math.hypot(9.3, 9.5), 13.3, 0.06],
  ["museum: total, 5 minutes", Math.hypot(4, 16.4), 16.9, 0.06],
  ["museum: simulated total, hourly", plan(60), 23.5, 0.5],
  ["museum: simulated total, 15 minutes", plan(15), 13.3, 0.4],
  ["museum: simulated total, 5 minutes", plan(5), 16.9, 0.5],
  ["spread of the payoff of the average call", std(averageCall), SPREAD.average, 0.08],
  ["average call against the reference, in standard errors", Math.abs(mean(averageCall) - AVERAGE_CALL) / (SPREAD.average / Math.sqrt(200_000)), 0, 3],
  ["call on the last price", CALL, 10.45, 0.001],
  ["paths for ±0.02 with a spread of 8.62", (1.96 * 8.62) / 0.02 / 1000, Math.sqrt(713_598) / 1000, 0.0005],
  ["random numbers for that, in millions", (713_598 * 12) / 1e6, 8.6, 0.05],
  ["barrier call, watched all the time", WATCHED, 8.6655, 0.0001],
  ["barrier call, 12 looks", monthly, 9.57, 0.005],
  ["barrier call, 1 look", seenAt(1), 10.4506, 0.0005],
  ...([[2, 10.24], [4, 9.9648], [8, 9.7079], [16, 9.4838], [32, 9.2887], [64, 9.1292], [128, 9.0053], [256, 8.9119], [512, 8.8428], [1024, 8.7923]] as const).map(([m, said]): Fact => [`barrier call, ${m} looks`, seenAt(m), said, 0.0015]),
  ["range of a million paths", (1.96 * 14.76) / 1000, 0.029, 0.0005],
  ["overpaid at 9.20", 9.2 - WATCHED, 0.53, 0.005],
  ["looks at the best split of 100,000", best(1e5).looks, 76, 0.5],
  ["paths at the best split of 100,000", 1e5 / best(1e5).looks, 1314, 1],
  ["error at the best split of 100,000", best(1e5).error, 0.59, 0.005],
  ["error at the best split of 1.6 million", best(1.6e6).error, 0.3, 0.005],
  ["spread of a path with one step and the formula", std(filled), FILLED_SPREAD, 0.1],
  ["price with one step and the formula", mean(filled), WATCHED, 0.09],
  ["luck alone with 100,000 one-step paths", oneStep(1e5), 0.043, 0.0005],
  ["how much better than the best split", best(1e5).error / oneStep(1e5), 14, 0.5],
  ["gap with 64 looks", tooHigh(6), 0.46, 0.005],
  ["gap with 256 looks", tooHigh(8), 0.25, 0.005],
  ["gap with 1,024 looks", tooHigh(10), 0.13, 0.005],
  ["half the error, beta 1/2", smallest(0.5, 1e6) / smallest(0.5, 16e6), 2, 1e-9],
  ["half the error, beta 1", smallest(1, 1e6) / smallest(1, 8e6), 2, 1e-9],
  ["expected misses among twelve ranges", 12 * 0.05, 0.6, 1e-9],
  ["problem 1: range of the pilot", (1.96 * 18) / 20, 1.76, 0.005],
  ["problem 1: paths", ((1.96 * 18) / 0.1) ** 2, 124_468, 1],
  ["problem 1: random numbers, in millions", (124_468 * 50) / 1e6, 6.2, 0.03],
  ["problem 2: steps", Math.sqrt((16 * 1e6) / 256), 250, 1e-9],
  ["problem 2: error of the steps", 4 / Math.sqrt(250), 0.253, 0.0005],
  ["problem 2: luck", 16 / Math.sqrt(4000), 0.253, 0.0005],
  ["problem 2: total", smallest(0.5, 1e6), 0.358, 0.0005],
  ["chance to end above 130 for the last price", 100 * Math.exp(0.05) * digital({ ...BASE, K: 130 }), 12, 0.6],
];
