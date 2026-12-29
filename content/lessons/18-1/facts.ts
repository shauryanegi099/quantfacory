import type { Fact } from "@/lib/lesson-types";
import { average, bestShare, crashBet, evenBet, quickPrice, surePrice, sureWealth, worth } from "./maths";

const refuse = (a: number, lose: number, gain: number) => 0.5 * Math.exp(a * lose) + 0.5 * Math.exp(-a * gain);
const crash = crashBet(0.25);
const variance = crash.reduce((s, b) => s + b.chance * (b.wealth - 1) ** 2, 0);

export const facts: Fact[] = [
  ["guess: sure-price", surePrice(40000, 50000, 1), 46600, 5],
  ["guess: same-variance", 100 * sureWealth(crash, 3), 65, 0.05],
  ["guess: how-much-to-hold", 100 * worth(2 * bestShare(0.06, 0.15, 3), 0.06, 0.15, 3), 0, 1e-9],
  ["sure price, exact root", Math.sqrt(50000 * 150000), 86603, 0.5],
  ["organiser", surePrice(40000, 50000, 1), 46603, 0.5],
  ["organiser, lost to risk", 60000 - surePrice(40000, 50000, 1), 13397, 0.5],
  ["family", surePrice(200000, 50000, 1), 55147, 0.5],
  ["family, lost to risk", 60000 - surePrice(200000, 50000, 1), 4853, 0.5],
  ["insurer", surePrice(1e7, 50000, 1), 59876, 0.5],
  ["insurer, lost to risk", 60000 - surePrice(1e7, 50000, 1), 124, 0.5],
  ["organiser, quick rule", quickPrice(40000, 50000, 1), 47500, 1e-6],
  ["family, quick rule", quickPrice(200000, 50000, 1), 55192, 0.5],
  ["ten organisers together", 10 * (Math.sqrt(41000 * 51000) - 40000), 57275, 0.5],
  ["ten organisers, lost to risk", 60000 - 10 * (Math.sqrt(41000 * 51000) - 40000), 2725, 0.6],
  ["offer against sure price", 50000 - surePrice(40000, 50000, 1), 3397, 0.5],
  ["stronger bend", surePrice(40000, 50000, 4), 22000, 300],
  ["coin: as good as", 100 * sureWealth(evenBet(0.25), 3), 91, 0.05],
  ["coin: discount, in %", 100 * (1 - sureWealth(evenBet(0.25), 3)), 9, 0.06],
  ["half the variance, in %", 100 * 0.5 * 3 * 0.25 ** 2, 9.4, 0.03],
  ["crash: average", average(crash), 1, 1e-12],
  ["crash: standard deviation", Math.sqrt(variance), 0.25, 1e-12],
  ["crash: good outcome", 100 * crash[1].wealth, 108.3, 0.05],
  ["best share, in %", 100 * bestShare(0.06, 0.15, 3), 89, 0.5],
  ["best share is worth, in %", 100 * worth(bestShare(0.06, 0.15, 3), 0.06, 0.15, 3), 2.7, 0.05],
  ["best share, average, in %", 6 * bestShare(0.06, 0.15, 3), 5.3, 0.05],
  ["twice the share, average, in %", 12 * bestShare(0.06, 0.15, 3), 10.7, 0.05],
  ["twice the volatility, in %", 100 * bestShare(0.06, 0.3, 3), 22, 0.5],
  ["average of 4%, best share in %", 100 * bestShare(0.04, 0.15, 3), 59, 0.5],
  ["error bar of 25 years, in %", (1.96 * 15) / Math.sqrt(25), 6, 0.15],
  ["wrong average costs, in %", 100 * 0.5 * 3 * 0.15 ** 2 * (bestShare(0.06, 0.15, 3) - bestShare(0.04, 0.15, 3)) ** 2, 0.3, 0.01],
  ["fund A at 2, in %", 8 - 0.5 * 2 * 4, 4, 1e-9],
  ["fund B at 2, in %", 6 - 0.5 * 2 * 1.44, 4.56, 1e-9],
  ["funds are equal at", (2 * 0.02) / (0.2 ** 2 - 0.12 ** 2), 1.56, 0.005],
  ["root: certainty equivalent", ((Math.sqrt(1600) + Math.sqrt(400)) / 2) ** 2, 900, 1e-9],
  ["root: quick discount", 0.5 * (0.5 / 1000) * 600 ** 2, 90, 1e-9],
  ["generous coin, logarithm", Math.exp(2 * Math.log(2)), 4, 1e-9],
  ["generous coin, small bank", 20 + 2 ** 20 * 2 ** -20, 21, 0],
  ["small bet at 0.0009 is accepted", Number(refuse(0.0009, 100, 110) < 1), 1, 0],
  ["small bet at 0.00091 is refused", Number(refuse(0.00091, 100, 110) > 1), 1, 0],
  ["large bet", 0.5 * Math.exp(0.9), 1.23, 0.005],
];
