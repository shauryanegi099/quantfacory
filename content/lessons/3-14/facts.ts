import type { Fact } from "@/lib/lesson-types";
import { byHand, fixedGainError, kalman, pair, rolling, steadyGain } from "./maths";

const run = byHand();
const jump = pair(500, true, 3);
const chase = kalman(jump.share, (t) => jump.market[t], 0.0009, 0.16, 1, 0.04);
const old = rolling(jump.market, jump.share, 100);
const wait = (f: (t: number) => number) => {
  let t = 250;
  while (f(t) < 1.5) t++;
  return t - 250;
};
const big = 1 / (1 / 9 + 1 / 27);

export const facts: Fact[] = [
  ["guess: hive-on-a-scale", 100 * steadyGain(1, 12), 25, 1e-9],
  ["evening 2: gain", run[0].weight, 0.52, 1e-9],
  ["evening 2: belief", run[0].after, 43.12, 1e-9],
  ["evening 2: variance", run[0].left2, 6.24, 1e-9],
  ["evening 3: gain", run[1].weight, 0.376, 0.0005],
  ["evening 3: belief", run[1].after, 42.32, 0.005],
  ["evening 3: variance", run[1].left2, 4.52, 0.005],
  ["evening 4: gain", run[2].weight, 0.315, 0.0005],
  ["evening 4: belief", run[2].after, 43.8, 0.005],
  ["evening 4: variance", run[2].left2, 3.78, 0.005],
  ["plain average of the four readings", (40 + 46 + 41 + 47) / 4, 43.5, 1e-9],
  ["error of the scale, kg", Math.sqrt(12), 3.46, 0.005],
  ["long run: variance before", (1 + Math.sqrt(1 + 48)) / 2, 4, 1e-9],
  ["long run: spread after", Math.sqrt(3), 1.73, 0.005],
  ["always 3%: miss", Math.sqrt(fixedGainError(0.03, 1, 12)), 4.01, 0.005],
  ["always all: miss", Math.sqrt(fixedGainError(1, 1, 12)), 3.46, 0.005],
  ["filter: miss by the same formula", Math.sqrt(fixedGainError(0.25, 1, 12)), Math.sqrt(3), 1e-9],
  ["weight of the reading before the last", 0.25 * 0.75, 0.1875, 1e-9],
  ["left of the start after ten evenings, percent", 100 * 0.75 ** 10, 6, 0.5],
  ["chance link with 500 days", 2 / Math.sqrt(500), 0.09, 0.001],
  ["half of the weight lies in the last days", Math.log(0.5) / Math.log(0.75), 2.41, 0.005],
  ["jump: days for the filter", wait((t) => chase[t].after), 22, 0],
  ["jump: days for the regression", wait((t) => old[t]), 85, 0],
  ["bond: belief after the trade", 100 + 0.25 * (98 - 100), 99.5, 1e-9],
  ["bond: spread of the surprise", 0.5 * Math.sqrt(4 + 12), 2, 1e-9],
  ["problem 1: gain", 9 / 36, 0.25, 1e-9],
  ["problem 1: belief", 50 + 0.25 * 8, 52, 1e-9],
  ["problem 1: variance", big, 6.75, 1e-9],
  ["problem 2: gain", steadyGain(1, 6), 1 / 3, 1e-9],
  ["problem 2: variance before", (1 + Math.sqrt(1 + 24)) / 2, 3, 1e-9],
  ["problem 2: share of the last three", 1 - (2 / 3) ** 3, 0.704, 0.0005],
  ["problem 5: at 1/4", fixedGainError(0.25, 1, 12), 3, 1e-9],
];
