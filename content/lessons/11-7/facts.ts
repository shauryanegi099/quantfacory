import type { Fact } from "@/lib/lesson-types";
import { normCdf } from "@/lib/quant/normal";
import { count, game, ratioVol, swap } from "./maths";

/** Average over a grid of two independent normal numbers. Growth rates and prices by hand, without the closed formula. */
function grid(pay: (a: number, b: number) => number, { r = 0.05, va = 0.2, vb = 0.3, rho = 0.5, T = 1, unit = "money", n = 700 } = {}) {
  const [ga, gb] = unit === "money" ? [r, r] : [r + rho * va * vb, r + vb * vb];
  const h = 16 / n;
  let sum = 0;
  for (let i = 0; i < n; i++) {
    const x = -8 + (i + 0.5) * h;
    const a = 100 * Math.exp((ga - va * va / 2) * T + va * Math.sqrt(T) * x);
    for (let j = 0; j < n; j++) {
      const y = -8 + (j + 0.5) * h;
      const b = 100 * Math.exp((gb - vb * vb / 2) * T + vb * Math.sqrt(T) * (rho * x + Math.sqrt(1 - rho * rho) * y));
      sum += (Math.exp(-(x * x + y * y) / 2) / (2 * Math.PI)) * h * h * (unit === "money" ? Math.exp(-r * T) * pay(a, b) : (100 * pay(a, b)) / b);
    }
  }
  return sum;
}
const right = (a: number, b: number) => Math.max(a - b, 0);
const above = (unit: string) => grid((a, b) => (a > b ? (unit === "money" ? Math.exp(0.05) : b / 100) : 0), { unit });
/** Ordinary call by an average over a grid. */
const call = (vol: number, r: number, S = 100, K = 100) => {
  let sum = 0;
  for (let i = 0; i < 40000; i++) {
    const x = -8 + (i + 0.5) * 4e-4;
    sum += (Math.exp(-(x * x) / 2) / Math.sqrt(2 * Math.PI)) * 4e-4 * Math.max(S * Math.exp(r - vol * vol / 2 + vol * x) - K, 0);
  }
  return Math.exp(-r) * sum;
};
const end = (unit: "money" | "B", weights: "money" | "B") => game(unit, weights, 0.5, 6).average[60];
const seen = count(0.05, 0.5, 67);
const dear = count(0.15, 0.5, 67);

export const facts: Fact[] = [
  ["guess: fair-in-which-unit", Math.exp(3 * (0.3 ** 2 - 0.5 * 0.2 * 0.3)), 1.2, 0.005],
  ["animation: A in B, weights of money", end("B", "money"), 1.2, 0.02],
  ["animation: A in B, weights of B", end("B", "B"), 1, 0.01],
  ["animation: A in money, weights of B", end("money", "B"), Math.exp(0.09), 0.02],
  ["walk: average speed", 12 / (6 / 2 + 6 / 6), 3, 1e-9],
  ["walk: new weight of the hill", (0.5 * 0.5) / (0.5 * 0.5 + 0.5 / 6), 0.75, 1e-9],
  ["guess: volatility-triangle", 100 * Math.hypot(0.3 - 0.2 * 0.5, 0.2 * Math.sqrt(0.75)), 26.5, 0.05],
  ["ratio volatility, uncorrelated", 100 * ratioVol(0), 36.1, 0.05],
  ["swap, counted in money", grid(right), 10.52, 0.01],
  ["swap, counted in B", grid(right, { unit: "B" }), 10.52, 0.01],
  ["swap, closed formula", swap(0.5), 10.52, 0.005],
  ["swap at 15% interest", grid(right, { r: 0.15 }), 10.52, 0.01],
  ["swap, correlation 0", grid(right, { rho: 0 }), 14.31, 0.01],
  ["swap, correlation 0.9", grid(right, { rho: 0.9 }), 5.91, 0.01],
  ["swap, correlation -1", swap(-0.99999), 19.7, 0.05],
  ["swap, correlation 1", swap(1), 4, 0.05],
  ["swap, correlation 0.3", grid(right, { rho: 0.3 }), 12.18, 0.01],
  ["swap, correlation 0.7", grid(right, { rho: 0.7 }), 8.54, 0.01],
  ["swap, A at 15%", grid(right, { va: 0.15 }), 10.34, 0.01],
  ["swap, A at 25%", grid(right, { va: 0.25 }), 11.07, 0.01],
  ["shortest gap with B at 30% and a correlation of 0.5: volatility of A", 100 * [...Array(301).keys()].map((i) => i / 1000).reduce((a, b) => (ratioVol(0.5, b) < ratioVol(0.5, a) ? b : a)), 15, 0.05],
  ["swap, true second year", grid(right, { rho: 0.2 }), 12.93, 0.01],
  ["ratio volatility, first year", 100 * ratioVol(0.8), 18.4, 0.05],
  ["ratio volatility, second year", 100 * ratioVol(0.2), 32.6, 0.05],
  ["better of two", grid(Math.max, { unit: "B" }), 110.52, 0.01],
  ["chance, weights of money", above("money"), 0.54, 0.005],
  ["chance, weights of B", above("B"), 0.45, 0.005],
  ["N(d2)", normCdf(-ratioVol(0.5) / 2), 0.45, 0.005],
  ["N(d1)", normCdf(ratioVol(0.5) / 2), 0.55, 0.005],
  ["wrong use of the call formula", call(ratioVol(0.5), 0.05), 12.89, 0.005],
  ["hedge is the price", 100 * normCdf(ratioVol(0.5) / 2) - 100 * normCdf(-ratioVol(0.5) / 2), 10.52, 0.005],
  ["A pays 3%", grid((a, b) => Math.max(a * Math.exp(-0.03) - b, 0)), 8.96, 0.01],
  ["B pays 3%", grid((a, b) => Math.max(a - b * Math.exp(-0.03), 0)), 11.91, 0.01],
  ["quick estimate", 0.4 * ratioVol(0.5) * 100, 10.6, 0.05],
  ["problem 2: volatility", 100 * Math.sqrt(2 * 0.0625 * 0.2), 15.8, 0.05],
  ["problem 2: price", grid(right, { va: 0.25, vb: 0.25, rho: 0.8, r: 0.08 }), 6.3, 0.01],
  ["problem 3: price", 0.5 * (98 + 184), 141, 1e-9],
  ["problem 3: naive", 0.95 * 150, 142.5, 1e-9],
  ["problem 3: average with new weights", (0.5 * 0.98 * 100 + 0.5 * 0.92 * 200) / 0.95, 148.42, 0.005],
  ["problem 4: 100 in money", grid(() => 100, { unit: "B" }), 95.12, 0.01],
  ["problem 6a", grid((_, b) => (b * b) / 100), 115.03, 0.02],
  ["problem 6b", grid((a, b) => (a * b) / 100), 108.33, 0.02],
  ["problem 6b, uncorrelated", grid((a, b) => (a * b) / 100, { rho: 0 }), 105.13, 0.02],
  ["animation: counted in money", seen.money.running[999], 10.52, 0.12],
  ["animation: counted in B", seen.shares.running[999], 10.52, 0.12],
  ["animation: interest changes nothing", dear.money.running[999] - seen.money.running[999], 0, 1e-9],
  ["animation: nor for B", dear.shares.running[999] - seen.shares.running[999], 0, 1e-9],
];
