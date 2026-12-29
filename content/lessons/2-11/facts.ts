import type { Fact } from "@/lib/lesson-types";
import { normCdf } from "@/lib/quant/normal";
import { blackScholes, digital } from "@/lib/quant/options";
import { tailFromWaves, waitTail } from "./maths";

const base = { S: 100, K: 100, T: 1, r: 0.05, sigma: 0.2 };
/** Q(S_T > 100) by adding waves, for a normal log price. */
function aboveStrike(mean: number, sd: number, k: number): number {
  let s = 0;
  const du = 0.01;
  for (let u = du / 2; u < 60; u += du) s += (Math.exp((-sd * sd * u * u) / 2) * Math.sin(u * (mean - k)) * du) / u;
  return 0.5 + s / Math.PI;
}
const dayTail = (x: number) => 0.5 * Math.exp(-Math.SQRT2 * x);
/** Below −x spreads for n fat-tailed days (tail weight 1), in units of the total spread. */
function totalTail(x: number, n: number): number {
  let s = 0;
  const du = 0.01;
  for (let u = du / 2; u < 400; u += du) s += (Math.sin(-u * x) * (1 + (u * u) / n / 2) ** -n * du) / u;
  return 0.5 + s / Math.PI;
}

export const facts: Fact[] = [
  ["guess: wrapped-draws", Math.exp(-2), 0.14, 0.005],
  ["guess: density-from-waves", 100 * waitTail(4.5, 3), 17.4, 0.05],
  ["the waves give the same tail", 100 * tailFromWaves(4.5, 3, 200, 40_000), 17.36, 0.005],
  ["length at u = 4", Math.exp(-8), 0.0003, 5e-5],
  ["noise of 1,000 arrows", 1 / Math.sqrt(1000), 0.03, 0.002],
  ["late by 0", 0.5 * 0.7, 0.35, 1e-12],
  ["late by 30", 0.5 * 0.3, 0.15, 1e-12],
  ["average of exp(0.2 Z)", Math.exp(0.02), 1.0202, 5e-5],
  ["stock without the correction", 100 * Math.exp(0.07), 107.25, 0.005],
  ["stock with the correction", 100 * Math.exp(0.05), 105.13, 0.005],
  ["call without the correction", Math.exp(-0.05) * blackScholes({ ...base, S: 100 * Math.exp(0.07), r: 0 }), 11.77, 0.005],
  ["call with it", blackScholes(base), 10.45, 0.005],
  ["how wrong the price is, in %", 100 * (11.7746 / 10.4506 - 1), 13, 0.5],
  ["chance of ending above the strike", aboveStrike(Math.log(100) + 0.03, 0.2, Math.log(100)), 0.5596, 5e-5],
  ["digital option", digital(base), 0.5323, 5e-5],
  ["spread of three consultations", Math.sqrt(300), 17.3, 0.05],
  ["99% of a normal wait", 30 + 2.3263 * Math.sqrt(300), 70, 0.5],
  ["really more than 70 minutes, in %", 100 * waitTail(7, 3), 3.0, 0.05],
  ["really more than 84 minutes, in %", 100 * waitTail(8.4, 3), 1.0, 0.01],
  ["one day, four spreads down, against a normal", dayTail(4) / normCdf(-4), 55, 0.5],
  ["ten days, four spreads down, against a normal", totalTail(4, 10) / normCdf(-4), 4.7, 0.05],
  ["journey beyond 60 minutes, in %", 100 * normCdf(-2), 2.28, 0.005],
  ["journey with the spreads added, in %", 100 * normCdf(-10 / 7), 7.7, 0.05],
  ["average of exp(Z)", Math.exp(0.5), 1.6487, 5e-5],
  ["average of cos(Z)", Math.exp(-0.5), 0.6065, 5e-5],
  ["loss at a log return of -10%, in %", 100 * (1 - Math.exp(-0.1)), 9.5, 0.05],
  ["variance of a penalty", 0.8 * 0.2, 0.16, 1e-12],
];
