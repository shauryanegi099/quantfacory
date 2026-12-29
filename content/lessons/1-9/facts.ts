import type { Fact } from "@/lib/lesson-types";
import { normCdf, normPdf } from "@/lib/quant/normal";
import { mean, std } from "@/lib/quant/stats";
import { DRIFT, driftRange, lossKnown, lossMeasured, measure, SEEN, spread, VOL, volRange, walk } from "./maths";

const singers = [60, 64, 61, 66, 63, 65];
const changes = singers.slice(1).map((c, i) => c - singers[i]);
const { drift: m, vol: v, years: T } = SEEN;

/** Average of the largest of n independent standard normal numbers. */
function largest(n: number) {
  let sum = 0;
  for (let x = -8; x < 8; x += 0.001) sum += x * n * normCdf(x) ** (n - 1) * normPdf(x) * 0.001;
  return sum;
}
const x = walk(12, DRIFT, VOL, 4, 4096);

export const facts: Fact[] = [
  ["guess: growth-or-luck", 100 * lossKnown(DRIFT, VOL, 4), 24, 0.5],
  ["guess: the-same-history", 100 * driftRange(VOL, 4), 24.5, 0.05],
  ["no drift, 9% or more seen", 100 * (1 - normCdf((0.09 * 2) / VOL)), 24, 0.5],
  ["shared area of the bells, %", 200 * normCdf(-0.045 / (VOL / 2)), 72, 0.5],
  ["growth over four years, %", 100 * 4 * DRIFT, 36, 1e-9],
  ["luck over four years, points", 100 * VOL * 2, 50, 1e-9],
  ["luck over forty years, points", 100 * VOL * Math.sqrt(40), 158, 0.5],
  ["loss after forty years, %", 100 * lossKnown(DRIFT, VOL, 40), 1, 0.2],
  ["choir: average change", mean(changes), 1, 1e-9],
  ["choir: standard deviation", std(changes), 3.8, 0.05],
  ["choir: standard error", std(changes) / Math.sqrt(5), 1.7, 0.05],
  ["choir: range", (1.96 * std(changes)) / Math.sqrt(5), 3.3, 0.05],
  ["root of 252", Math.sqrt(252), 16, 0.2],
  ["volatility, daily prices, points", 100 * volRange(VOL, 1008), 1.1, 0.05],
  ["volatility, one year in 4,096 steps, points", 100 * volRange(VOL, 4096), 0.5, 0.05],
  ["drift after 16 years, points", 100 * driftRange(VOL, 16), 12.25, 0.005],
  ["drift after one year, points", 100 * driftRange(VOL, 1), 49, 1e-9],
  ["the same drift from every reading", measure(x, 4, 1).drift - measure(x, 4, 1024).drift, 0, 1e-12],
  ["years for 2 points", (1.96 * 12.5) ** 2, 600, 0.5],
  ["drift of a day, %", (100 * DRIFT) / 252, 0.036, 0.0005],
  ["luck of a day, %", (100 * VOL) / Math.sqrt(252), 1.57, 0.006],
  ["luck over drift on a day", (VOL * Math.sqrt(252)) / DRIFT, 44, 0.5],
  ["wrong drift, one day, %", 24 / 252, 0.1, 0.005],
  ["measured drift, %", (100 * Math.log(1.8026)) / 4, 14.73, 0.005],
  ["range of the measured drift", 100 * driftRange(v, T), 24.3, 0.05],
  ["loss if the drift is believed, %", 100 * lossKnown(m, v, 5), 9.17, 0.02],
  ["loss with its error, %", 100 * lossMeasured(m, v, 5, T), 18.75, 0.02],
  ["scene: drift known, 5 years", 100 * lossKnown(0.15, VOL, 5), 9, 0.05],
  ["scene: drift measured, 5 years", 100 * lossMeasured(0.15, VOL, 5, 4), 19, 0.5],
  ["scene: drift known, 25 years", 100 * lossKnown(0.15, VOL, 25), 0.1, 0.05],
  ["scene: drift measured, 25 years", 100 * lossMeasured(0.15, VOL, 25, 4), 13, 0.5],
  ["parts of the variance are equal at H = T", spread(VOL, 4, 4) ** 2 / spread(VOL, 4) ** 2, 2, 1e-12],
  ["no drift against the best drift", Math.exp((m * m * T) / (2 * v * v)), 2, 0.05],
  ["share inside the range of luck alone, %", 100 * (1 - 2 * normCdf((-1.96 * spread(VOL, 5)) / spread(VOL, 5, 4))), 81, 0.5],
  ["minutes in four years", 4 * 252 * 390, 393_120, 0],
  ["band of a year, points", 100 * driftRange(0.2388, 1), 47, 0.5],
  ["days beyond 4, eight years", 2 * normCdf(-4) * 2016, 0.1, 0.05],
  ["largest of 100", largest(100), 2.5, 0.05],
  ["best of 100 shares, %", 9 + largest(100) * 12.5, 40, 0.5],
  ["growth of the average, %", 100 * (DRIFT + VOL ** 2 / 2), 12.1, 0.05],
  ["nine years: drift, %", (100 * Math.log(72 / 50)) / 9, 4.1, 0.05],
  ["nine years: range", 196 * 0.1, 19.6, 1e-9],
  ["years to see 6%", ((1.96 * 20) / 6) ** 2, 42.7, 0.05],
  ["days for one point", (1.96 * 20) ** 2 / 2, 768, 0.5],
  ["best of 100 in standard errors", 40 / 12.5, 3.2, 1e-9],
  ["limit of the distance", (m * 2) / v, 1.19, 0.005],
  ["limit of the chance of a loss, %", 100 * normCdf((-m * 2) / v), 11.7, 0.05],
];
