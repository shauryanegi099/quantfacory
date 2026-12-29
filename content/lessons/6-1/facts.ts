import type { Fact } from "@/lib/lesson-types";
import { CoinWalks } from "@/lib/engine/sims";
import { mixSeed } from "@/lib/quant/rng";
import { mean, variance } from "@/lib/quant/stats";
import { averageVariance, glass, STEPS } from "./maths";

/** Mean squared displacement of the grain at four times, over many glasses. */
const GLASSES = 600;
const squared = [0.25, 0.5, 0.75, 1].map(() => 0);
let hits = 0;
for (let g = 0; g < GLASSES; g++) {
  const { x, y, hits: h } = glass(mixSeed(77, g), 2);
  hits += h[STEPS] / GLASSES;
  [0.25, 0.5, 0.75, 1].forEach((f, i) => {
    const s = Math.round(f * STEPS);
    squared[i] += ((x[s] - 0.5) ** 2 + (y[s] - 0.5) ** 2) / GLASSES;
  });
}

const coins = new CoinWalks(20_000, 1024, 3);
const ends = Float64Array.from({ length: 20_000 }, (_, w) => coins.position(w, 1024) / 32);
/** The same flips, read after 256 and after 1,024. */
const early = Float64Array.from({ length: 20_000 }, (_, w) => coins.position(w, 256) / 16);
const product = mean(ends.map((v, i) => v * early[i]));

/** Trades that crowd at both ends of the day: 40 + 160 (2u - 1)^2 per slot, 75 slots. */
let [busy, weighted] = [0, 0];
for (let i = 0; i < 75; i++) {
  const u = (i + 0.5) / 75;
  const rate = 40 + 160 * (2 * u - 1) ** 2;
  busy += rate;
  weighted += rate * (1 - u) ** 2;
}
const claim = (sd: number) => sd / Math.sqrt(2 * Math.PI);

export const facts: Fact[] = [
  ["guess: one-divisor-works", Math.sqrt(10_000), 100, 1e-9],
  // The grain starts at rest and moves in straight lines between hits, so the growth is even only after the first hits.
  ["pollen: squared distance grows like time, three quarters against one half, from one quarter on", (squared[3] - squared[0]) / (squared[2] - squared[0]), 1.5, 0.2],
  ["pollen: twice the time, about twice the squared distance", squared[3] / squared[1], 2, 0.35],
  ["pollen: about 400 hits", hits, 400, 60],
  ["coin flips: variance at time 1", variance(ends), 1, 0.03],
  ["blood bank A, a day", Math.sqrt(900 * 1), 30, 1e-9],
  ["blood bank B, a day", Math.sqrt(9 * 100), 30, 1e-9],
  ["blood bank C, a day", Math.sqrt(90 * 100), 95, 0.2],
  ["A and B after 16 days", 30 * 4, 120, 1e-9],
  ["C after 16 days", Math.sqrt(9000 * 16), 379, 0.5],
  ["reserve for A and B", 1.96 * 120, 235, 0.3],
  ["reserve for C", 1.96 * Math.sqrt(9000 * 16), 744, 0.3],
  ["variance of the average, 10 steps", averageVariance(10), 0.385, 1e-9],
  ["variance of the average, 100 steps", averageVariance(100), 0.338, 0.0004],
  ["variance of the average, 400 steps", averageVariance(400), 0.3346, 0.00005],
  ["variance of the average, 4 steps, against the limit", Math.sqrt(3 * averageVariance(4)) - 1, 0.186, 0.001],
  ["highest point on average", Math.sqrt(2 / Math.PI), 0.798, 0.0002],
  ["spread of the day", 0.02 * Math.sqrt(10_000), 2, 1e-9],
  ["spread of the average", 2 / Math.sqrt(3), 1.155, 0.0003],
  ["claim on the close", claim(2), 0.798, 0.0002],
  ["claim on the average", claim(2 / Math.sqrt(3)), 0.461, 0.0004],
  ["100,000 claims on the close", 100_000 * claim(2), 79_800, 50],
  ["100,000 claims on the average", 100_000 * claim(2 / Math.sqrt(3)), 46_100, 50],
  ["asked too much, in percent of the right price", 100 * (Math.sqrt(3) - 1), 73, 0.3],
  ["smaller tick, before", 0.02 ** 2 * 10_000, 4, 1e-9],
  ["smaller tick, after", 0.01 ** 2 * 40_000, 4, 1e-9],
  ["busy ends: trades a day", busy, 7000, 1],
  ["busy ends: variance of the average", weighted / busy, 0.371, 0.0005],
  ["busy ends: claim on the average costs more", 100 * (Math.sqrt((3 * weighted) / busy) - 1), 5.6, 0.1],
  ["easy: spread", 0.04 * Math.sqrt(2500), 2, 1e-9],
  ["easy: step size", 2 / Math.sqrt(100), 0.2, 1e-9],
  ["drift: chance of up", 0.5 + 0.5 / (2 * Math.sqrt(10_000)), 0.5025, 1e-12],
  ["fixed edge at 100 steps", 0.02 * Math.sqrt(100), 0.2, 1e-9],
  ["fixed edge at 10,000 steps", 0.02 * Math.sqrt(10_000), 2, 1e-9],
  ["fixed edge at a million steps", 0.02 * Math.sqrt(1e6), 20, 1e-9],
  ["average and close: correlation", 0.5 / Math.sqrt(1 / 3), 0.866, 0.0001],
  ["left after the hedge", Math.sqrt(1 / 3 - 1 / 4), 0.289, 0.0004],
  ["without the hedge", Math.sqrt(1 / 3), 0.577, 0.0004],
  ["same flips, n and 4n: average product", product, 0.5, 0.03],
];
