import type { Fact } from "@/lib/lesson-types";
import { binomialPmf } from "@/lib/quant/binomial";
import { geometric, moreThan, overloaded, poisson, rateAt } from "./maths";

const ships = poisson(3, 10);
const patients = binomialPmf(10, 0.15);
const sixes = (n: number, k: number) => 1 - binomialPmf(n, 1 / 6).slice(0, k).reduce((s, v) => s + v, 0);
const long = Array.from({ length: 2000 }, (_, i) => i + 1);

export const facts: Fact[] = [
  ["guess: thin-slices", 100 * Math.exp(-3), 5, 0.05],
  ["guess: no-memory", long.reduce((s, k) => s + k * geometric(0.1, k), 0), 10, 1e-6],
  ["guess: orders-a-minute", overloaded(3, 6, false), 13, 0.5],
  ["no ship", 100 * ships[0], 5, 0.05],
  ["one ship", 100 * ships[1], 14.9, 0.05],
  ["two ships", 100 * ships[2], 22.4, 0.05],
  ["three ships", 100 * ships[3], 22.4, 0.05],
  ["more than 3 ships", 100 * moreThan(3, 3), 35.3, 0.05],
  ["more than 4 ships", 100 * moreThan(3, 4), 18.5, 0.05],
  ["more than 5 ships", 100 * moreThan(3, 5), 8.4, 0.05],
  ["more than 6 ships", 100 * moreThan(3, 6), 3.4, 0.05],
  ["one night in", 1 / moreThan(3, 6), 30, 0.5],
  ["8 slices, no ship", 100 * (1 - 3 / 8) ** 8, 2.3, 0.05],
  ["240 slices, no ship", 100 * (1 - 3 / 240) ** 240, 4.9, 0.05],
  ["1 ship a night, none", 100 * Math.exp(-1), 37, 0.5],
  ["1 ship a night, two or more", 100 * moreThan(1, 1), 26, 0.5],
  ["standard deviation for 6", Math.sqrt(6), 2.4, 0.05],
  ["ten failures in a row", 100 * 0.9 ** 10, 34.9, 0.05],
  ["15 failures in a row", 100 * 0.9 ** 15, 21, 0.5],
  ["19 keys on average", (19 + 1) / 2, 10, 1e-9],
  ["nine keys left", (9 + 1) / 2, 5, 1e-9],
  ["capacity 8, minutes a day", overloaded(3, 8, false), 1.5, 0.05],
  ["capacity 9, minutes a day", overloaded(3, 9, false), 0.4, 0.05],
  ["busy day, capacity 9", overloaded(3, 9, true), 25, 0.5],
  ["busy day has the same average", Array.from({ length: 390 }, (_, m) => rateAt(m, 3, true)).reduce((s, v) => s + v, 0) / 390, 3, 1e-9],
  ["a jump within 7 days, at one a year", 100 * (1 - Math.exp(-7 / 365)), 1.9, 0.05],
  ["highest rate that fits five quiet years", 3 / 5, 0.6, 1e-9],
  ["chance of five quiet years at that rate", 100 * Math.exp(-5 * 0.6), 5, 0.05],
  ["nobody misses the appointment", 100 * patients[0], 19.7, 0.05],
  ["one misses", 100 * patients[1], 34.7, 0.05],
  ["at least two miss", 100 * (1 - patients[0] - patients[1]), 45.6, 0.05],
  ["spread of those who miss", Math.sqrt(10 * 0.15 * 0.85), 1.13, 0.005],
  ["four stickers", 4 * (1 + 1 / 2 + 1 / 3 + 1 / 4), 8.33, 0.005],
  ["ten stickers", 10 * Array.from({ length: 10 }, (_, i) => 1 / (i + 1)).reduce((s, v) => s + v, 0), 29.3, 0.05],
  ["one six in 6", 100 * sixes(6, 1), 66.5, 0.05],
  ["two sixes in 12", 100 * sixes(12, 2), 61.9, 0.05],
  ["three sixes in 18", 100 * sixes(18, 3), 59.7, 0.05],
  ["buys without a sell", 100 * Math.exp(-3 * 0.4), 30.1, 0.05],
];
