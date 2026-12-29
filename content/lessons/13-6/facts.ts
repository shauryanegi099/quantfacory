import type { Fact } from "@/lib/lesson-types";
import { BASE, basket, call, exchange, FOREIGN, growth, naiveCall, plainForward, quantoCall, quantoForward, ratioVol, separate, spread } from "./maths";

const at = (rho: number) => ({ ...BASE, rho });
const D = Math.exp(-0.05);
const put = (price: number) => price - 100 + 100 * D;
const tour = [[0.9, 900], [1.1, 1100]];

export const facts: Fact[] = [
  ["guess: turn-the-cloud", basket(), 11.1, 0.05],
  ["call on the average", basket(), 11.11, 0.005],
  ["half a call on each", separate(), 12.34, 0.005],
  ["first call", call(100, 100, 0.2), 10.45, 0.005],
  ["second call", call(100, 100, 0.3), 14.23, 0.005],
  ["correlation 1", basket(at(1)), 12.32, 0.005],
  ["exchange, reference", exchange(), 10.5243, 5e-5],
  ["volatility of the ratio, percent", 100 * ratioVol(0.2, 0.3, 0.5), 26.5, 0.05],
  ["exchange, correlation 1", exchange(at(1)), 3.99, 0.005],
  ["exchange, correlation -1", exchange(at(-1)), 19.74, 0.005],
  ["exchange, 0.7", exchange(at(0.7)), 8.54, 0.005],
  ["average, 0.7", basket(at(0.7)), 11.61, 0.005],
  ["average, change for 0.1", basket(at(0.6)) - basket(), 0.25, 0.005],
  ["exchange, change for 0.1", exchange(at(0.6)) - exchange(), -0.94, 0.005],
  ["spread of 10", spread(10), 6.8, 0.005],
  ["spread of 10, change for 0.1", spread(10, at(0.6)) - spread(10), -0.85, 0.005],
  ["3,000 rights to exchange, loss", 3000 * (10.52 - 8.54), 5_940, 1e-6],
  ["cost of 3,000 rights", 3000 * 10.52, 31_560, 1e-6],
  ["call on the average, gain on 2,840", 2840 * (11.61 - 11.11), 1_420, 1e-6],
  ["cost of 2,840 calls on the average", 2840 * 11.11, 31_552, 1],
  ["put on the average", put(basket()), 6.24, 0.005],
  ["tour, average amount times average rate", 1000 * 1, 1000, 0],
  ["tour, average cost", tour.reduce((a, [x, n]) => a + (x * n) / 2, 0), 1010, 1e-9],
  ["tour, good season", 900 * 0.1, 90, 1e-9],
  ["tour, bad season", 1100 * 0.1, 110, 1e-9],
  ["growth of the quanto, percent", 100 * growth(), 4, 1e-9],
  ["correction, percent", -100 * FOREIGN.rho * FOREIGN.sS * FOREIGN.sX, 1, 1e-9],
  ["quanto forward", quantoForward(), 104.08, 0.005],
  ["forward abroad", plainForward(), 103.05, 0.005],
  ["call at the fixed rate", quantoCall(100), 9.83, 0.005],
  ["call without the correction", naiveCall(100), 9.23, 0.005],
  ["sold at 103.80, believed gain", 10_000 * (103.8 - 103.05), 7_500, 1e-6],
  ["sold at 103.80, loss", 10_000 * (104.08 - 103.8), 2_800, 1e-6],
  ["leak with 0.6 and 20%, percent", 100 * 0.6 * 0.2 * 0.2, 2.4, 1e-9],
  ["weight at 0.9", Math.exp(0.02) / 0.9, 1.13, 0.005],
  ["weight at 1.2", Math.exp(0.02) / 1.2, 0.85, 0.005],
  ["problem 2, ratio", 100 * ratioVol(0.25, 0.15, 0.6), 20, 1e-9],
  ["problem 2, price", exchange({ ...BASE, S1: 50, S2: 50, s1: 0.25, s2: 0.15, rho: 0.6 }), 3.98, 0.005],
  ["problem 2, equal shares at 0.6", 100 * ratioVol(0.15, 0.15, 0.6), 13.4, 0.05],
  ["problem 4, growth", 100 * (0.01 - 0.4 * 0.25 * 0.12), -0.2, 1e-9],
];
