import type { Fact } from "@/lib/lesson-types";
import { above, best, bestAtSea, CASH, estimated, GAMMA, guesses, keep, MU, season, VOL } from "./maths";

const trade = (x: number, move: number) => -x * (1 - x) * move;
const kappa = CASH + above(best(GAMMA));
/** Going down in a straight line from 100% to 0%, in months. */
const down = Array.from({ length: 240 }, (_, m) => above(1 - m / 240)).reduce((a, b) => a + b, 0) / 240;
const aside = 80 * Math.exp(-0.3);
const after = { fund: 0.7 * 0.5 * (100 - aside), wealth: 100 - 0.3 * 0.5 * (100 - aside) };
const dots = guesses(25, 1, 3, 100000);
const mean = dots.reduce((s, x) => s + above(x), 0) / dots.length;

export const facts: Fact[] = [
  ["guess: ten-seasons-to-go", 100 * bestAtSea(2), 67, 0.5],
  ["guess: one-half-means-trading", 100 * trade(0.5, -0.3), 7.5, 1e-9],
  ["guess: share-from-a-short-history", 100 * estimated(25), 0.45, 1e-9],
  ["one third at sea", season(1 / 3, 2), 1.086, 0.0005],
  ["two thirds at sea", season(2 / 3, 2), 1 / 0.9, 1e-9],
  ["all at sea", season(1, 2), 1.091, 0.0005],
  ["ten seasons, 100 coins", 100 * season(2 / 3, 2) ** 10, 287, 0.5],
  ["risk aversion 5, share, %", 100 * bestAtSea(5), 24, 0.5],
  ["risk aversion 5, ten seasons", 100 * season(bestAtSea(5), 5) ** 10, 149, 0.5],
  ["best share", best(GAMMA), 0.5, 1e-12],
  ["sure rate, %", 100 * kappa, 4.25, 1e-9],
  ["quarter or three quarters, cost, %", 100 * (above(0.5) - above(0.25)), 0.3, 0.02],
  ["the same for 75%", above(0.75), above(0.25), 1e-12],
  ["all in the fund, %", 100 * (CASH + above(1)), 3, 1e-9],
  ["from 100% down to 0%, %", 100 * (CASH + down), 3.83, 0.005],
  ["spending, %", (100 * (0.03 - (1 - GAMMA) * kappa)) / GAMMA, 3.75, 1e-9],
  ["borrowed 125% after a fall of 30%", (1.25 * 0.7) / (1.25 * 0.7 - 0.25), 1.4, 1e-9],
  ["spread of the computed share", 1 / (GAMMA * VOL * 5), 0.4, 1e-12],
  ["400 investors: average worth, %", 100 * mean, 0.45, 0.02],
  ["ten years, %", 100 * estimated(10), -0.75, 1e-9],
  ["years until it beats cash", (VOL / MU) ** 2, 16, 1e-9],
  ["best part, 25 years", keep(25), 0.61, 0.005],
  ["worth of the best part, %", 100 * estimated(25, keep(25)), 0.76, 0.005],
  ["problem 1: share, %", 4 / 0.1024, 39, 0.1],
  ["problem 1: worth, %", (0.5 * 0.04 * 4) / 0.1024, 0.78, 0.005],
  ["problem 2: trade", 200 * trade(0.6, 0.2), -9.6, 1e-9],
  ["problem 5: set aside", aside, 59.3, 0.05],
  ["problem 5: in the fund", 0.5 * (100 - aside), 20.4, 0.05],
  ["problem 5: wealth after the fall", after.wealth, 93.9, 0.05],
  ["problem 5: bought", 0.5 * (after.wealth - aside) - after.fund, 3.1, 0.05],
  ["problem 5: new share, %", (50 * (after.wealth - aside)) / after.wealth, 18.4, 0.05],
  ["quiz: share after a fall of 10%", 45 / 95, 0.474, 0.0005],
];
