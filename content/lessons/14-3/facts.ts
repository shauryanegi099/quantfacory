import { normInv } from "@/lib/quant/normal";
import { blackScholes, impliedVol76 } from "@/lib/quant/options";
import { HESTON, impliedVol, JUMPS, type Market, wing } from "@/lib/quant/research";
import type { Fact } from "@/lib/lesson-types";
import { between, readAt, runDown, three, typicalMove, unchanged, volAt } from "./maths";

const F = 25_000;
const move = (sigma: number, days: number) => sigma * Math.sqrt(days / 365);
/** Slope of the smile at the forward, per unit of k. */
const slope = (m: Market, days: number) => {
  const h = 0.05 * move(0.12, days);
  return (impliedVol(m, F * Math.exp(h), days / 365) - impliedVol(m, F * Math.exp(-h), days / 365)) / (2 * h);
};
const independent: Market = { ...(HESTON as Extract<Market, { model: "heston" }>), rho: 0 };
const h = HESTON as Extract<Market, { model: "heston" }>;
const j = JUMPS as Extract<Market, { model: "merton" }>;
const fee = (km: number, speed: number) => 3 + (12 * km) / speed;
const quiet = unchanged("random");

/** The coin of lesson 14.1: 15% or 25% for a year. */
const coin = (K: number) => {
  const p = [0.15, 0.25].map((sigma) => blackScholes({ S: 100, K, T: 1, r: 0, sigma, kind: "call" }));
  return 100 * impliedVol76((p[0] + p[1]) / 2, 100, K, 1, 1, "call");
};
/** 30 days out of 14 and 42, minus the true 30-day volatility, in points. */
const miss = (m: "random" | "jumps", k: number, line: "variance" | "volatility") => {
  const [a, b, c] = [14, 42, 30].map((d) => volAt(m, k, d));
  return 100 * ((line === "variance" ? between(30, 14, a, 42, b) : a + (16 / 28) * (b - a)) - c);
};
const below = (m: "random" | "jumps", days: number) => 100 * (readAt(runDown(m, days), Math.log(0.94)) - volAt(m, 0, days));

export const facts: Fact[] = [
  ["guess: one-market-four-rulers", -Math.log(0.97) / typicalMove("random", 7), 1.58, 0.005],
  ["question: 3% below, 7 days", 100 * impliedVol(HESTON, 0.97 * F, 7 / 365), 15.6, 0.05],
  ["question: 3% below, 91 days", 100 * impliedVol(HESTON, 0.97 * F, 91 / 365), 14.5, 0.05],
  ["scene: 3% at 91 days in moves", -Math.log(0.97) / typicalMove("random", 91), 0.46, 0.005],
  ["scene: typical move in 91 days, percent", 100 * typicalMove("random", 91), 6.6, 0.05],
  ["scene: typical move in 7 days, percent", 100 * typicalMove("random", 7), 1.9, 0.05],
  ["table: 7 days, 3% below", wing(HESTON, 7, 0.03), 1.7, 0.005],
  ["table: 30 days, 3% below", wing(HESTON, 30, 0.03), 1.65, 0.005],
  ["table: 91 days, 3% below", wing(HESTON, 91, 0.03), 1.38, 0.005],
  ["table: 7 days, skew", three("random", 7).skew, 2.2, 0.05],
  ["table: 30 days, skew", three("random", 30).skew, 4, 0.05],
  ["table: 91 days, skew", three("random", 91).skew, 5.1, 0.05],
  ["run down: random volatility, 91 days", below("random", 91), 2.7, 0.06],
  ["run down: random volatility, 30 days", below("random", 30), 3.2, 0.06],
  ["run down: random volatility, 7 days", below("random", 7), 3.3, 0.06],
  ["run down: jumps, 91 days", below("jumps", 91), 0.6, 0.03],
  ["run down: jumps, 30 days", below("jumps", 30), 2, 0.05],
  ["run down: jumps, 7 days", below("jumps", 7), 9, 0.06],
  ["run down: jumps, 5 days", below("jumps", 5), 11.7, 0.1],
  ["short expiry: Heston slope at the forward", slope(HESTON, 1), (h.rho * h.volOfVol) / (4 * Math.sqrt(h.v0)), 0.002],
  ["short expiry: jump slope at the forward", slope(JUMPS, 0.05), (j.jumpRate * (Math.exp(j.jumpMean + j.jumpStd ** 2 / 2) - 1)) / j.sigma, 0.015],
  ["short expiry: Heston at 6% below has settled", 100 * (impliedVol(HESTON, 0.94 * F, 3 / 365) - impliedVol(HESTON, 0.94 * F, 7 / 365)), 0, 0.1],
  ["short expiry: jumps, leading term at 6% below, 1 day", (100 * -Math.log(0.94)) / Math.sqrt((2 / 365) * Math.log(365)), 34, 0.5],
  ["short expiry: jumps, the model at 6% below, 1 day", 100 * impliedVol(JUMPS, 0.94 * F, 1 / 365), 44, 0.5],
  ["short expiry: jumps, skew over two moves, quarter of a day and one day", three("jumps", 1).skew / three("jumps", 0.25).skew, 2, 0.2],
  ["independent random volatility: lowest at the forward", [-0.1, -0.05, -0.02, 0.02, 0.05, 0.1].every((k) => impliedVol(independent, F * Math.exp(k), 30 / 365) > impliedVol(independent, F, 30 / 365)) ? 1 : 0, 1, 0],
  ["short expiry: skew over two moves shrinks like the root, Heston, 1 and 4 days", three("random", 4).skew / three("random", 1).skew, 2, 0.05],
  ["independent random volatility: symmetric in k", 100 * (impliedVol(independent, F * Math.exp(0.1), 30 / 365) - impliedVol(independent, F * Math.exp(-0.1), 30 / 365)), 0, 1e-6],
  ["sawtooth: first day", quiet[0].nearest, 4, 0.05],
  ["sawtooth: last day", quiet[29].nearest, 0.85, 0.01],
  ["sawtooth: fixed 30 days, lowest", Math.min(...quiet.map((m) => m.fixed)), 3.91, 0.01],
  ["sawtooth: fixed 30 days, highest", Math.max(...quiet.map((m) => m.fixed)), 4.01, 0.01],
  ["fees: on foot, 5 km", fee(5, 5), 15, 1e-9],
  ["fees: on foot, 15 km", fee(15, 5), 39, 1e-9],
  ["fees: on foot, 45 km", fee(45, 5), 111, 1e-9],
  ["fees: van, 5 km", fee(5, 45), 4.33, 0.005],
  ["fees: van, 15 km", fee(15, 45), 7, 1e-9],
  ["fees: bicycle, 45 km", fee(45, 15), 39, 1e-9],
  ["delta: 0.25", normInv(0.25), -0.67, 0.005],
  ["delta: 0.16", normInv(0.16), -1, 0.01],
  ["delta: 0.10", normInv(0.1), -1.28, 0.005],
  ["example: 30 days, line in variance", 100 * between(30, 14, 0.16, 42, 0.14), 14.42, 0.005],
  ["example: 30 days, line in volatility", 16 - (2 * 16) / 28, 14.86, 0.005],
  ["example: days in between", 100 * Math.sqrt((0.14 ** 2 * 42 - 0.16 ** 2 * 14) / 28), 12.88, 0.005],
  ["python: random volatility, line in variance, largest miss", miss("random", -0.06, "variance"), -0.1, 0.01],
  ["python: random volatility, line in volatility", miss("random", -0.06, "volatility"), 0.01, 0.01],
  ["python: jumps, line in volatility at 6% below", miss("jumps", -0.06, "volatility"), 0.69, 0.02],
  ["python: jumps, line in variance at 6% below", miss("jumps", -0.06, "variance"), 0.1, 0.02],
  ["last day: typical move in index points", F * move(0.14, 1), 183, 0.5],
  ["easy: strike at 30 days", F * Math.exp(-move(0.14, 30)), 24_016, 1],
  ["easy: strike at 7 days", F * Math.exp(-move(0.14, 7)), 24_520, 1],
  ["easy: 24,000 at 30 days", Math.log(0.96) / move(0.14, 30), -1.02, 0.005],
  ["easy: 24,000 at 7 days", Math.log(0.96) / move(0.14, 7), -2.11, 0.005],
  ["event: line at 30 days", 100 * between(30, 20, 0.12, 50, 0.15), 13.75, 0.005],
  ["event: forward volatility", 100 * Math.sqrt((0.15 ** 2 * 50 - 0.12 ** 2 * 20) / 30), 16.7, 0.05],
  ["interview: 6% in a week, moves", -Math.log(0.94) / move(0.13, 7), 3.4, 0.05],
  ["interview: 6% in three months, moves", -Math.log(0.94) / move(0.13, 91), 0.95, 0.01],
  ["hard: strike 80", coin(80), 20.76, 0.005],
  ["hard: strike 125", coin(125), 20.76, 0.005],
  ["hard: distance of 80 and 125", Math.log(125 / 100), 0.223, 0.0005],
  ["quiz: 10 days at 20%, 40 at 15%", 100 * Math.sqrt((0.15 ** 2 * 40 - 0.2 ** 2 * 10) / 30), 12.9, 0.05],
];
