import type { Fact } from "@/lib/lesson-types";
import { normPdf } from "@/lib/quant/normal";
import { dice, payout, rain, waits } from "./maths";

const above = (s: number) => (120 - s) ** 2 / 800;
const option = payout(105);
/** The average payout, as the area above the distribution function. */
const average = (() => {
  let sum = 0;
  for (let i = 0; i < 15_000; i++) sum += (1 - option.cdf((i + 0.5) / 1000)) / 1000;
  return sum;
})();
const modelQuantile = 100 + 10 * (1 - Math.sqrt(0.02));

export const facts: Fact[] = [
  ["guess: thinner-bars", 100 * (waits.cdf(11) - waits.cdf(9)), 19, 1e-9],
  ["guess: area-becomes-height", 100 * waits.cdf(5), 12.5, 1e-9],
  ["guess: uniform-to-loss", option.quantile(0.99), 12.2, 0.05],
  ["top of the tent, per hour", 60 * waits.pdf(10), 6, 1e-9],
  ["6 per hour over 0.03 hours", 6 * 0.03, 0.18, 1e-9],
  ["quantile of the waits undoes F", waits.quantile(waits.cdf(13)), 13, 1e-9],
  ["two dice, jump at 7", dice.cdf(7) - dice.cdf(6), 1 / 6, 1e-9],
  ["more than 10 mm", 100 * (1 - rain.cdf(10)), 11.5, 0.05],
  ["drain for 99%", rain.quantile(0.99), 29.5, 0.05],
  ["drain for 99%, by logs", 8 * Math.log(40), 29.5, 0.05],
  ["drain for 90%", rain.quantile(0.9), 11.1, 0.05],
  ["average rain", 0.4 * 8, 3.2, 1e-9],
  ["drain for the average", 100 * rain.cdf(3.2), 73.2, 0.05],
  ["chance of a payout", 100 * above(105), 28.1, 0.05],
  ["chance of no payout", 100 * option.cdf(0), 71.9, 0.05],
  ["price at 99%", 120 - Math.sqrt(8), 117.17, 0.005],
  ["cash at 99%", option.quantile(0.99), 12.17, 0.005],
  ["average payout", average, 1.41, 0.005],
  ["payout above 2", 100 * (1 - option.cdf(2)), 21, 0.2],
  ["peak of a bell curve with spread 0.01", normPdf(0) / 0.01, 39.9, 0.05],
  ["return between 0 and 0.1%", 100 * (normPdf(0) / 0.01) * 0.001, 4, 0.02],
  ["lift per minute", 1 / (40 / 60), 1.5, 1e-9],
  ["lift from 10 to 25 seconds", (100 * 15) / 40, 37.5, 1e-9],
  ["call centre, half", 12 * (1 - Math.sqrt(0.5)), 3.51, 0.006],
  ["call centre, 90%", 12 * (1 - Math.sqrt(0.1)), 8.21, 0.006],
  ["two dealers, median", 10 * (1 - Math.sqrt(0.5)), 2.93, 0.005],
  ["dealers for 90%", Math.log(0.1) / Math.log(0.9), 21.9, 0.05],
  ["narrow model, 99% quantile", modelQuantile, 108.59, 0.005],
  ["narrow model, how often it fails", 100 * above(modelQuantile), 16.3, 0.05],
];
