import type { Fact } from "@/lib/lesson-types";
import { normCdf, normPdf } from "@/lib/quant/normal";
import { createRng } from "@/lib/quant/rng";
import { belowHigh, bestOf, ceiling, deeperThan, errorFactor, expectedBest, plainError, quickBest } from "./maths";

const crash = 0.04;
const v = 1 + 7.6 ** 2 * crash * (1 - crash);

/** Simulated records of a log value with drift, ratio 1 and 10% volatility, closing once a day. */
function falls(years: number, records: number, seed: number) {
  const rng = createRng(seed);
  const days = 252 * years;
  let deep = 0;
  let largest = 0;
  let longest = 0;
  for (let k = 0; k < records; k++) {
    let gap = 0;
    let worst = 0;
    let since = 0;
    let wait = 0;
    for (let d = 1; d <= days; d++) {
      gap = Math.max(0, gap - 0.1 / 252 - (0.1 / Math.sqrt(252)) * rng.normal());
      since = gap > 0 ? since + 1 : 0;
      worst = Math.max(worst, gap);
      wait = Math.max(wait, since);
    }
    const fall = 1 - Math.exp(-worst);
    deep += Number(fall >= 0.1) / records;
    largest += fall / records;
    longest += wait / 252 / records;
  }
  return { deep, largest, longest };
}
const ten = falls(10, 2000, 1);
const forty = falls(40, 400, 2);

/** The best of 50 useless versions after three years, when all pairs have the correlation 0.5: average, spread, chance to reach 1.5. */
function bestOfFifty() {
  const h = 0.02;
  let mean = 0;
  let square = 0;
  for (let x = -6; x <= 8; x += h) {
    const p = 50 * normPdf(x) * normCdf(x) ** 49 * h;
    mean += x * p;
    square += x * x * p;
  }
  let reach = 0;
  for (let c = -8; c <= 8; c += h) {
    const own = (1.5 * Math.sqrt(3) - Math.sqrt(0.5) * c) / Math.sqrt(0.5);
    reach += normPdf(c) * (1 - normCdf(own) ** 50) * h;
  }
  return { mean: mean * Math.sqrt(0.5 / 3), spread: Math.sqrt((0.5 + 0.5 * (square - mean ** 2)) / 3), reach };
}
const fifty = bestOfFifty();

/** Monthly returns that keep the share phi of the last one: yearly ratio over monthly ratio. */
function yearFromMonths(phi: number) {
  let sum = 0;
  for (let k = 1; k < 12; k++) sum += (12 - k) * phi ** k;
  return 12 / Math.sqrt(12 + 2 * sum);
}
const day = 1.75 / Math.sqrt(252);
const hurdle = 0.5 * quickBest(100);
const above = ((1.75 - hurdle) / 0.5) * Math.sqrt(1007 / 1008) / errorFactor(day, 0, 3);

export const facts: Fact[] = [
  ["guess: snail-race", 100 * 1, 100, 0],
  ["guess: under-water", 100 * belowHigh(1), 91, 0.5],
  ["guess: picked-then-lived", bestOf(100, 0.25, 0.5, 0).next, 0.28, 0.002],
  ["the pick shows", bestOf(100, 0.25, 0.5, 0).shown, 1.4, 0.005],
  ["best of 100 snails, cm", 100 + 100 * expectedBest(100), 351, 0.5],
  ["best of 10 snails, cm", 100 + 100 * expectedBest(10), 254, 0.5],
  ["best of 300 snails, cm", 100 + 100 * expectedBest(300), 388, 0.5],
  ["best of 100 strategies with ratio 0.5", 0.5 + 0.5 * expectedBest(100), 1.75, 0.005],
  ["expected best of 2", expectedBest(2), 1 / Math.sqrt(Math.PI), 1e-6],
  ["expected best of 10", expectedBest(10), 1.54, 0.005],
  ["expected best of 50", expectedBest(50), 2.25, 0.005],
  ["expected best of 100", expectedBest(100), 2.51, 0.005],
  ["expected best of 1,000", expectedBest(1000), 3.24, 0.005],
  ["quick approximation for 100", quickBest(100), 2.53, 0.005],
  ["ceiling for 10", ceiling(10), 2.15, 0.005],
  ["ceiling for 100", ceiling(100), 3.03, 0.005],
  ["ceiling for 1,000", ceiling(1000), 3.72, 0.005],
  ["four years, 10 tries", expectedBest(10) / 2, 0.77, 0.005],
  ["four years, 100 tries", expectedBest(100) / 2, 1.25, 0.005],
  ["four years, 1,000 tries", expectedBest(1000) / 2, 1.62, 0.005],
  ["from 10 to 100 tries", (expectedBest(100) - expectedBest(10)) / 2, 0.48, 0.005],
  ["from 100 to 1,000 tries", (expectedBest(1000) - expectedBest(100)) / 2, 0.37, 0.005],
  ["from 100 to 200 tries", (expectedBest(200) - expectedBest(100)) / 2, 0.12, 0.005],
  ["growth from 100 to 1,000 tries", expectedBest(1000) / expectedBest(100), 1.3, 0.01],
  ["linked with 0.9", bestOf(100, 0, 0.5, 0.9).shown, 0.4, 0.005],
  ["error, daily normal, in %", 100 * (errorFactor(1 / Math.sqrt(252), 0, 3) - 1), 0.1, 0.01],
  ["error, monthly normal, in %", 100 * (errorFactor(0.5, 0, 3) - 1), 6, 0.1],
  ["error, monthly with crashes, in %", 100 * (errorFactor(0.5, -2, 12) - 1), 64, 0.1],
  ["ratio 0.5 a month", 0.5 * Math.sqrt(12), 1.73, 0.005],
  ["steady seller, error", plainError(5) * errorFactor(0.5, -2, 12), 0.73, 0.005],
  ["steady seller, range", 1.96 * plainError(5) * errorFactor(0.5, -2, 12), 1.44, 0.005],
  ["a fall of 10% on the log scale", -Math.log(0.9), 0.105, 0.0005],
  ["more than 10% below, ratio 1, in %", 100 * deeperThan(-Math.log(0.9), 1, 0.1), 12, 0.5],
  ["more than 10% below, ratio 0.5, in %", 100 * deeperThan(-Math.log(0.9), 0.5, 0.1), 35, 0.5],
  ["ten years: records with a fall of 10%, in %", 100 * ten.deep, 97, 1],
  ["ten years: average largest fall, in %", 100 * ten.largest, 16, 0.5],
  ["ten years: longest time below the high, in years", ten.longest, 2, 0.1],
  ["forty years: average largest fall, in %", 100 * forty.largest, 21, 0.7],
  ["linked months: yearly over monthly ratio", yearFromMonths(0.4), 2.4, 0.05],
  ["quick approximation for 10", quickBest(10), 1.57, 0.005],
  ["deflated ratio: expected best", hurdle, 1.27, 0.005],
  ["deflated ratio: errors above it", above, 0.97, 0.005],
  ["deflated ratio, in %", 100 * normCdf(above), 83, 0.5],
  ["more than 12% below, ratio 1, in %", 100 * deeperThan(-Math.log(0.88), 1, 0.1), 8, 0.3],
  ["daily luck against daily gain", Math.sqrt(252), 16, 0.2],
  ["one new high in so many days", 1 / (1 - belowHigh(1)), 11, 0.7],
  ["one passes 3.5 errors, in %", 100 * (1 - normCdf(3.5)), 0.02, 0.004],
  ["the best of 100 passes, in %", 100 * (1 - normCdf(3.5) ** 100), 2.3, 0.03],
  ["share of skill", 0.25 ** 2 / (0.25 ** 2 + 0.5 ** 2), 0.2, 1e-9],
  ["1.75 becomes", 0.2 * 1.75, 0.35, 1e-9],
  ["no crash in 36 months, in %", 100 * 0.96 ** 36, 23, 0.05],
  ["ratio of such a record", ((1 + (2 * 7.6 * crash) / Math.sqrt(v)) / (2 / Math.sqrt(v))) * Math.sqrt(12), 4.2, 0.05],
  ["problem 1: back to the high, in %", 100 * (121 / 115 - 1), 5.2, 0.05],
  ["problem 1: last drawdown, in %", (100 * 6) / 121, 5, 0.05],
  ["problem 2: ratio", 0.4 * Math.sqrt(12), 1.39, 0.005],
  ["problem 2: shape", errorFactor(0.4, -1.5, 9) ** 2, 1.92, 1e-9],
  ["problem 2: error", plainError(5) * errorFactor(0.4, -1.5, 9), 0.62, 0.005],
  ["problem 2: plain range", 1.96 * plainError(5), 0.88, 0.005],
  ["problem 2: range", 1.96 * plainError(5) * errorFactor(0.4, -1.5, 9), 1.21, 0.005],
  ["problem 4: independent", expectedBest(50) * plainError(3), 1.3, 0.005],
  ["problem 4: linked", expectedBest(50) * plainError(3) * Math.sqrt(0.5), 0.92, 0.005],
  ["problem 4: spread of the best", fifty.spread, 0.45, 0.005],
  ["problem 4: linked, by integration", fifty.mean, 0.92, 0.005],
  ["problem 4: reaches 1.5, in %", 100 * fifty.reach, 10, 0.3],
  ["problem 5: one more try", 0.5 * expectedBest(2), 0.28, 0.005],
  ["problem 5: linked with 0.98", 0.5 * Math.sqrt(0.02 / Math.PI), 0.04, 0.001],
];
