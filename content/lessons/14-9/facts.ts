import type { Fact } from "@/lib/lesson-types";
import { merton76 } from "@/lib/quant/jumps";
import { normCdf } from "@/lib/quant/normal";
import { black76 } from "@/lib/quant/options";
import { calmVol, fadeSlope, far, farCalm, oneJump, relative, SHARE, vol } from "./maths";

const D = 365;
const k = relative(SHARE);
const drift = (n: number) => 2 * normCdf(-30 / (2 * Math.sqrt(n)));
const cat = (n: number) => 1 - Math.exp(-n / 200);
const chance80 = (far(80.01, 7 / D) - far(79.99, 7 / D)) / 0.02;
const tail = (K: number, days: number) => 0.5 + Math.log(K / 100) ** 2 / (2 * calmVol(SHARE) ** 2 * (days / D));
const change = (K: number, days: number, over: Partial<typeof SHARE>) => 100 * (far(K, days / D, { ...SHARE, ...over }) / far(K, days / D) - 1);
const slopeOfSmile = (days: number) => (vol(100.2, days / D) - vol(99.8, days / D)) / Math.log(100.2 / 99.8);

export const facts: Fact[] = [
  ["guess: thrown-ones-stay", (100 * far(80, 7 / D)) / far(80, 28 / D), 22, 0.5],
  ["guess: sheet-curls-up", 100 * vol(90, 7 / D), 38.5, 0.05],
  ["guess: two-ways-to-fade", fadeSlope((T) => 0.65 * T, 0.1), 0, 1e-6],
  ["question: week 1", 100 * far(80, 7 / D), 1.3, 0.005],
  ["question: week 2", 100 * far(80, 14 / D), 2.7, 0.01],
  ["question: week 3", 100 * far(80, 21 / D), 4.2, 0.02],
  ["question: week 4", 100 * far(80, 28 / D), 5.8, 0.04],
  ["vase drifts off in a week, per 100 million", 1e8 * drift(7), 1.4, 0.05],
  ["vase drifts off in 30 days, %", 100 * drift(30), 0.6, 0.05],
  ["vase drifts off in 100 days, %", 100 * drift(100), 13.4, 0.05],
  ["cat, 1 day, %", 100 * cat(1), 0.5, 0.005],
  ["cat, 7 days, %", 100 * cat(7), 3.4, 0.05],
  ["cat, 30 days, %", 100 * cat(30), 13.9, 0.05],
  ["cat, 100 days, %", 100 * cat(100), 39.3, 0.05],
  ["fee, one day", 200 * cat(1), 1, 0.005],
  ["fee, seven days", 200 * cat(7), 6.88, 0.005],
  ["average relative jump, %", 100 * k, -8.5, 0.05],
  ["drift between jumps, %", 100 * (0.05 - 0.5 * k), 9.2, 0.05],
  ["volatility with the same variance", 100 * calmVol(SHARE), 23.7, 0.05],
  ["typical week, %", 100 * calmVol(SHARE) * Math.sqrt(7 / D), 3.3, 0.05],
  ["call, one year", merton76(100 * Math.exp(0.05), 100, 1, Math.exp(-0.05), "call", { sigma: 0.2, jumpRate: 0.5, jumpMean: -0.1, jumpStd: 0.15 }), 11.6617, 0.00005],
  ["put 90, 30 days, as in the past", far(90, 30 / D), 0.262, 0.0005],
  ["put 90, 30 days, twice as often", far(90, 30 / D, { ...SHARE, rate: 1 }), 0.447, 0.0005],
  ["put 90, 30 days, twice as deep", far(90, 30 / D, { ...SHARE, m: -0.2 }), 0.441, 0.0005],
  ["reward for jumps, %", 100 * (0.5 * k - 1 * k), 4.2, 0.05],
  ["reward for small moves, %", 100 * (0.05 + 0.5 * k), 0.8, 0.05],
  ["theta if jumps are not rewarded", 0.05 / 0.2, 0.25, 1e-9],
  ["limit of price / years at 80", SHARE.rate * oneJump(80), 0.648, 0.0005],
  ["fit: rate from the limit, strike 97, one week, true rate 1", (far(97, 7 / D, { ...SHARE, rate: 1 }) * D) / 7 / oneJump(97), 2, 0.1],
  ["fit: rate from the limit, strike 80, one week, true rate 1", (far(80, 7 / D, { ...SHARE, rate: 1 }) * D) / 7 / oneJump(80), 1.04, 0.01],
  ["slope with jumps, 80, one week", fadeSlope((T) => far(80, T), 7 / D), 0.04, 0.005],
  ["slope without jumps, 80, one week", fadeSlope((T) => farCalm(80, T), 7 / D), 24, 0.5],
  ["slope without jumps, 80, two days", fadeSlope((T) => farCalm(80, T), 2 / D), 81, 0.5],
  ["rule of thumb, 80, one week", tail(80, 7), 23.6, 0.05],
  ["exact, 80, one week", fadeSlope((T) => farCalm(80, T), 7 / D), 23.5, 0.05],
  ["slope with jumps, 97, one week", fadeSlope((T) => far(97, T), 7 / D), 0.38, 0.005],
  ["slope without jumps, 97, one week", fadeSlope((T) => farCalm(97, T), 7 / D), 0.36, 0.005],
  ["95: left with jumps, %", (100 * far(95, 7 / D)) / far(95, 28 / D), 14, 0.5],
  ["95: left without jumps, %", (100 * farCalm(95, 7 / D)) / farCalm(95, 28 / D), 10, 0.5],
  ["80: left without jumps, times a million", (1e6 * farCalm(80, 7 / D)) / farCalm(80, 28 / D), 0, 1],
  ["vol at the forward, one week", 100 * vol(100, 7 / D), 21, 0.05],
  ["vol at 90, one year", 100 * vol(90, 1), 23.5, 0.05],
  ["contract on 10,000 shares, 80, one week", 10000 * far(80, 7 / D), 130, 0.5],
  ["one week in how many", 1 / chance80, 499, 1],
  ["paid in such a week, thousands", (10 * far(80, 7 / D)) / chance80, 65, 0.5],
  ["sell 100,000 puts", 100000 * (0.447 - 0.262), 18500, 1e-6],
  ["loss after a fall to 70", 100000 * 20, 2000000, 1e-6],
  ["sensitivity: put 80, rate", change(80, 7, { rate: 0.625 }), 25, 0.1],
  ["sensitivity: put 80, spread", change(80, 7, { sd: 0.1875 }), 59, 0.5],
  ["sensitivity: call one year, volatility", change(100, 365, { sigma: 0.25 }), 20, 0.6],
  ["slope of the smile, limit", (SHARE.rate * k) / SHARE.sigma, -0.21, 0.005],
  ["slope of the smile, one day", slopeOfSmile(1), -0.2, 0.005],
  ["slope of the smile, 30 days", slopeOfSmile(30), -0.14, 0.005],
  ["problem 1, k", 100 * (Math.exp(-0.03) - 1), -2.96, 0.005],
  ["problem 1, drift", 100 * (0.05 - 4 * (Math.exp(-0.03) - 1)), 16.8, 0.05],
  ["problem 1, no jump in a year, %", 100 * Math.exp(-4), 1.8, 0.05],
  ["problem 2, B, week 4", 100 * black76(100, 80, 28 / D, 0.36, 1, "put"), 3.91, 0.005],
  ["problem 2, B, week 3", 100 * black76(100, 80, 21 / D, 0.36, 1, "put"), 1.19, 0.005],
  ["problem 2, B, week 2", 100 * black76(100, 80, 14 / D, 0.36, 1, "put"), 0.13, 0.005],
  ["problem 2, B, week 1", 100 * black76(100, 80, 7 / D, 0.36, 1, "put"), 0.0003, 0.00005],
  ["problem 2, factor A", 5.8 / 1.3, 4.5, 0.05],
  ["problem 2, slope A", Math.log(2.7 / 1.3) / Math.log(2) - 1, 0.05, 0.005],
  ["problem 2, rate times payoff", (0.013 * 365) / 7, 0.68, 0.005],
  ["problem 2, jumps a year if they fall by 30", ((0.013 * 365) / 7) / 10, 0.07, 0.005],
];
