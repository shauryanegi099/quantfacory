import type { Fact } from "@/lib/lesson-types";
import { blackScholes, digital, greeks } from "@/lib/quant/options";
import { normCdf, normPdf } from "@/lib/quant/normal";
import { BASE, bendInStrike, chanceOnRamp, cliff, DAY, extra, grapeExtra, hedgeError, PAYS, ramp } from "./maths";

const call = (K: number) => blackScholes({ ...BASE, K });
const skewed = cliff(100).value + 0.001 * greeks(BASE).vega;
const night = PAYS * (cliff(102, DAY).value - cliff(98, DAY).value);
const held = PAYS * cliff(98, DAY).delta;
const g = bendInStrike();
const days = Array.from({ length: 2000 }, (_, i) => cliff(94 + i * 0.006, DAY).gamma);

/** Variance that the last of n steps leaves for the digital (1 paid, one month), averaged over the price one step before the end. */
const lastStep = (n: number) => {
  const [dt, sd, grow] = [1 / 12 / n, BASE.sigma * Math.sqrt(1 / 12 / n), Math.exp(BASE.r / 12 / n)];
  const before = 1 / 12 - dt;
  let sum = 0;
  for (let i = -40_000; i <= 40_000; i++) {
    const z = i / 5000;
    const S = BASE.S * Math.exp((BASE.r - BASE.sigma ** 2 / 2) * before + BASE.sigma * Math.sqrt(before) * z);
    const d = (Math.log(S / BASE.K) + (BASE.r - BASE.sigma ** 2 / 2) * dt) / sd;
    const [p, hold] = [normCdf(d), cliff(S, dt).delta];
    const spread = (S * grow) ** 2 * (Math.exp(sd * sd) - 1);
    sum += (normPdf(z) / 5000) * (p * (1 - p) - 2 * hold * S * grow * (normCdf(d + sd) - p) + hold * hold * spread);
  }
  return sum;
};

export const facts: Fact[] = [
  ["guess: last-day-at-the-strike", (PAYS * cliff(100, DAY).delta) / 1000, 317, 0.5],
  ["guess: who-gets-the-extra", 100 * chanceOnRamp(5), 9.8, 0.05],
  ["value for 1 paid", digital(BASE), 0.532325, 1e-6],
  ["move of one day", 100 * 0.2 * Math.sqrt(DAY), 1.26, 0.005],
  ["times narrower", Math.sqrt(252), 16, 0.2],
  ["grapes, ramp of 1", 10_000 * grapeExtra(1), 1844, 0.5],
  ["grapes, ramp of a half", 10_000 * grapeExtra(0.5), 977, 0.5],
  ["grapes, ramp of a fifth", 10_000 * grapeExtra(0.2), 398, 0.5],
  ["shares, 1 year", PAYS * cliff(100).delta, 18_762, 0.5],
  ["shares, 1 month", PAYS * cliff(100, 1 / 12).delta, 68_747, 0.5],
  ["shares, 1 week", PAYS * cliff(100, 5 * DAY).delta, 141_438, 1],
  ["shares, 1 day", PAYS * cliff(100, DAY).delta, 316_574, 1],
  ["shares, a tenth of a day", PAYS * cliff(100, DAY / 10).delta, 1_001_313, 1],
  ["value of these shares, millions", 100 * cliff(100, DAY).delta, 31.7, 0.05],
  ["delta of the digital is S/K times the gamma of the call", cliff(110, 0.3).delta, 1.1 * greeks({ ...BASE, S: 110, T: 0.3 }).gamma, 1e-12],
  ["rule for the delta at the strike", 0.4 / (100 * 0.2 * Math.sqrt(DAY)), cliff(100, DAY).delta, 0.001],
  ["largest gamma on the last day, times (K sigma root tau) squared", Math.max(...days) * 400 * DAY, 0.24, 0.006],
  ["smallest gamma on the last day", Math.min(...days) * 400 * DAY, -0.24, 0.006],
  ["gamma is zero at the named price", cliff(100 * Math.exp(-0.07)).gamma, 0, 1e-12],
  ["cover 10", PAYS * ramp(100, 1, 10).value, 624_886, 1],
  ["cover 5", PAYS * ramp(100, 1, 5).value, 579_176, 1],
  ["cover 2", PAYS * ramp(100, 1, 2).value, 551_103, 1],
  ["cover 1", PAYS * ramp(100, 1, 1).value, 541_712, 1],
  ["extra 10", PAYS * extra(10), 92_562, 1],
  ["extra 5", PAYS * extra(5), 46_851, 1],
  ["extra 2", PAYS * extra(2), 18_778, 1],
  ["extra 1", PAYS * extra(1), 9_387, 1],
  ["discounted density at the strike", g, 0.01876, 5e-6],
  ["rule for the extra of width 5", 2.5 * g, 0.0469, 0.00005],
  ["chance on a ramp of width 1", 100 * chanceOnRamp(1), 2, 0.05],
  ["paid on the ramp, on average", (Math.exp(0.05) * extra(5)) / chanceOnRamp(5), 0.5, 0.01],
  ["vega", greeks(BASE).vega, 37.52, 0.005],
  ["claim with the smile", skewed, 0.5698, 0.0001],
  ["claim with the smile, for a million", PAYS * skewed, 569_849, 2],
  ["dearer, percent", 100 * (skewed / digital(BASE) - 1), 7, 0.1],
  ["missed by one volatility", PAYS * (skewed - digital(BASE)), 37_524, 1],
  ["given away at 545,000", PAYS * skewed - 545_000, 24_849, 2],
  ["believed gain at 545,000", 545_000 - PAYS * digital(BASE), 12_675, 1],
  ["shares at 98", held, 90_673, 3],
  ["claim gains in the jump", night, 887_452, 3],
  ["shares gain in the jump", 4 * held, 362_694, 10],
  ["missing after the jump", night - 4 * held, 524_758, 12],
  ["jump the other way", night - 4 * PAYS * cliff(102, DAY).delta, 531_806, 5],
  ["month against day", Math.sqrt(21), 4.6, 0.05],
  ["problem 1, call at 99", call(99), 10.99, 0.005],
  ["problem 1, call at 101", call(101), 9.93, 0.005],
  ["problem 1, upper end", 50_000 * (10.99 - 10.45), 27_000, 1e-6],
  ["problem 1, lower end", 50_000 * (10.45 - 9.93), 26_000, 1e-6],
  ["problem 2, spread of the price", 250 * 0.3 * Math.sqrt(4 / 252), 9.45, 0.005],
  ["problem 2, shares", (500_000 * 0.4) / (250 * 0.3 * Math.sqrt(4 / 252)), 21_200, 50],
  ["problem 2, worth in millions", (0.5 * 0.4 * 250) / (250 * 0.3 * Math.sqrt(4 / 252)), 5.3, 0.05],
  ["problem 4, best width", 2 * Math.sqrt(0.04 / 0.01876), 2.92, 0.005],
  ["problem 4, extra", 2 * Math.sqrt(0.04 * 0.01876), 0.0548, 0.00005],
  ["problem 4, cost", PAYS * (digital(BASE) + 2 * Math.sqrt(0.04 * g)), 587_000, 500],
  ["problem 6, 21 dates", hedgeError(21, 0, 20_000), 0.18, 0.004],
  ["problem 6, 84 dates", hedgeError(84, 0, 20_000), 0.13, 0.004],
  ["problem 6, 336 dates", hedgeError(336, 0, 12_000), 0.094, 0.004],
  ["problem 6, 1,344 dates", hedgeError(1344, 0), 0.066, 0.004],
  ["problem 6, power for the digital", Math.log(0.18 / 0.066) / Math.log(64), 0.24, 0.005],
  ["problem 6, power for the ramp", Math.log(0.075 / 0.01) / Math.log(64), 0.48, 0.005],
  ["problem 6, last step, part of the variance", (100 * lastStep(1344)) / 0.0665 ** 2, 70, 2],
  ["problem 6, ramp, 21 dates", hedgeError(21, 5, 20_000), 0.075, 0.002],
  ["problem 6, ramp, 84 dates", hedgeError(84, 5, 8_000), 0.039, 0.001],
  ["problem 6, ramp, 336 dates", hedgeError(336, 5), 0.02, 0.001],
  ["problem 6, ramp, 1,344 dates", hedgeError(1344, 5, 800), 0.01, 0.001],
];
