import type { Fact } from "@/lib/lesson-types";
import { createRng } from "@/lib/quant/rng";
import { exact, followSum, gapGain, gapRatio, gapYear, makeWorld, netBeta, turnChance, yearlyBill, type World } from "./maths";

/** Points of somebody who holds the whole move so far. */
const follower = (moves: number[]) => {
  let sum = 0;
  let gain = 0;
  for (const m of moves) {
    gain += sum * m;
    sum += m;
  }
  return gain;
};
const shortcut = (moves: number[]) => (moves.reduce((a, m) => a + m, 0) ** 2 - moves.reduce((a, m) => a + m * m, 0)) / 2;

/** The two rules in a long run of one world. */
const run = (world: World) => {
  const months = 60_000;
  const r = makeWorld(world, 20, months, createRng(5));
  let own = 0;
  let average = 0;
  for (let t = 1; t <= months; t++) {
    let a = 0;
    let b = 0;
    for (let i = 0; i < 20; i++) {
      own += (r[t - 1][i] * r[t][i]) / 20 / months;
      a += r[t - 1][i] / 20;
      b += r[t][i] / 20;
    }
    average += (a * b) / months;
  }
  return own - average;
};

const phi = 2 ** (-1 / 10);
const beta = netBeta(-30, 0.4, 25);

export const facts: Fact[] = [
  ["guess: follow-or-fade", followSum(0.55, 250), 25, 0.2],
  ["guess: rank-or-follow", 240 * exact("market", 20).across, 0, 1e-9],
  ["guess: winners-after-a-fall", 25 * beta, -12, 0.2],
  ["song, points", follower([3, 2, -1, 2]), 9, 0],
  ["song, shortcut", shortcut([3, 2, -1, 2]), 9, 0],
  ["scale, points", follower([3, -2, 1, -2]), -9, 0],
  ["scale, shortcut", shortcut([3, -2, 1, -2]), -9, 0],
  ["third game, points", follower([2, 2, -3, 1]), -7, 0],
  ["third game, shortcut", shortcut([2, 2, -3, 1]), -7, 0],
  ["cost of a day for the follower of coins", 2 * 0.5 * 0.05, 0.05, 1e-12],
  ["turns with 20 days, in %", 100 * turnChance(20), 10.1, 0.05],
  ["turns a year with 20 days", 252 * turnChance(20), 25, 0.6],
  ["bill with 20 days, in %", yearlyBill(20, 0.05), 2.5, 0.05],
  ["bill with 10 days, in %", yearlyBill(10, 0.03), 2.17, 0.005],
  ["turns with 10 days, in %", 100 * turnChance(10), 14.4, 0.05],
  ["turns a year with 10 days", 252 * turnChance(10), 36.2, 0.05],
  ["arccos of 0.9", Math.acos(0.9), 0.451, 0.00005],
  ["needed gain of a day, in %", yearlyBill(10, 0.03) / 252, 0.0086, 0.00005],
  ["spread of a four-year result, in %", Math.sqrt(252) / 2, 8, 0.1],
  ["24% in spreads above the average", (24 + 2.5) / (Math.sqrt(252) / 2), 3.3, 0.05],
  ["largest of four beyond 2.1, once in", 1 / (1 - 0.9643 ** 4), 7, 0.5],
  ["world own: over time", 240 * exact("own", 20).own, 12, 1e-9],
  ["world own: across", 240 * exact("own", 20).across, 11.4, 1e-9],
  ["world market: over time", 240 * exact("market", 20).own, 12, 1e-9],
  ["world averages: across", 240 * exact("averages", 20).across, 12, 1e-9],
  ["world leaders: across", 240 * exact("leaders", 20).across, -12, 1e-9],
  ["world own, long run", run("own"), exact("own", 20).across, 0.004],
  ["world market, long run", run("market"), 0, 0.004],
  ["world averages, long run", run("averages"), 0.05, 0.004],
  ["world leaders, long run", run("leaders"), -0.05, 0.004],
  ["ranking of 100 shares, ratio of a month", 0.05 * Math.sqrt(100), 0.5, 1e-12],
  ["net beta after a fall", beta, -0.48, 0.005],
  ["net beta after a rise", netBeta(30, 0.4, 25), 0.48, 0.005],
  ["loss in the jump, in %", 0.48 * 25, 12, 1e-9],
  ["share kept with a half-life of 10 days", phi, 0.933, 0.0005],
  ["gain of a day of fading, in % of the variance", 100 * gapGain(phi), 6.7, 0.05],
  ["ratio of a day of fading", gapRatio(phi), 0.18, 0.001],
  ["ratio of a year of fading, with the root of 252", gapRatio(phi) * Math.sqrt(252), 2.9, 0.05],
  ["ratio of a year of fading, exact", gapYear(phi, 252), 9.3, 0.05],
  ["one month by hand", (4 * 3 + 0 - 2) / 3 - (1 * 4) / 3, 2, 1e-12],
];
