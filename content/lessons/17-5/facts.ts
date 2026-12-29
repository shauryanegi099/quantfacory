import type { Fact } from "@/lib/lesson-types";
import { cvaOf, DATES, exposureThen, exposureToday, exposureWithCollateral, failsIn, fairRate, HAZARD, known, owedAfter, STEP, swapValue } from "./maths";

const today = exposureToday();
const cva = cvaOf(today);
const alive = (k: number) => Math.exp(-HAZARD * k * STEP);
const p = known();
let annuity = 0;
let plain = 0;
let weighted = 0;
for (let k = 1; k <= DATES; k++) {
  annuity += STEP * p[k] * alive(k);
  plain += STEP * p[k];
  weighted += STEP * alive(k) * today[k];
}
const late = exposureWithCollateral(10 / 250);
/** the older swap: receive a fixed 3.5% */
const older = 100 * (0.035 - fairRate()) * plain;
const both = (() => {
  // the two swaps together pay you a sure amount on each date that is left
  let sum = 0;
  for (let k = 1; k <= DATES; k++) {
    let left = 0;
    for (let i = k + 1; i <= DATES; i++) left += 100 * (0.035 - fairRate()) * STEP * p[i];
    sum += 0.6 * failsIn(k) * left;
  }
  return sum;
})();
const top = (x: Float64Array) => x.indexOf(Math.max(...x)) * STEP;
const quick = 0.018 * ((1 - Math.exp(-0.25)) / 0.05) * 3;

export const facts: Fact[] = [
  ["guess: running-tab", owedAfter(30), 43.3, 0.05],
  ["owed after a week", owedAfter(7), 22, 0.15],
  ["owed after a day", owedAfter(1), 10, 1e-9],
  ["hotel tab alone", (60 + 20) / 4, 20, 1e-9],
  ["two tabs apart", (60 + 40 + 40) / 4, 35, 1e-9],
  ["one tab", (20 + 40 + 20) / 4, 20, 1e-9],
  ["fair fixed rate", 100 * fairRate(), 2.943, 0.0005],
  ["swap worth nothing today", swapValue(0.03, 0, fairRate()), 0, 1e-9],
  ["highest exposure, today's money", Math.max(...today), 2.4, 0.05],
  ["its year", top(today), 3, 0.01],
  ["highest exposure, money of that date", Math.max(...exposureThen()), 2.79, 0.02],
  ["expected positive exposure", exposureThen().reduce((a, b) => a + b, 0) / DATES, 1.96, 0.01],
  ["chance to fail within ten years", 100 * (1 - alive(DATES)), 18, 0.2],
  ["CVA", cva, 0.183, 0.0005],
  ["CVA by the notional", 0.181 * 0.6 * 100, 11, 0.2],
  ["risky annuity", annuity, 7.79, 0.005],
  ["fee in bp", (1e4 * cva) / 100 / annuity, 2.4, 0.06],
  ["average exposure, weighted", weighted / annuity, 1.95, 0.005],
  ["quick estimate", (0.012 * annuity * weighted) / annuity, 0.18, 0.003],
  ["collateral: highest exposure", Math.max(...late), 0.44, 0.01],
  ["collateral: CVA", cvaOf(late), 0.026, 0.0005],
  ["CVA at half the volatility", cvaOf(exposureToday(0.005)), 0.093, 0.0006],
  ["CVA at twice the volatility", cvaOf(exposureToday(0.02)), 0.355, 0.0006],
  ["older swap", older, 4.79, 0.005],
  ["both swaps, netted", both, 0.24, 0.005],
  ["saved by netting", 0.537 - both, 0.29, 0.005],
  ["saved, bp a year", (1e4 * (0.537 - both)) / 100 / annuity, 3.8, 0.05],
  ["problem 1, apart", 0.6 * 11, 6.6, 1e-9],
  ["problem 1, netted", 0.6 * 6, 3.6, 1e-9],
  ["problem 2, annuity", (1 - Math.exp(-0.25)) / 0.05, 4.42, 0.005],
  ["problem 2, on 100", quick, 0.239, 0.0005],
  ["problem 5, average over highest", 4 / 15 / ((2 / 3) * Math.sqrt(1 / 3)), 0.69, 0.005],
];
