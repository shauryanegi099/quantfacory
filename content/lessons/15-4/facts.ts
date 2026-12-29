import type { Fact } from "@/lib/lesson-types";
import { greeks, blackScholes } from "@/lib/quant/options";
import { createRng } from "@/lib/quant/rng";
import { mean, std } from "@/lib/quant/stats";
import { BASE, bumpError, D, DELTA, GAMMA, last, pay, price, reach, SAYS, SPREADS } from "./maths";

const rng = createRng(154);
const PAIRS = 60_000;
/** Standard error of a bumped delta for 100,000 paths, from simulated payoffs with their own luck. */
const own = (() => {
  const x = Float64Array.from({ length: PAIRS }, () => (pay("call", last(rng.normal(), 100.1)) - pay("call", last(rng.normal(), 99.9))) / 0.2);
  return std(x) / Math.sqrt(100_000);
})();
const late = Float64Array.from({ length: 2_000_000 }, () => (1800 * rng.uniform() < 10 ? 1800 : 0));
const z = Float64Array.from({ length: 400_000 }, () => rng.normal());
const over = (f: (z: number) => number) => z.map((v) => (last(v) > 100 ? f(v) : 0));
/** Best bump, found by trying. */
const best = (kind: "call" | "bet", common: boolean) => {
  let [at, low] = [0, Infinity];
  for (let h = 0.5; h < 20; h *= 1.005) {
    const e = bumpError(kind, h, 100_000, common).all;
    if (e < low) [at, low] = [h, e];
  }
  return { h: at, error: low };
};
/** Average and spread of f(z) for a standard normal z, on a fine grid. */
const grid = (f: (z: number) => number) => {
  let [a, b] = [0, 0];
  const h = 0.0005;
  for (let x = -9; x <= 9; x += h) {
    const w = (Math.exp((-x * x) / 2) / Math.sqrt(2 * Math.PI)) * h;
    a += f(x) * w;
    b += f(x) ** 2 * w;
  }
  return { mean: a, sd: Math.sqrt(b - a * a) };
};
const lateCall = (s: number) => grid((x) => (last(x, s) > 110 ? D * (last(x, s) - 100) : 0)).mean;
/** A call with strike 50 and one day left. */
const day = 1 / 252;
const deep = (x: number) => Math.exp(-0.05 * day) * Math.max(100 * Math.exp((0.05 - 0.02) * day + 0.2 * Math.sqrt(day) * x) - 50, 0);
const dayScore = (x: number) => x / (100 * 0.2 * Math.sqrt(day));
const slope = (f: (s: number) => number, h = 0.01) => (f(100 + h) - f(100 - h)) / (2 * h);

export const facts: Fact[] = [
  ["guess: ten-seconds-late", mean(late), 10, 0.4],
  ["guess: how-small-a-bump", own, 0.33, 0.01],
  ["missing the car with ten seconds", 1800 / 10, 180, 1e-9],
  ["days that change with one second", 3600 / 1800, 2, 1e-9],
  ["delta of the call", slope((s) => price("call", s)), 0.6368, 0.0001],
  ["delta of the bet", slope((s) => price("bet", s)), 0.1876, 0.0001],
  ["delta of the bet, formula", DELTA.bet, 0.188, 0.0005],
  ["gamma of the call", slope((s) => greeks({ ...BASE, S: s }).delta), 0.01876, 0.00001],
  ["vega of the call", (blackScholes({ ...BASE, sigma: 0.201 }) - blackScholes({ ...BASE, sigma: 0.199 })) / 0.002, 37.52, 0.01],
  ["one price, 100,000 paths", 14.72 / Math.sqrt(1e5), 0.047, 0.0005],
  ["two errors together", 0.047 * Math.SQRT2, 0.066, 0.0005],
  ["difference of the two prices", 0.2 * 0.637, 0.13, 0.003],
  ["common numbers, call, bump 0.1", bumpError("call", 0.1, 1e5, true).all, 0.0018, 0.00005],
  ["bet, bump 1", bumpError("bet", 1, 1e5, true).all, 0.0029, 0.00005],
  ["bet, bump 0.01", bumpError("bet", 0.01, 1e5, true).all, 0.03, 0.0002],
  ["bet: share of paths that change, bump 1", 100 * grid((x) => (last(x, 101) > 100 && last(x, 99) <= 100 ? 1 : 0)).mean, 4, 0.1],
  ["bet: what such a path says, bump 1", (10 * D) / 2, 4.8, 0.05],
  ["bet: share of paths that change, bump 0.01", (100 * 0.02 * DELTA.bet) / (10 * D), 0.04, 0.001],
  ["bet: what such a path says, bump 0.01", (10 * D) / 0.02, 476, 0.5],
  ["best bump, own numbers", best("call", false).h, 6.5, 0.05],
  ["its error", best("call", false).error, 0.0062, 0.0001],
  ["best bump, bet, common numbers", best("bet", true).h, 3.6, 0.06],
  ["its error, bet", best("bet", true).error, 0.0017, 0.00005],
  ["bet with weights, 100,000 paths", SPREADS.betWeight / Math.sqrt(1e5), 0.0009, 0.00002],
  ["spread, path by path", std(over(SAYS.callPath)), 0.58, 0.005],
  ["spread, weights", std(over(SAYS.callWeight)), 1.47, 0.02],
  ["spread of the weights against the path", SPREADS.callWeight / SPREADS.callPath, 2.5, 0.05],
  ["paths for the weights", (SPREADS.callWeight / SPREADS.callPath) ** 2, 6.5, 0.05],
  ["gamma: spread with two weights", std(over(SAYS.gammaTwo)), 0.138, 0.004],
  ["gamma: spread with one weight", std(over(SAYS.gammaOne)), 0.028, 0.0004],
  ["gamma: paths", (SPREADS.gammaTwo / SPREADS.gammaOne) ** 2, 24, 0.4],
  ["gamma, one weight: average", mean(over(SAYS.gammaOne)) / GAMMA, 1, 0.01],
  ["gamma, two weights: average", mean(over(SAYS.gammaTwo)) / GAMMA, 1, 0.04],
  ["shares for 1,000 bets", 1000 * DELTA.bet, 188, 0.5],
  ["shares for 10,000 calls", 10_000 * DELTA.call, 6368, 0.5],
  ["problem 1: slope on path one", 0.95 * 1.2, 1.14, 1e-9],
  ["problem 1: average", (0.95 * 1.2 + 0 + 0.95 * 1.1 + 0) / 4, 0.546, 0.0005],
  ["problem 2: own numbers", (15 * Math.SQRT2) / (2 * 0.5 * 100), 0.212, 0.0005],
  ["problem 2: common", 0.6 / 100, 0.006, 1e-9],
  ["problem 2: paths", ((15 * Math.SQRT2) / (2 * 0.5) / 0.6) ** 2, 1250, 1],
  ["problem 5: spread of the score, one day", 1 / (100 * 0.2 * Math.sqrt(1 / 252)), 0.79, 0.005],
  ["problem 5: spread of the score, one year", 1 / (100 * 0.2), 0.05, 1e-9],
  ["vega: spread path by path", grid((x) => (last(x) > 100 ? D * last(x) * (x - 0.2) : 0)).sd, 75.7, 0.2],
  ["vega: spread with weights", grid((x) => pay("call", last(x)) * ((x * x - 1) / 0.2 - x)).sd, 275, 1],
  ["third derivative, best bump by formula", ((9 * 14.72 ** 2) / (1e5 * ((GAMMA / 100) * (0.35 / 0.2 + 1)) ** 2)) ** (1 / 6), 6.5, 0.05],
  ["bet: spread at bump 1 by the rule of thumb", Math.sqrt((D * 10 * DELTA.bet) / 2), 0.94, 0.01],
  ["late call: delta", slope(lateCall, 0.5), 0.6295, 0.004],
  ["late call: path by path", grid((x) => (last(x) > 110 ? (D * last(x)) / 100 : 0)).mean, 0.45, 0.001],
  ["late call: the jump", (D * 10 * Math.exp(-(reach(100 / 1.1) ** 2) / 2)) / Math.sqrt(2 * Math.PI) / 20, 0.18, 0.001],
  ["late call: shares, path by path", 10_000 * grid((x) => (last(x) > 110 ? (D * last(x)) / 100 : 0)).mean, 4500, 10],
  ["return option: weights without care", grid((x) => (pay("call", last(x)) / 100) * (x / 20)).mean, 0.0064, 0.00005],
  ["problem 5: average", grid((x) => deep(x) * dayScore(x)).mean, 1, 0.001],
  ["problem 5: spread", grid((x) => deep(x) * dayScore(x)).sd, 39.7, 0.1],
  ["problem 5: spread after taking 50 away", grid((x) => (deep(x) - 50) * dayScore(x)).sd, 1.41, 0.01],
  ["problem 5: paths", (39.7 / 1.41) ** 2, 790, 10],
  ["discount factor", D, 0.9512, 0.00005],
];
