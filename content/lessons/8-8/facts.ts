import type { Fact } from "@/lib/lesson-types";
import { normCdf, normPdf } from "@/lib/quant/normal";
import { merton76 } from "@/lib/quant/jumps";
import { mean, std, variance } from "@/lib/quant/stats";
import { averageJump, call, DELTA, evenings, GAMMA, giftMean, giftSquare, GIVERS, MEAN, monthBelow, monthly, RATE, sellerAtJump, shares, SPREAD, STEPS, takings, wholeVol } from "./maths";

const month = monthly(RATE, MEAN, SPREAD);
const bad = month.mean - 4 * month.sd;
const counts = shares(RATE, MEAN, SPREAD, 77, 6000).map((s) => s.count[STEPS]);
const nights = evenings(78, 8000).map((e) => takings(e, 4) - 64);
/** average result of the hedged seller at one jump */
let perJump = 0;
for (let z = -8; z < 8; z += 0.001) perJump += 0.001 * normPdf(z + 0.0005) * sellerAtJump(Math.exp(MEAN + SPREAD * (z + 0.0005)) - 1);
const withJumps = merton76(100 * Math.exp(0.05), 100, 1, Math.exp(-0.05), "call", { sigma: 0.2, jumpRate: RATE, jumpMean: MEAN, jumpStd: SPREAD });

export const facts: Fact[] = [
  ["guess: jumps", 1 / monthBelow(bad, RATE, MEAN, SPREAD) / 12, 15, 0.5],
  ["guess: rent-against-gifts", GIVERS * giftMean, 16, 1e-9],
  ["guess: tangent-misses-the-jump", -sellerAtJump(-0.2), 4.1, 0.05],
  // the fact of the signature scene
  ["number of jumps in ten years: mean", mean(counts), 5, 0.1],
  ["number of jumps in ten years: variance", variance(counts), 5, 0.35],
  ["bell curve: four deviations, years", 1 / normCdf(-4) / 12, 2600, 35],
  ["no jumps: months beyond four deviations, percent", 100 * monthBelow(monthly(0, MEAN, SPREAD).mean - 4 * monthly(0, MEAN, SPREAD).sd, 0, MEAN, SPREAD), 0.003, 0.0005],
  ["average change at a jump of −0.25", 100 * averageJump(-0.25, SPREAD), -21, 0.5],
  ["gifts: average square", giftSquare, 4, 1e-9],
  ["spread after one hour", Math.sqrt(GIVERS * giftSquare), 6.3, 0.05],
  ["spread after four hours", Math.sqrt(4 * GIVERS * giftSquare), 12.6, 0.05],
  ["simulated evenings: mean", mean(nights), 0, 0.45],
  ["simulated evenings: spread", std(nights), 12.6, 0.35],
  ["square of the price at the fall", 80 ** 2 - 100 ** 2, -3600, 1e-9],
  ["logarithm at the fall", Math.log(0.8), -0.223, 0.0005],
  ["slope and half square for the logarithm", -0.2 - 0.02, -0.22, 1e-9],
  ["average change at a jump, percent", 100 * averageJump(MEAN, SPREAD), -8.5, 0.05],
  ["what the smooth part makes up, percent a year", -100 * RATE * averageJump(MEAN, SPREAD), 4.2, 0.05],
  ["volatility with jumps", 100 * wholeVol(RATE, MEAN, SPREAD), 23.7, 0.05],
  ["option today", call(100), 10.45, 0.005],
  ["shares held", DELTA, 0.637, 0.0005],
  ["−40%: option", call(60) - call(100), -10.4, 0.05],
  ["−40%: shares", -40 * DELTA, -25.47, 0.005],
  ["−40%: seller", sellerAtJump(-0.4), -15.08, 0.005],
  ["−20%: option", call(80) - call(100), -8.59, 0.005],
  ["−20%: shares", -20 * DELTA, -12.74, 0.005],
  ["−20%: seller", sellerAtJump(-0.2), -4.15, 0.005],
  ["−10%: seller", sellerAtJump(-0.1), -1.01, 0.005],
  ["−1%: option", call(99) - call(100), -0.63, 0.005],
  ["−1%: shares", -DELTA, -0.64, 0.005],
  ["−1%: seller", sellerAtJump(-0.01), -0.01, 0.001],
  ["+20%: option", call(120) - call(100), 15.72, 0.005],
  ["+20%: seller", sellerAtJump(0.2), -2.98, 0.005],
  ["half square at −20%", 0.5 * GAMMA * 400, 3.75, 0.005],
  ["average loss at a jump", -perJump, 2.54, 0.005],
  ["average loss a year", -perJump * RATE, 1.27, 0.005],
  ["known price in the check", withJumps, 11.6617, 5e-5],
  ["it is higher by", withJumps - call(100), 1.21, 0.005],
  ["no jump in three years, percent", 100 * Math.exp(-1.5), 22.3, 0.05],
  ["a jump in a month, percent", 100 * (1 - Math.exp(-0.5 / 12)), 4.1, 0.05],
  ["a jump in 5 days, percent", 100 * (1 - Math.exp((-0.5 * 5) / 252)), 0.99, 0.005],
  ["a jump in a day, percent", 100 * (1 - Math.exp(-0.5 / 252)), 0.2, 0.005],
  ["smooth luck of 0.10 in a month, percent", 200 * normCdf(-0.1 / (0.2 * Math.sqrt(1 / 12))), 8.3, 0.05],
  ["smooth luck of 0.10 in 5 days, percent", 200 * normCdf(-0.1 / (0.2 * Math.sqrt(5 / 252))), 0.04, 0.005],
  ["smooth luck of 0.10 in a day, times 10^15", 2e15 * normCdf(-0.1 / (0.2 * Math.sqrt(1 / 252))), 2, 0.5],
  ["reserve against premium", 7.5 / 2.94, 2.5, 0.06],
  ["value of the foreign share after the fall", 80 * 81 - 9000, -2520, 1e-9],
];
