import type { Fact } from "@/lib/lesson-types";
import { heston76 } from "@/lib/quant/heston";
import { merton76 } from "@/lib/quant/jumps";
import { black76 } from "@/lib/quant/options";
import { averageVariance, futures, jumpVol, price, SHARE, smileOf, tilt, TWIN, vol } from "./maths";

const trip = (outcomes: number[], late: boolean) => outcomes.reduce((s, x) => s + Math.max((late ? -x : x) - 8, 0), 0) / outcomes.length;
const c = Math.sqrt(20);
const steady = [4 + c, 4 - c, -4 + c, -4 - c];
const moods = [10, -2, 6, 2, 2, -10, -2, -6];
const linked = [6, 2, 2, -10];
const square = (outcomes: number[]) => outcomes.reduce((s, x) => s + x * x, 0) / outcomes.length;

const usual = { ...SHARE, theta: 0.09 };
const call = (F: number, v0: number) => heston76(F, 100, 0.25, 1, "call", { ...SHARE, v0 });
const delta = (call(100.01, 0.04) - call(99.99, 0.04)) / 0.02;
const perVariance = (call(100, 0.0401) - call(100, 0.0399)) / 0.0002;
const jumpPut = (days: number) => merton76(100, 90, days / 365, 1, "put", { sigma: 0.2, jumpRate: 0.5, jumpMean: -0.1, jumpStd: 0.15 });

const end = futures(1, 60000, 0.25, 1, 60, SHARE);
const averageVol = (keep: (x: number) => boolean) => {
  const chosen = end.v[1].filter((_, i) => keep(end.x[1][i]));
  return (100 * chosen.reduce((s, v) => s + Math.sqrt(v), 0)) / chosen.length;
};
const easy = { v0: 0.0225, kappa: 3, theta: 0.04, volOfVol: 0.4, rho: -0.5 };
const medium = { v0: 0.09, kappa: 3, theta: 0.04, volOfVol: 0.4, rho: -0.5 };

export const facts: Fact[] = [
  ["guess: cloud-that-leans", price(90, 0.25) / price(110, 0.25), 2.9, 0.05],
  ["guess: five-knobs", 100 * vol(100, 1, usual), 24, 0.05],
  ["guess: twins-for-three-months", 100 * vol(90, 7 / 365, TWIN), 25.3, 0.05],
  ["trip: more than 8 late, steady", trip(steady, true), 0.12, 0.005],
  ["trip: more than 8 late, moods", trip(moods, true), 0.25, 1e-9],
  ["trip: more than 8 late, linked", trip(linked, true), 0.5, 1e-9],
  ["trip: more than 8 early, linked", trip(linked, false), 0, 1e-9],
  ["trip: mean square, steady", square(steady), 36, 1e-9],
  ["trip: mean square, moods", square(moods), 36, 1e-9],
  ["trip: mean square, linked", square(linked), 36, 1e-9],
  ["slope at the forward, one week", (vol(100.2, 7 / 365) - vol(99.8, 7 / 365)) / Math.log(100.2 / 99.8), -0.525, 0.001],
  ["slope at the forward, three months", (vol(100.2, 0.25) - vol(99.8, 0.25)) / Math.log(100.2 / 99.8), -0.47, 0.005],
  ["put 90, three months", price(90, 0.25), 1.07, 0.005],
  ["call 110, three months", price(110, 0.25), 0.37, 0.005],
  ["put 90, fixed volatility", black76(100, 90, 0.25, 0.2, 1, "put"), 0.71, 0.005],
  ["call 110, fixed volatility", black76(100, 110, 0.25, 0.2, 1, "call"), 0.95, 0.005],
  ["put 90, correlation +0.7", price(90, 0.25, { ...SHARE, rho: 0.7 }), 0.27, 0.005],
  ["call 110, correlation +0.7", price(110, 0.25, { ...SHARE, rho: 0.7 }), 1.39, 0.005],
  ["average volatility after a fall of over 5%", averageVol((x) => x < Math.log(0.95)), 28, 0.4],
  ["average volatility after a rise of over 5%", averageVol((x) => x > Math.log(1.05)), 9.8, 0.4],
  ["root of the average variance over a year", 100 * Math.sqrt(averageVariance(1, usual)), 26.2, 0.06],
  ["at the forward, one year, speed 6", 100 * vol(100, 1, { ...usual, kappa: 6 }), 27.8, 0.05],
  ["at the forward, one month", 100 * vol(100, 30 / 365, usual), 20.4, 0.05],
  ["at the forward, one month, speed 6", 100 * vol(100, 30 / 365, { ...usual, kappa: 6 }), 22.1, 0.05],
  ["at the forward, one year, correlation +0.7", 100 * vol(100, 1, { ...usual, rho: 0.7 }), 25.3, 0.05],
  ["the quick smile agrees with the library", smileOf(Float64Array.from([90, 100]), 0.25, SHARE)[0], 100 * vol(90, 0.25), 0.001],
  ["twins, strike 90, three months, difference in points", 100 * Math.abs(vol(90, 91 / 365, TWIN) - jumpVol(90, 91 / 365)), 0.2, 0.05],
  ["strike 90, one week, jumps", 100 * jumpVol(90, 7 / 365), 38.5, 0.05],
  ["luck 1.8: strike 90, one week", 100 * vol(90, 7 / 365, { ...TWIN, volOfVol: 1.8 }), 30.1, 0.05],
  ["one-week put on 10,000 shares, no jumps", 10000 * price(90, 7 / 365, TWIN), 12.6, 0.05],
  ["one-week put on 10,000 shares, jumps", 10000 * jumpPut(7), 458, 0.5],
  ["three-month put on 10,000 shares, no jumps", 10000 * price(90, 91 / 365, TWIN), 12077, 3],
  ["three-month put on 10,000 shares, jumps", 10000 * jumpPut(91), 11839, 3],
  ["delta of the call", delta, 0.61, 0.005],
  ["change of the call per unit of variance", perVariance, 40.5, 0.05],
  ["variance that comes with the share, per 1", (SHARE.rho * SHARE.volOfVol) / 100, -0.0042, 1e-9],
  ["shares that leave the least risk", delta + ((SHARE.rho * SHARE.volOfVol) / 100) * perVariance, 0.44, 0.005],
  ["root of 1 - 0.49", Math.sqrt(0.51), 0.71, 0.005],
  ["tilt near expiry", tilt(), -0.525, 1e-9],
  ["put 90 with correlation -0.3", price(90, 0.25, { ...SHARE, rho: -0.3 }), 0.89, 0.005],
  ["Feller, left side", 2 * SHARE.kappa * SHARE.theta, 0.16, 1e-9],
  ["Feller, right side", SHARE.volOfVol ** 2, 0.36, 1e-9],
  ["one-year call of the check", heston76(100 * Math.exp(0.05), 100, 1, Math.exp(-0.05), "call", { ...SHARE, volOfVol: 0.3 }), 10.3942, 0.00005],
  ["one-year put of the repairs", price(90, 1), 3.6788, 0.00005],
  ["problem 1, volatility after the fall", 100 * Math.sqrt(0.0225 + 0.5 * 0.4 * 0.02), 16.3, 0.05],
  ["problem 1, tilt", tilt(easy), -0.333, 0.0005],
  ["problem 1, ten percent lower, points", 100 * Math.log(0.9) * tilt(easy), 3.5, 0.05],
  ["problem 1, exact difference, points", 100 * (vol(90, 7 / 365, easy) - vol(100, 7 / 365, easy)), 3.5, 0.05],
  ["problem 2, one month", 100 * Math.sqrt(averageVariance(1 / 12, medium)), 29, 0.05],
  ["problem 2, one year", 100 * Math.sqrt(averageVariance(1, medium)), 23.6, 0.05],
  ["problem 2, the true usual level", (averageVariance(1, medium) - 0.09 * ((1 - Math.exp(-1.5)) / 1.5)) / (1 - (1 - Math.exp(-1.5)) / 1.5), 0.019, 0.0005],
  ["problem 2, implied, one month", 100 * vol(100, 1 / 12, medium), 28.8, 0.05],
  ["problem 2, implied, one year", 100 * vol(100, 1, medium), 22.8, 0.05],
];
