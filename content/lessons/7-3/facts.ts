import type { Fact } from "@/lib/lesson-types";
import { mean } from "@/lib/quant/stats";
import { chasers, CLOCK, exactAll, exactDiagonal, gains, products, reached, STEPS, TICKS } from "./maths";

const square = (x: number[]) => mean(x.map((v) => v * v));
const ends = (rule: string) => gains(rule, 6000, 77).total.map((g) => g[STEPS]);
const above = ends("above");
const follow = ends("follow");
const lunch = [8 + 8, 8 - 8, -8 + 16, -8 - 16];
const million = reached(CLOCK);
const late = chasers(6000, 5).paths.map((g) => g[TICKS]);
const risk = 20 * Math.sqrt(0.5 * 2000 ** 2);
const table = products("follow", 13, 4);
const peek = products("peek", 13, 4);

export const facts: Fact[] = [
  ["guess: any-rule-zero", Math.sqrt(square(above)), Math.SQRT2, 0.05],
  ["average gain of the rule", mean(above), 0, 0.06],
  ["typical size of the rule that follows", Math.sqrt(square(follow)), Math.SQRT2, 0.08],
  ["lunch: average over four cases", mean(lunch), 0, 1e-9],
  ["lunch: average square", square(lunch), 224, 1e-9],
  ["lunch: two squared stakes", 8 ** 2 + (8 ** 2 + 16 ** 2) / 2, 224, 1e-9],
  ["lunch: products of the two days", 8 * 8 - 8 * 8 - 8 * 16 + 8 * 16, 0, 1e-9],
  ["lunch: spread of two days", Math.sqrt(224), 15, 0.05],
  ["lunch: variance of 20 days", 64 + 19 * 160, 3104, 1e-9],
  ["lunch: spread of 20 days", Math.sqrt(64 + 19 * 160), 55.7, 0.05],
  ["lunch: 20 days with a fixed stake of 12", Math.sqrt(20 * 144), 53.7, 0.05],
  ["table: diagonal of the rule that follows", table.diagonal[13] / exactDiagonal.follow, 1, 0.06],
  ["table: everything", table.all[13] / exactAll.follow, 1, 0.08],
  ["table: peeking keeps the rest", peek.all[13] / exactAll.peek, 1, 0.08],
  ["guess: always-wins-late", mean(late), 0, 0.12],
  ["winners with a millionth of the time left", million, 0.79, 0.005],
  ["average of the others", -million / (1 - million), -3.7, 0.05],
  ["winners, simulated", late.filter((v) => v === 1).length / late.length, million, 0.015],
  ["units with a tenth of the time left", 1 / Math.sqrt(0.1), 3.2, 0.05],
  ["units with a thousandth left", 1 / Math.sqrt(0.001), 32, 0.5],
  ["desk that holds still", 20 * 1000, 20_000, 1e-9],
  ["desk that is in half of the time", risk, 28_284, 0.5],
  ["years to see 10,000 a year", ((1.96 * risk) / 10_000) ** 2, 31, 0.5],
  ["result of 30,000 in spreads", 30_000 / risk, 1.06, 0.005],
  ["result of 21,000 in spreads", 21_000 / 20_000, 1.05, 1e-9],
  ["standard error with 1,000 paths", risk / Math.sqrt(1000), 894, 0.5],
  ["paths for a standard error of 200", (risk / 200) ** 2, 20_000, 1],
  ["spread of the plan t", 1 / Math.sqrt(3), 0.577, 5e-4],
  ["spread of B against itself", 1 / Math.sqrt(2), 0.707, 5e-4],
  ["easy: 1 for a year, then 2 for a year", Math.sqrt(1 + 4), 2.24, 0.005],
  ["interview: spread of the 95% rule", Math.sqrt(0.95 + 0.05 * 361), Math.sqrt(19), 1e-9],
  ["interview: average of the 95% rule", 0.95 - 0.05 * 19, 0, 1e-9],
  ["interview: root of 19", Math.sqrt(19), 4.36, 0.005],
  ["hard: spread of the average price", 1 / Math.sqrt(3), 0.58, 0.005],
];
