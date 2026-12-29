import type { Fact } from "@/lib/lesson-types";
import { normCdf, normInv, normPdf } from "@/lib/quant/normal";
import { bestBars, BEYOND, expectedError, fatCdf, fatInv, partners, sample, scott } from "./maths";

const pizza = [21, 23, 24, 26, 27, 29, 31, 34, 39, 56];
const mean = (x: number[]) => x.reduce((a, b) => a + b, 0) / x.length;
const sd = (x: number[]) => Math.sqrt(x.reduce((a, b) => a + (b - mean(x)) ** 2, 0) / (x.length - 1));
const [m, s] = [mean(pizza), sd(pizza)];
const q = Array.from(partners(10), (v) => m + s * v);
const four = [2, 4, 6, 12];
const q4 = Array.from(partners(4));
const beyond = (k: number) => 2 * 2520 * (1 - normCdf(k));
const beyondFat = (k: number) => 2 * 2520 * (1 - fatCdf(k));

export const facts: Fact[] = [
  ["guess: pairs-in-order", normInv(999.5 / 1000), 3.3, 0.05],
  ["guess: how-many-bars", bestBars(1000), 23, 0.5],
  ["guess: tail-in-hiding", 1 / (2 * normCdf(-4) * 252), 63, 0.5],
  ["chance of a day beyond four", 100 * BEYOND, 0.0063, 5e-5],
  ["fat days in ten years", beyondFat(4), 12, 0.5],
  ["the animation shows", sample("fat", 2520, 16).filter((v) => Math.abs(v) > 4).length, 10, 0],
  ["bell days in ten years", 2520 * BEYOND, 0.16, 0.005],
  ["best bars, 10,000 values", bestBars(10000), 49, 0.5],
  ["cube root of ten", Math.cbrt(10), 2.15, 0.005],
  ["best width at 1,000", scott(1000), 0.35, 0.005],
  ["pizza, average", m, 31, 1e-9],
  ["pizza, spread", s, 10.3, 0.05],
  ["pizza, lowest partner", q[0], 14.0, 0.05],
  ["pizza, 2nd", q[1], 20.3, 0.05],
  ["pizza, 3rd", q[2], 24.0, 0.05],
  ["pizza, 5th", q[4], 29.7, 0.05],
  ["pizza, 6th", q[5], 32.3, 0.05],
  ["pizza, 8th", q[7], 38.0, 0.05],
  ["pizza, 9th", q[8], 41.7, 0.05],
  ["pizza, highest partner", q[9], 48.0, 0.05],
  ["pizza, more than an hour, one in", 1 / (1 - normCdf((60 - m) / s)), 400, 10],
  ["bar from 3 to 3.5, expected", 2520 * (normCdf(3.5) - normCdf(3)), 2.8, 0.05],
  ["its area on the chart, percent", 100 * (normCdf(3.5) - normCdf(3)), 0.11, 0.005],
  ["constant in the bar width", (24 * Math.sqrt(Math.PI)) ** (1 / 3), 3.49, 0.005],
  ["slope integral of the bell curve", Array.from({ length: 16001 }, (_, i) => -8 + i / 1000).reduce((a, x) => a + (x * normPdf(x)) ** 2 / 1000, 0), 1 / (4 * Math.sqrt(Math.PI)), 1e-6],
  ["error with 100 bars against the best, 1,000 values", (expectedError(0.08, 1000).blur + expectedError(0.08, 1000).luck) / (expectedError(8 / 23, 1000).blur + expectedError(8 / 23, 1000).luck), 3.1, 0.1],
  ["limit 1 in 20, normal", -normInv(0.05), 1.64, 0.005],
  ["limit 1 in 20, fat", -fatInv(0.05), 1.51, 0.005],
  ["limit 1 in 100, normal", -normInv(0.01), 2.33, 0.005],
  ["limit 1 in 100, fat", -fatInv(0.01), 2.65, 0.005],
  ["limit 1 in 1000, normal", -normInv(0.001), 3.09, 0.005],
  ["limit 1 in 1000, fat", -fatInv(0.001), 5.07, 0.005],
  ["the normal limit is really passed one day in", 1 / fatCdf(normInv(0.001)), 167, 0.5],
  ["days beyond 1, normal", beyond(1), 799.6, 0.1],
  ["days beyond 1, fat", beyondFat(1), 580.1, 0.1],
  ["days beyond 3, normal", beyond(3), 6.8, 0.05],
  ["days beyond 3, fat", beyondFat(3), 33.4, 0.05],
  ["600 bars, values in a middle bar", (2520 * 0.1 * normPdf(0)) / 0.00981 / 600, 17, 0.5],
  ["their typical error in percent", 100 / Math.sqrt((2520 * 0.1 * normPdf(0)) / 0.00981 / 600), 24, 0.5],
  ["medium, average", mean(four), 6, 1e-9],
  ["medium, spread", sd(four), 4.32, 0.005],
  ["medium, first partner", mean(four) + sd(four) * q4[0], 1.0, 0.05],
  ["medium, second", mean(four) + sd(four) * q4[1], 4.6, 0.05],
  ["medium, third", mean(four) + sd(four) * q4[2], 7.4, 0.05],
  ["medium, fourth", mean(four) + sd(four) * q4[3], 11.0, 0.05],
  ["medium, place 1/8", q4[0], -1.15, 0.005],
  ["medium, place 3/8", q4[1], -0.32, 0.005],
  ["easy, first height", 5 / (10 * 10), 0.05, 1e-12],
  ["easy, last height", 2 / (10 * 20), 0.01, 1e-12],
  ["hard, chance that the lowest of 1,000 is below -4", 100 * (1 - (1 - normCdf(-4)) ** 1000), 3.1, 0.05],
  ["hard, lower end", normInv(1 - 0.975 ** (1 / 1000)), -4.05, 0.005],
  ["hard, upper end", normInv(1 - 0.025 ** (1 / 1000)), -2.68, 0.005],
  ["interview, 20-day sum, spread", Math.sqrt(20), 4.47, 0.005],
  ["quiz, height", 30 / (200 * 0.5), 0.3, 1e-12],
];
