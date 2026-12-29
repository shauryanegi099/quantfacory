import type { Fact } from "@/lib/lesson-types";
import { createRng } from "@/lib/quant/rng";
import { below, JUMPS, jumpSd, meanSquare, pairChance, pairGiven, poisson, wait } from "./maths";

const day = 1 / 24;
const week = 7 / 365;

/** Weeks with two calls within an hour, by laying waits end to end. */
function simulatedPairs(rate: number, runs: number) {
  const rng = createRng(77);
  let hit = 0;
  for (let i = 0; i < runs; i++) {
    let t = wait(rng, rate);
    for (;;) {
      const gap = wait(rng, rate);
      t += gap;
      if (t > 7) break;
      if (gap < day) {
        hit++;
        break;
      }
    }
  }
  return hit / runs;
}

const fourth = JUMPS.mean ** 4 + 6 * JUMPS.mean ** 2 * JUMPS.sd ** 2 + 3 * JUMPS.sd ** 4;
const kurtosis = (years: number) => fourth / (JUMPS.rate * years * meanSquare ** 2);

export const facts: Fact[] = [
  ["guess: weeks-of-calls", 100 * pairChance(14, day / 7), 65, 0.5],
  ["guess: two-kinds-of-calls", 2 * 0.25, 0.5, 1e-9],
  ["guess: jumps-over-a-horizon", 100 * (1 - Math.exp(-2 * week)), 3.8, 0.05],
  ["the same weeks, simulated", 100 * simulatedPairs(2, 200_000), 65, 0.9],
  ["no call in a shift", 100 * Math.exp(-2 / 3), 51.3, 0.05],
  ["no call in a day", 100 * Math.exp(-2), 13.5, 0.05],
  ["next call within an hour", 100 * (1 - Math.exp(-1 / 12)), 8.0, 0.01],
  ["clashes in a year", 730 * (1 - Math.exp(-1 / 12)), 58, 0.5],
  ["clashes with the neighbours", 1095 * (1 - Math.exp(-3 / 24)), 129, 0.5],
  ["14 calls, two within an hour", 100 * pairGiven(14, 1 / 168), 67.6, 0.05],
  ["14 calls, two within 40 minutes", 100 * pairGiven(14, 2 / 3 / 168), 52, 0.5],
  ["two within 40 minutes, random number", 100 * pairChance(14, 2 / 3 / 168), 51, 0.5],
  ["5 jumps, two within a month", 100 * pairGiven(5, 21 / 504), 60, 0.3],
  ["year without a jump", 100 * poisson(0, 2), 14, 0.5],
  ["jump variance in a year", 2 * meanSquare, 0.005, 1e-12],
  ["jump volatility", 100 * jumpSd(1), 7.1, 0.05],
  ["wrong jump volatility", 100 * Math.sqrt(2) * JUMPS.sd, 4.2, 0.05],
  ["volatility with jumps", 100 * Math.sqrt(0.0225 + 2 * meanSquare), 16.6, 0.05],
  ["share of the variance", (100 * 2 * meanSquare) / (0.0225 + 2 * meanSquare), 18, 0.2],
  ["typical move in a week", 100 * Math.sqrt((0.0225 + 2 * meanSquare) * week), 2.3, 0.01],
  ["a jump of 4% in weekly jump deviations", 0.04 / jumpSd(week), 4, 0.1],
  ["cushion exceeded", 100 * below(-0.0691, week, 0.15), 0.88, 0.02],
  ["weeks without a jump, for each with one", Math.exp(-2 * week) / (1 - Math.exp(-2 * week)), 26, 0.6],
  ["weeks between breaches", 1 / below(-0.0691, week, 0.15) / 52, 2.2, 0.06],
  ["normal: years between breaches", 1 / 0.00135 / 52, 14, 0.3],
  ["night bell: no ring", 100 * Math.exp(-4), 1.8, 0.05],
  ["night bell: quiet until one", 100 * Math.exp(-1.5), 22.3, 0.05],
  ["repairs: sd", Math.sqrt(10 * (60 ** 2 + 40 ** 2)), 228, 0.05],
  ["repairs: wrong sd", Math.sqrt(10 * 40 ** 2), 126, 0.5],
  ["message in 20 minutes", 100 * (1 - 0.125 ** (1 / 3)), 50, 1e-9],
  ["message in 10 minutes", 100 * (1 - 0.125 ** (1 / 6)), 29, 0.3],
  ["average fourth power of a jump", 1e6 * fourth, 13.63, 0.005],
  ["excess kurtosis, a week", kurtosis(week), 57, 0.2],
  ["excess kurtosis, a year", kurtosis(1), 1.1, 0.02],
  ["excess kurtosis, ten years", kurtosis(10), 0.11, 0.002],
];
