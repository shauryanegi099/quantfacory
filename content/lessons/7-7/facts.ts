import type { Fact } from "@/lib/lesson-types";
import { normCdf } from "@/lib/quant/normal";
import { createRng } from "@/lib/quant/rng";
import { heldAtCap, keeps, minuteOfRound, reachesCap, transform } from "./maths";

/** Chance that the path which stands still below 0 ends above 0. With r = |B| + L (L is the local time at 0),
 *  |B| is a uniform part of r, r has the density of a distance in three dimensions, and X = sqrt2 (|B| - L/2) while B > 0. */
const aboveStart = (() => {
  let total = 0;
  const [dy, parts] = [0.01, 400];
  for (let y = dy / 2; y < 9; y += dy)
    for (let i = 0; i < parts; i++) {
      const r = y + (2 * y * (i + 0.5)) / parts; // L runs from 0 to 2 |B|
      total += 0.5 * Math.sqrt(2 / Math.PI) * r * Math.exp((-r * r) / 2) * ((2 * y) / parts) * dy;
    }
  return total;
})();

/** The same by simulation, together with the average and the average square. */
const paused = (() => {
  const rng = createRng(1);
  const n = 6000;
  const moves = new Float64Array(500);
  let [up, sum, square] = [0, 0, 0];
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < 500; i++) moves[i] = rng.normal() / Math.sqrt(500);
    const end = transform("half", moves, new Float64Array(501))[500];
    if (end > 0) up += 1 / n;
    sum += end / n;
    square += end ** 2 / n;
  }
  return { up, sum, square };
})();

/** Average of 1/|W| by integrating min(1, 1/r) over the distance r of a normal cloud. */
const byShells = (sd: number) => {
  let total = 0;
  const h = 0.0005;
  for (let c = h / 2; c < 12; c += h) total += Math.min(1, 1 / (sd * c)) * Math.sqrt(2 / Math.PI) * c * c * Math.exp((-c * c) / 2) * h;
  return total;
};
/** Average of 1/|W|^2. |W|^2 is a mixture of chi-squares with 3 + 2j degrees of freedom and Poisson weights of mean 1/2. */
const square = (() => {
  let [total, weight] = [0, Math.exp(-0.5)];
  for (let j = 0; j < 40; j++) {
    total += weight / (1 + 2 * j);
    weight *= 0.5 / (j + 1);
  }
  return total;
})();

const basket = Math.sqrt(0.1 ** 2 + 0.15 ** 2 + 2 * 0.5 * 0.1 * 0.15);

export const facts: Fact[] = [
  ["guess: change-the-moves", 100 * aboveStart, 100 / 3, 0.01],
  ["guess: double-until-the-hour", 0, 0, 0],
  ["guess: average-that-leaks", byShells(1), keeps(1), 1e-5],
  ["paused path: above the start, simulated", paused.up, 1 / 3, 0.02],
  ["paused path: average", paused.sum, 0, 0.04],
  ["paused path: average square", paused.square, 1, 0.06],
  ["paused path: fair price of the ticket", 100 / 3, 33.3, 0.05],
  ["average of X at time 1", keeps(1), 0.683, 0.0005],
  ["missing at time 1", 1 - keeps(1), 0.317, 0.0005],
  ["cap 5: reached by", 100 * reachesCap(5, 1), 8.5, 0.05],
  ["cap 5: held", heldAtCap(5, 1), 0.42, 0.005],
  ["cap 20: reached by", 1000 * reachesCap(20, 1), 17, 0.2],
  ["cap 20: held", heldAtCap(20, 1), 0.34, 0.003],
  ["cap and rest add up", heldAtCap(1e9, 1) + keeps(1), 1, 1e-8],
  ["average square of X at time 1", square, 0.72, 0.005],
  ["share, 60%, one year", 100 * keeps(0.6), 90.4, 0.05],
  ["share, 60%, five years", 100 * keeps(0.6 * Math.sqrt(5)), 54.4, 0.05],
  ["share, 60%, five years, by shells", 100 * byShells(0.6 * Math.sqrt(5)), 54.4, 0.05],
  ["share, 20%, one year: missing, per 100", 100 * (1 - keeps(0.2)), 0.00006, 0.000005],
  ["quiz show: round 2", minuteOfRound(2), 45, 0],
  ["quiz show: round 3", minuteOfRound(3), 52.5, 0],
  ["quiz show: round 10", 60 * minuteOfRound(10), 59 * 60 + 56.5, 0.05],
  ["quiz show: holding after 10 rounds", 100 * 2 ** 10, 102_400, 0],
  ["quiz show: holding after 5 and 8 rounds", 100 * 2 ** 5 + 100 * 2 ** 8, 3_200 + 25_600, 0],
  ["quiz show: average after 10 rounds", (100 * 2 ** 10) / 1024, 100, 0],
  ["basket volatility", 100 * basket, 21.8, 0.05],
  ["problem 2: triple or nothing, 4 rounds", 81 * 100 * (1 / 81), 100, 1e-9],
  ["parity: call minus put by averages", 100 * keeps(0.6 * Math.sqrt(5)) - 100, -45.6, 0.05],
  ["two-sided normal chance beyond 1", 2 * (1 - normCdf(1)), 0.317, 0.0005],
];
