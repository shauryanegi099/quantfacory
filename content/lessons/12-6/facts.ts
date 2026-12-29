import type { Fact } from "@/lib/lesson-types";
import { greeks } from "@/lib/quant/options";
import { mean, std } from "@/lib/quant/stats";
import { call, gap, owners, panels, STEPS, SUNNY, volAt, type Timing } from "./maths";

const sky = panels(0.4, 3);
const crowd = owners(0.25, "even", 0.2, 60, 19).sort((a, b) => a.result[STEPS] - b.result[STEPS]);
const [last, best] = [crowd[0], crowd[59]];
const ends = (real: number, timing: Timing, hedge: number, count = 4000) => owners(real, timing, hedge, count, 5, 1).map((o) => o.result[1]);
const [paidDelta, trueDelta, highDelta, ownDelta] = [0.2, 0.25, 0.3, 0.35].map((h) => ends(0.25, "even", h));
const wildFirst = ends(0.2, "early", 0.2);
const wildLast = ends(0.2, "late", 0.2);
const losing = (x: number[]) => x.filter((v) => v < 0).length / x.length;

const start = call(100, 1, 0.2);
const vega = greeks({ S: 100, K: 100, T: 1, r: 0.05, sigma: 0.2 }).vega;
const dt = 1 / 252;
const bank = (100 * start.delta - start.value) * (Math.exp(0.05 * dt) - 1);
const day = 1000 * (call(101.5, 1 - dt, 0.204).value - start.value - 1.5 * start.delta + bank);
const bend = 1000 * 0.5 * start.gamma * 1.5 ** 2;
const rent = 1000 * 0.5 * start.gamma * 1e4 * 0.04 * dt;
const jump = (part: number) => call(100 * (1 + part), 1, 0.2).value - start.value - start.delta * 100 * part;
const monthly = 12 * (call(100, 1 / 12, 0.23).value - call(100, 1 / 12, 0.198).value);

export const facts: Fact[] = [
  ["guess: sun-and-shade", sky.a[SUNNY], 60, 1e-6],
  ["guess: same-volatility-other-result", last.result[STEPS], 0.47, 0.005],
  ["panel B", sky.b[SUNNY], -60, 1e-6],
  ["best buyer", best.result[STEPS], 3.85, 0.005],
  ["best buyer, share", best.share[STEPS], 100, 0.5],
  ["last buyer, share", last.share[STEPS], 55, 0.5],
  ["eight times as much", best.result[STEPS] / last.result[STEPS], 8, 0.3],
  ["calm half", 100 * volAt(0.9, 0.2, "early"), 13.2, 0.05],
  ["wild half", 100 * volAt(0.1, 0.2, "early"), 25, 1e-9],
  ["average variance of the two halves", (0.25 ** 2 + 0.132 ** 2) / 2, 0.04, 0.0001],
  ["wild first: average", mean(wildFirst), 0, 0.05],
  ["wild first: losers", losing(wildFirst), 0.4, 0.05],
  ["wild first: spread", std(wildFirst), 0.7, 0.05],
  ["wild last: average", mean(wildLast), 0, 0.05],
  ["price at 25%", call(100, 1, 0.25).value, 12.34, 0.005],
  ["price at 20%", start.value, 10.45, 0.005],
  ["difference", gap(0.25), 1.89, 0.005],
  ["rule of thumb", vega * 0.05, 1.88, 0.005],
  ["average, delta at 20%", mean(paidDelta), 1.89, 0.05],
  ["nobody loses at 20%", losing(paidDelta), 0, 0],
  ["spread at the true volatility", std(trueDelta), 0, 0.001],
  ["average, delta at 30%", mean(highDelta), 1.9, 0.06],
  ["average, delta at 35%", mean(ownDelta), 1.9, 0.1],
  ["losers, delta at 35%", losing(ownDelta), 0.05, 0.012],
  ["price at 35%", call(100, 1, 0.35).value, 16.13, 0.005],
  ["result fixed at 35%", gap(0.35), 5.68, 0.005],
  ["day: bend", bend, 21.11, 0.005],
  ["day: rent", rent, 14.89, 0.005],
  ["day: quote", 1000 * vega * 0.004, 150.1, 0.005],
  ["day: priced again", day, 153.46, 0.005],
  ["day: rest", day - bend + rent - 1000 * vega * 0.004, -2.86, 0.005],
  ["cash gamma at the start", 1e4 * start.gamma, 187.6, 0.05],
  ["a day at 25%", 0.25 * Math.sqrt(dt), 0.0157, 0.00005],
  ["jump of −20%", jump(-0.2), 4.15, 0.005],
  ["jump by the half square", 0.5 * start.gamma * 400, 3.75, 0.005],
  ["twelve months at 23%", monthly, 4.4, 0.06],
  ["problem 1, at 25%", (1e6 * 0.0625) / 12, 5208, 0.5],
  ["problem 1, loss", (1e6 * (0.0625 - 0.04)) / 12, 1875, 0.5],
  ["problem 1, at 15%", (1e6 * (0.04 - 0.0225)) / 12, 1458, 0.5],
  ["problem 2, first half", 200 * (1 - Math.SQRT1_2), 58.6, 0.05],
  ["problem 2, last half", 200 * Math.SQRT1_2, 141.4, 0.05],
  ["problem 2, result", 0.0225 * 200 * (1 - 2 * Math.SQRT1_2), -1.86, 0.005],
  ["problem 2, difference", 2 * 1.864, 3.7, 0.05],
  ["problem 2, price of the option", greeks({ S: 100, K: 100, T: 1, r: 0, sigma: 0.2 }).vega * 0.2, 8, 0.07],
  ["problem 3, second move", (100 * 3) / 102, 2.94, 0.005],
];
