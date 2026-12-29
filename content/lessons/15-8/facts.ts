import type { Fact } from "@/lib/lesson-types";
import { heston76 } from "@/lib/quant/heston";
import { merton76 } from "@/lib/quant/jumps";
import { damped, exactCall, exactPut, explosion, largestPower, payoffs, payoffSpread, phi, putByWaves, SHARE } from "./maths";

const T = 0.25;
const put = exactPut(90, T);
const up = { ...SHARE, rho: 0.7 };
const enough = (half: number) => putByWaves(90, T, half, 256).reduce((last, x, i) => (Math.abs(x - put) > 0.001 ? i + 2 : last), 0);
const error = (half: number, n: number) => putByWaves(90, T, half, n)[n - 1] - put;
const quarter = (j: number) => (4 / (j * Math.PI)) * Math.sin((j * Math.PI) / 4);
const spread = payoffSpread(90, T);
/** Waves of a normal density with standard deviation 0.2 between -1 and 1, at the top. */
const bell = (n: number) => {
  let sum = 0.5;
  for (let j = 1; j <= n; j++) sum += Math.exp(-0.02 * ((j * Math.PI) / 2) ** 2) * Math.cos((j * Math.PI) / 2) ** 2;
  return sum;
};
/** The put from a damped integral with alpha = -1/2, the way of problem 5. */
const half = damped(90, T, -0.5, SHARE, 400, 20000);

/** The jumping share of lesson 14.9: how much of the put 20% below is lost, in %, with walls from the variance alone or with c4 too. */
const JUMPS = { sigma: 0.2, jumpRate: 0.5, jumpMean: -0.1, jumpStd: 0.15 };
const lost = (days: number, withFourth: boolean) => {
  const { sigma, jumpRate: l, jumpMean: m, jumpStd: s } = JUMPS;
  const T = days / 365;
  const drift = (-sigma * sigma) / 2 - l * (Math.exp(m + s * s / 2) - 1);
  const c2 = T * (sigma ** 2 + l * (m * m + s * s));
  const c4 = T * l * (m ** 4 + 6 * m * m * s * s + 3 * s ** 4);
  const half = withFourth ? 10 * Math.sqrt(c2 + Math.sqrt(c4)) : 12 * Math.sqrt(c2);
  const a = T * (drift + l * m) - half;
  const b = a + 2 * half;
  const sum = payoffs(a, b, 2048, 80).reduce((total, V, j) => {
    const u = (j * Math.PI) / (b - a);
    const hit = l * Math.exp((-s * s * u * u) / 2);
    const size = Math.exp(T * ((-sigma * sigma * u * u) / 2 + hit * Math.cos(u * m) - l));
    return total + ((j ? 2 : 1) / (b - a)) * size * Math.cos(T * (u * drift + hit * Math.sin(u * m)) - u * a) * V;
  }, 0);
  return 100 * (1 - sum / merton76(100, 80, T, 1, "put", JUMPS));
};
const twoDays = (reach: number) => damped(90, 2 / 365, 1.5, SHARE, reach, 100 * reach) - 10;

export const facts: Fact[] = [
  ["guess: density-in-a-tub", (100 * error(3, 64)) / put, -18, 0.5],
  ["guess: damped-price", exactCall(0.0001, 1, up) / 100, 1, 0.001],
  ["guess: two-roads-one-price", enough(14), 51, 0.5],
  ["tub: first wave in the left quarter", 6 * quarter(1), 5.4, 0.05],
  ["tub: second wave", 3 * quarter(2), 1.9, 0.05],
  ["tub: third wave", 1 * quarter(3), 0.3, 0.005],
  ["tub: mean depth in the left quarter", 30 + 6 * quarter(1) + 3 * quarter(2) + quarter(3), 37.6, 0.05],
  ["tub: share of the water, %", (100 * (30 + 6 * quarter(1) + 3 * quarter(2) + quarter(3))) / 120, 31.3, 0.05],
  ["put 90, three months", put, 1.070253, 0.000001],
  ["error with walls at 12 and 64 waves, %", (100 * error(12, 64)) / put, -0.01, 0.005],
  ["error with walls at 12 and 128 waves", error(12, 128) * 1e6, -1, 0.1],
  ["error with walls at 40 and 64 waves, %", (100 * error(40, 64)) / put, -0.77, 0.005],
  ["error with walls at 4", error(4, 256), -0.057, 0.0005],
  ["waves enough, walls at 12", enough(12), 43, 0.5],
  ["spread of one payoff", spread, 3.65, 0.01],
  ["futures for 0.001, millions", (spread / 0.001) ** 2 / 1e6, 13, 0.5],
  ["call 110, one year, correlation 0.7", exactCall(110, 1, up), 4.69, 0.005],
  ["by the integral, alpha 1.5", damped(110, 1, 1.5, up), 4.69, 0.005],
  ["by the integral, alpha 4", damped(110, 1, 4, up), 4.69, 0.005],
  ["by the integral, alpha 5", damped(110, 1, 5, up), 0.79, 0.005],
  ["by the integral, alpha 6", damped(110, 1, 6, up), 0.56, 0.005],
  ["largest finite power, correlation 0.7", largestPower(1, up), 5.46, 0.005],
  ["largest finite power, correlation -0.7", largestPower(1), 20, 0.05],
  ["the fifth power is finite after a year", explosion(5, up) > 1 ? 1 : 0, 1, 1e-9],
  ["rare jumps, one week, walls from the variance, % lost", lost(7, false), 16, 0.5],
  ["rare jumps, two days, walls from the variance, % lost", lost(2, false), 100, 0.01],
  ["rare jumps, one week, walls with c4, % lost", lost(7, true), 0.01, 0.005],
  ["rare jumps, two days, walls with c4, % lost", lost(2, true), 0.4, 0.05],
  ["put 90, two days, integral to 200", twoDays(200), -0.00004, 0.000005],
  ["put 90, two days, integral to 2,000, times 1e9", 1e9 * twoDays(2000), 1.5, 0.05],
  ["average price over forward price", phi(0, 1, T)[0], 1, 1e-12],
  ["one-year call of the check", heston76(100 * Math.exp(0.05), 100, 1, Math.exp(-0.05), "call", { ...SHARE, volOfVol: 0.3 }), 10.3942, 0.00005],
  ["mispricing against 4.50, %", 100 * (exactCall(110, 1, up) / 4.5 - 1), 4, 0.5],
  ["values for 200 quotes", 5 * 128, 640, 1e-9],
  ["problem 1, second wave", -Math.exp(-0.02 * Math.PI ** 2), -0.821, 0.0005],
  ["problem 1, top with waves 0 to 2", bell(2), 1.321, 0.0005],
  ["problem 1, top with waves 0 to 6", bell(6), 1.944, 0.0005],
  ["problem 1, exact top", 1 / (0.2 * Math.sqrt(2 * Math.PI)), 1.995, 0.0005],
  ["problem 2, waves", (1.2 * 60) / Math.PI, 22.9, 0.05],
  ["problem 5, alpha -1/2 gives call minus forward price", half, exactPut(90, T) + 10 - 100, 0.001],
];
