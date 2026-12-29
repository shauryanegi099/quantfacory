import type { Fact } from "@/lib/lesson-types";
import { EXPIRIES, flat, forwardRun, fromQuotes, impliedAt, local, shortImplied } from "./maths";

const [m3, m6, y1] = forwardRun(local, [0.25, 0.5, 1]);
const quotes = forwardRun(local, EXPIRIES);
const start = (years: number, spot = 100) => forwardRun((t, K) => local(t, (K * spot) / 100), [0.25], years)[0];
const collar = (c: ArrayLike<number>) => c[90] - 10 - c[110];
const nextYear = start(1);
const slope = (c: ArrayLike<number>) => 100 * (impliedAt(c[90], 90, 0.25) - impliedAt(c[110], 110, 0.25));

/** The collar with strikes at 90% and 110% of the price in a year, averaged over that price. */
function laterCollar() {
  let [sum, mass] = [0, 0];
  for (let S = 60; S <= 160; S += 4) {
    const p = y1[S - 1] - 2 * y1[S] + y1[S + 1];
    sum += (p * collar(start(1, S)) * S) / 100;
    mass += p;
  }
  return sum / mass;
}
/** Two worlds: 10% or 30% for ever, by a coin. */
const coin = (T: number, K = 100) => (flat(K, 0.1, T) + flat(K, 0.3, T)) / 2;
function placeOfCoin(t: number, K: number) {
  const far = [0.1, 0.3].map((s) => (Math.log(K / 100) + (s * s * t) / 2) / (s * Math.sqrt(t)));
  const wild = 1 / (1 + 3 * Math.exp((far[1] ** 2 - far[0] ** 2) / 2));
  return Math.sqrt(0.01 * (1 - wild) + 0.09 * wild);
}
/** Strikes from 80 to 120: how many have no volatility, and the typical error of the others in points. */
function ticks(gap: number, tick: number) {
  let [n, lost, sum] = [0, 0, 0];
  for (let K = 80; K <= 120; K += gap) {
    const v = fromQuotes(quotes, K, gap, tick).variance;
    n++;
    if (v > 0) sum += (Math.sqrt(v) - local(0.5, K)) ** 2;
    else lost++;
  }
  return { n, lost, miss: 100 * Math.sqrt(sum / (n - lost)) };
}
const noise = (gap: number) => (100 * Math.sqrt(6) * (0.05 / Math.sqrt(12))) / fromQuotes(quotes, 100, gap, 0).butterfly;
const byHand = (middle: number) => 100 * Math.sqrt((2 * (6.07 - 5.14) * 6) / (10_000 * ((8.5 - 2 * middle + 3.45) / 25)));

export const facts: Fact[] = [
  ["guess: average-on-the-way-down", 100 * (0.2 + 0.5 * 0.1), 25, 1e-9],
  ["quote for a strike 10% lower, percent", 100 * shortImplied(100 * Math.exp(-0.1), 0.2, -0.5), 22.4, 0.05],
  ["watch at 11 km, true average in seconds", 3330 / 11, 302.7, 0.05],
  ["watch at 12 km, true average in seconds", 3660 / 12, 305, 1e-9],
  ["kilometre 11 from the watch", 11 * 305 - 3000, 355, 1e-9],
  ["kilometre 12 from the watch", 12 * 305 - 11 * 305, 305, 1e-9],
  ["place 90 today, percent", 100 * local(0, 90), 26.1, 0.05],
  ["place 90 in a year, percent", 100 * local(1, 90), 21.5, 0.05],
  ["place 80 today, percent", 100 * local(0, 80), 30, 0.05],
  ["place 120 today, percent", 100 * local(0, 120), 11, 0.05],
  ["call for half a year", m6[100], 5.62, 0.01],
  ["the same with 20%", flat(100, 0.2, 0.5), 5.63, 0.01],
  ["sold at 2.50, believed gain", 10_000 * (2.5 - 2.22), 2_800, 1e-6],
  ["sold at 2.50, loss", 10_000 * (2.8 - 2.5), 3_000, 1e-6],
  ["a quarter more, percent", 100 * (2.8 / 2.22 - 1), 26, 0.5],
  ["put less call today", collar(m3), 0.136, 0.001],
  ["put less call in a year", collar(nextYear), -0.085, 0.001],
  ["the package that begins in a year", laterCollar(), -0.09, 0.005],
  ["the package, believed gain", 100_000 * 0.09, 9_000, 1e-6],
  ["the package, loss", 100_000 * 0.14, 14_000, 1e-6],
  ["put 90 today", m3[90] - 10, 0.89, 0.001],
  ["put 90 in a year", nextYear[90] - 10, 0.785, 0.001],
  ["slope of the smile today, points", slope(m3), 3.1, 0.05],
  ["slope in a year, points", slope(nextYear), 1.3, 0.05],
  ["slope in two years over today", slope(start(2)) / slope(m3), 1 / 3, 0.03],
  ["coin, call today for a year", coin(1), 7.956, 0.001],
  ["place, call in a year", forwardRun(placeOfCoin, [0.25], 1, 9000)[0][100], 3.48, 0.01],
  ["coin, calm", flat(100, 0.1, 0.25), 1.99, 0.006],
  ["coin, wild", flat(100, 0.3, 0.25), 5.98, 0.006],
  ["strikes without a volatility", ticks(1, 0.05).lost, 22, 0],
  ["strikes in all", ticks(1, 0.05).n, 41, 0],
  ["typical error, one apart", ticks(1, 0.05).miss, 8, 0.4],
  ["typical error, five apart", ticks(5, 0.05).miss, 0.65, 0.1],
  ["noise over butterfly, one apart", noise(1), 126, 1],
  ["noise over butterfly, five apart", noise(5), 5, 0.2],
  ["butterfly at 90, one apart", fromQuotes(quotes, 90, 1, 0).butterfly, 0.02, 0.002],
  ["problem 1, quote for 95", 100 * shortImplied(95, 0.2, -0.47), 21.2, 0.05],
  ["problem 1, place 95", 100 * (0.2 - 0.47 * Math.log(0.95)), 22.4, 0.05],
  ["problem 2, speed", 0.93 * 6, 5.58, 1e-9],
  ["problem 2, five months", quotes[0][100], 5.14, 0.005],
  ["problem 2, seven months", quotes[2][100], 6.07, 0.007],
  ["problem 2, answer", byHand(5.63), 20.1, 0.05],
  ["problem 2, with 5.68", byHand(5.68), 21.7, 0.06],
  ["problem 4, quote at 99", 100 * shortImplied(99, 0.2, -0.5), 20.25, 0.01],
  ["problem 4, place 99", 100 * (0.2 - 0.5 * Math.log(0.99)), 20.5, 0.01],
];
