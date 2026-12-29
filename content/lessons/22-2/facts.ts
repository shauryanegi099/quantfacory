import type { Fact } from "@/lib/lesson-types";
import { mean } from "@/lib/quant/stats";
import { earned, future, market, otherYears, powerYear, PULL, storePrice, VOL } from "./maths";

const year = powerYear(12, 6);
const plant = earned(year, 90)[8759];
const others = otherYears(30, 12, 90, 9)
  .map((o) => o[8759])
  .sort((a, b) => a - b);
const long = market(storePrice(0.12, 0.01), 0.12, 0.01, 200_000, 1);
const over = (x: Float64Array, level: number) => (100 * x.filter((v) => v > level).length) / x.length;
const units = (future(2) / future(1 / 12)) * Math.exp(-PULL * (2 - 1 / 12));
const near = future(1 / 12, 48) - future(1 / 12);
const far = future(2, 48) - future(2);

export const facts: Fact[] = [
  ["guess: shock-along-the-curve", 100 * (future(2, 42) / future(2) - 1), -3.2, 0.05],
  ["guess: a-few-hours-a-year", plant, 4400, 5],
  ["power: average price", mean(year), 51, 0.5],
  ["power: average price without spikes", mean(powerYear(0, 6)), 50, 0.5],
  ["power: share of hours at rest", (100 * year.filter((p) => p <= 90).length) / 8760, 99.5, 0.05],
  ["power: the year with seed 9 against this one", earned(powerYear(12, 9), 90)[8759] / plant, 3.1, 0.1],
  ["power: best of thirty over the worst", others[29] / others[0], 6, 0.6],
  ["store: months above 150 with a store, %", over(long.price, 150), 0.8, 0.05],
  ["store: months above 150 without one, %", over(long.without, 150), 6.3, 0.1],
  ["store: months below 80 with a store, %", 100 - over(long.price, 80), 0, 0.01],
  ["store: months below 80 without one, %", 100 - over(long.without, 80), 16, 0.5],
  ["store: expected price without one", mean(long.without), 105, 0.5],
  ["store: months with an empty tank, %", (100 * long.tank.filter((v) => v < 1e-3).length) / long.tank.length, 4.6, 0.1],
  ["half-life of a gap, months", (12 * Math.LN2) / PULL, 7, 0.1],
  ["share of a shock left after two years", 100 * Math.exp(-2 * PULL), 9, 0.1],
  ["curve: one month", future(1 / 12), 62.14, 0.005],
  ["curve: two years", future(2), 81.27, 0.005],
  ["volatility: one month", 100 * VOL * Math.exp(-PULL / 12), 40.7, 0.05],
  ["volatility: two years", 100 * VOL * Math.exp(-2 * PULL), 4.1, 0.05],
  ["hedge: near futures for each unit", units, 0.131, 0.0005],
  ["hedge: change of the near future, spot 60 to 48", near, -11.36, 0.005],
  ["hedge: change of the far price", far, -1.63, 0.005],
  ["hedge: loss on 100,000 near futures, millions", near / 10, -1.136, 0.0005],
  ["hedge: gain on the promise, millions", -far / 10, 0.163, 0.0005],
  ["hedge: loss on 13,100 near futures, millions", 0.0131 * near, -0.149, 0.0005],
  ["barley: most the farmer can pay to wait", 200 * (1.005 ** 6 - 1) + 12, 18.08, 0.01],
  ["problem 1: convenience yield, %", 100 * (0.04 + 0.03 - Math.log(74 / 80) / 0.5), 22.6, 0.05],
  ["problem 2: pull", (12 * Math.log(40 / 20)) / 11, 0.756, 0.0005],
  ["problem 2: two-year volatility, %", 20 * Math.exp(-0.756), 9.4, 0.05],
  ["problem 5: average of the lot", 0.5 * 26 + 0.5 * 0, 13, 1e-9],
];
