import type { Fact } from "@/lib/lesson-types";
import { normCdf, normInv } from "@/lib/quant/normal";
import { aheadOfHalf, everBelow, extra, growth, kelly, luck } from "./maths";

const twoYears = (f: number) => (1 + 2 * f) * (1 - f);
const estimated = (k: number, years: number) => extra(k) - (k * k) / (2 * years);
const bestPart = (years: number) => 0.16 / (0.16 + 1 / years);
const crash = (x: number) => 0.09 * x - (0.0225 * x * x) / 2 + 0.1 * Math.log(1 - 0.3 * x);
const crashBest = (0.0495 - Math.sqrt(0.0495 ** 2 - 4 * 0.00675 * 0.06)) / (2 * 0.00675);
/** Chance of at most k heads in n flips. */
function atMost(k: number, n: number, p: number): number {
  let term = Math.log(1 - p) * n;
  let sum = Math.exp(term);
  for (let i = 1; i <= k; i++) {
    term += Math.log(((n - i + 1) * p) / (i * (1 - p)));
    sum += Math.exp(term);
  }
  return sum;
}
const flips = 0.6 * Math.log(1.2) + 0.4 * Math.log(0.8);
/** Heads needed in 300 flips so that wealth is back at its start. */
const needed = Math.ceil((300 * -Math.log(0.8)) / (Math.log(1.2) - Math.log(0.8)));
const late = luck(3).filter((b) => (extra(1) - extra(0.5)) * 25 + 0.5 * 0.4 * b[100] > 0).length / 400;

export const facts: Fact[] = [
  ["guess: jar-and-field", 1000 * twoYears(0.5) ** 5, 1000, 1e-6],
  ["guess: hill-of-growth", 100 * (growth(0.125) / growth(0.25)), 76, 0.5],
  ["guess: how-long-is-the-long-run", 100 * normCdf(0.5), 69, 0.5],
  ["average stock after ten years", 1000 * 1.25 ** 10, 9313, 0.5],
  ["two years at an eighth", twoYears(0.125), 1.094, 0.0005],
  ["two years at a quarter", twoYears(0.25), 1.125, 1e-12],
  ["two years at three quarters", twoYears(0.75), 0.625, 1e-12],
  ["best share of the beans", kelly(0.5, 2), 0.25, 1e-12],
  ["typical growth of the beans, %", 100 * Math.expm1(growth(0.25)), 6.1, 0.05],
  ["middle after forty years", Math.exp(40 * growth(0.25)), 10, 0.6],
  ["three quarters sown, below the start", atMost(24, 40, 0.5), 0.92, 0.005],
  ["three quarters sown, below one bean", atMost(21, 40, 0.5) - 0, 0.68, 0.01],
  ["best share with 60%", kelly(0.6, 2), 0.4, 1e-12],
  ["cost of believing in 60%", 1 - growth(0.4) / growth(0.25), 1 / 3, 0.02],
  ["best share with 40%", kelly(0.4, 2), 0.1, 1e-12],
  ["40% sown with a chance of 40%", growth(0.4, 0.4) < 0 ? 1 : 0, 1, 0],
  ["bet of 0.1, best share, %", 100 * kelly(0.5, 0.6, 0.4), 41.7, 0.05],
  ["bet of 0.1, growth, %", 100 * Math.expm1(growth(5 / 12, 0.5, 0.6, 0.4)), 2.06, 0.005],
  ["bet of 1.6, best share, %", 100 * kelly(0.5, 1.2), 8.3, 0.05],
  ["bet of 1.6, middle", 100 * Math.exp(50 * growth(1 / 12, 0.5, 1.2)), 123, 0.5],
  ["share of 8.2", 0.05 / 0.04, 1.25, 1e-12],
  ["growth of 8.2, %", 100 * (0.03 + 0.05 * 1.25 - 0.02 * 1.25 ** 2), 6.125, 1e-9],
  ["Kelly share of the fund", 0.06 / 0.0225, 2.67, 0.005],
  ["half keeps", extra(0.5) / extra(1), 0.75, 1e-12],
  ["twice keeps", extra(2), 0, 1e-12],
  ["ever halved, full Kelly", everBelow(0.5, 1), 0.5, 1e-12],
  ["ever halved, half Kelly", everBelow(0.5, 0.5), 0.125, 1e-12],
  ["ahead after 100 years, %", 100 * aheadOfHalf(1, 100), 84, 0.5],
  ["years for 95%", (normInv(0.95) / 0.1) ** 2, 271, 0.5],
  ["twice Kelly ahead of half after 100 years, %", 100 * aheadOfHalf(2, 100), 16, 0.5],
  ["animation, 25 years, 400 histories", late, normCdf(0.5), 0.05],
  ["six times: growth, %", 100 * (6 * 0.06 - 18 * 0.0225), -4.5, 1e-9],
  ["standard error of the ratio, ten years", 1 / Math.sqrt(10), 0.32, 0.005],
  ["estimated Kelly, ten years, %", 100 * estimated(1, 10), 3, 1e-9],
  ["known Kelly, %", 100 * extra(1), 8, 1e-9],
  ["best part, ten years, %", 100 * bestPart(10), 62, 0.5],
  ["best part, 25 years, %", 100 * bestPart(25), 80, 1e-9],
  ["half of the estimate, five years, %", 100 * estimated(0.5, 5), 3.5, 1e-9],
  ["55%: growth at 10%, %", 100 * growth(0.1, 0.55, 1), 0.5, 0.005],
  ["55%: growth at 5%, %", 100 * growth(0.05, 0.55, 1), 0.375, 0.0005],
  ["55%: growth at 20%, %", 100 * growth(0.2, 0.55, 1), -0.01, 0.005],
  ["300 flips, middle", 25 * Math.exp(300 * flips), 10500, 10],
  ["300 flips, below the start, %", 100 * atMost(needed - 1, 300, 0.6), 4.4, 0.05],
  ["crash: best share", crashBest, 1.53, 0.005],
  ["crash: growth, %", 100 * crash(crashBest), 5, 0.05],
  ["crash: growth at 2.67, %", 100 * crash(8 / 3), -0.1, 0.05],
  ["crash: average over variance", 0.06 / 0.0315, 1.9, 0.005],
];
