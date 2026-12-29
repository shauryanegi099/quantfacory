import type { Fact } from "@/lib/lesson-types";
import { normCdf } from "@/lib/quant/normal";
import { american } from "@/lib/quant/trees";
import { distance, FRAMES, melt, SPOTS } from "./maths";

/** Average of a payoff over the lognormal prices at expiry, discounted. Independent of the formula in lib/quant. */
function average(pays: (s: number) => number, S: number, T: number, sigma: number, r: number): number {
  let sum = 0;
  const n = 40_000;
  for (let i = 0; i < n; i++) {
    const z = -9 + (18 * (i + 0.5)) / n;
    sum += pays(S * Math.exp((r - 0.5 * sigma * sigma) * T + sigma * Math.sqrt(T) * z)) * Math.exp(-0.5 * z * z);
  }
  return (Math.exp(-r * T) * sum * (18 / n)) / Math.sqrt(2 * Math.PI);
}
const call = (K: number, S = 100, T = 1, sigma = 0.2, r = 0.05) => average((s) => Math.max(s - K, 0), S, T, sigma, r);
const put = (K: number, S = 100, T = 1, sigma = 0.2, r = 0.05) => average((s) => Math.max(K - s, 0), S, T, sigma, r);
const mean = (list: number[]) => list.reduce((s, v) => s + v, 0) / list.length;
const rooms = [60, 95, 140];
const at70 = SPOTS.indexOf(70);
const anyDay = melt("put", "american", 0.2, 0.05);
const below = (T: number) => normCdf(distance(0.9, 0.2, T) + 0.1 * Math.sqrt(T));

export const facts: Fact[] = [
  ["guess: right-or-duty", call(100), 10.5, 0.05],
  ["guess: option-melts", call(100, 100, 0.25), 4.6, 0.05],
  ["guess: strike-distance", -Math.log(0.9) / (0.2 * Math.sqrt(1 / 52)), 3.8, 0.05],
  ["the right to buy", call(100), 10.45, 0.005],
  ["the duty to buy", 100 - 100 * Math.exp(-0.05), 4.88, 0.005],
  ["the right to sell", put(100), 5.57, 0.005],
  ["right less duty", call(100) - (100 - 100 * Math.exp(-0.05)), 5.57, 0.005],
  ["the right with volatility 40%", call(100, 100, 1, 0.4), 18.02, 0.005],
  ["three months left", call(100, 100, 0.25), 4.61, 0.006],
  ["put for the last day only, share at 70", put(100, 70), 25.56, 0.005],
  ["put for any day, share at 70", anyDay[0][at70], 30, 1e-6],
  ["the lattice against the tree, share at 95", anyDay[0][SPOTS.indexOf(95)], american({ S: 95, K: 100, T: 1, r: 0.05, sigma: 0.2, kind: "put" }), 0.005],
  ["the lattice halfway", anyDay[FRAMES / 2][SPOTS.indexOf(95)], american({ S: 95, K: 100, T: 0.5, r: 0.05, sigma: 0.2, kind: "put" }), 0.005],
  ["room: average price", mean(rooms), 98.33, 0.005],
  ["room: the duty", mean(rooms.map((p) => p - 95)), 3.33, 0.005],
  ["room: the right", mean(rooms.map((p) => Math.max(p - 95, 0))), 15, 1e-9],
  ["room: average paid with the right", mean(rooms.map((p) => Math.min(p, 95))), 83.33, 0.005],
  ["room: narrow prices", mean([90, 95, 110].map((p) => Math.max(p - 95, 0))), 5, 1e-9],
  ["room: narrow prices, the same average", mean([90, 95, 110]), mean(rooms), 1e-9],
  ["strike at the forward price, call", call(100 * Math.exp(0.05)), 7.97, 0.005],
  ["strike at the forward price, put", put(100 * Math.exp(0.05)), 7.97, 0.005],
  ["cheap share, European put", put(40, 36, 1, 0.2, 0.06), 3.84, 0.005],
  ["cheap share, American put", american({ S: 36, K: 40, T: 1, r: 0.06, sigma: 0.2, kind: "put" }), 4.49, 0.005],
  ["distance after a year", -distance(0.9, 0.2, 1), 0.53, 0.005],
  ["distance, volatility 40%, one week", -distance(0.9, 0.4, 1 / 52), 1.9, 0.005],
  ["root of 52", Math.sqrt(52), 7.2, 0.05],
  ["chance below, one year, in percent", 100 * below(1), 33, 0.5],
  ["chance below, one week, in percent", 100 * below(1 / 52), 0.008, 0.0005],
  ["desk: strike 2,000", Math.log(2000 / 1972.25) / (0.15 * Math.sqrt(0.25)), 0.19, 0.005],
  ["desk: strike 1,800", Math.log(1800 / 1972.25) / (0.15 * Math.sqrt(0.25)), -1.22, 0.005],
  ["cash", 50 * 34.6, 1730, 1e-6],
  ["cash less premium", 50 * (34.6 - 22), 630, 1e-6],
  ["share at 108", 8 - call(100), -2.45, 0.005],
  ["value against using it", call(100, 120, 0.25), 21.35, 0.005],
  ["value against using it: difference", call(100, 120, 0.25) - 20, 1.35, 0.005],
  ["problem 1: profit of the call", Math.max(52 - 50, 0) - 3, -1, 1e-9],
  ["problem 2: call 1,950", (0 + 150) / 2, 75, 1e-9],
  ["problem 2: put 1,950", (50 + 0) / 2, 25, 1e-9],
  ["problem 2: wide, call 1,950", (0 + 250) / 2, 125, 1e-9],
  ["problem 2: wide, put 1,950", (150 + 0) / 2, 75, 1e-9],
  ["problem 4: the other plan", 120 - 100 * Math.exp(-0.05 * 0.25), 21.24, 0.005],
  ["quiz: call, final 104, paid 6", Math.max(104 - 100, 0) - 6, -2, 1e-9],
  ["quiz: a month instead of a year", 1 / Math.sqrt(1 / 12), 3.5, 0.05],
];
