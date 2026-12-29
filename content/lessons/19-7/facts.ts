import type { Fact } from "@/lib/lesson-types";
import { createRng } from "@/lib/quant/rng";
import { aheadOnAverage, bounceCorrelation, countRatio, liveBook, selfExciting, waitTime } from "./maths";

/** Share of orders filled within 40 seconds, in %. */
const filled = (buys: number) => {
  let n = 0;
  for (let seed = 1; seed <= 2000; seed++) if (liveBook({ ahead: 10, hits: 0.5, buys, limits: 0.5, leave: 0.05, seconds: 40, frames: 1 }, createRng(seed)).filled < 40) n++;
  return n / 20;
};
const stream = () => {
  const { times, called } = selfExciting(2, 0.6, 3, 60_000, createRng(8), 20);
  const counts = new Float64Array(6000);
  for (const t of times) counts[Math.min(5999, Math.floor(t / 10))]++;
  const mean = times.length / 6000;
  return { ratio: counts.reduce((s, v) => s + (v - mean) ** 2 / 6000, 0) / mean, family: times.length / called.filter((c) => !c).length, rate: times.length / 60_000 };
};
const orders = stream();
const up = (b: number, a: number) => (200 / Math.PI) * Math.atan(b / a);

export const facts: Fact[] = [
  ["guess: a-live-order-book", waitTime(10, 0.5, 0.05), 15, 0.5],
  ["guess: price-jumps-on-the-spot", bounceCorrelation(4, 0, 0), -0.5, 1e-12],
  ["guess: one-order-calls-the-next", 1 / (1 - 0.6), 2.5, 1e-9],
  ["first in the queue, seconds", waitTime(0, 0.5, 0.05), 2, 1e-12],
  ["twenty ahead, seconds", waitTime(20, 0.5, 0.05), 23, 0.5],
  ["queue: average number ahead at the start", aheadOnAverage(10, 0.5, 0.05, 40, 40)[0], 10, 1e-12],
  ["calm: filled within 40 seconds, in %", filled(0.5), 99, 0.9],
  ["hurry: filled within 40 seconds, in %", filled(2.5), 19, 1],
  ["class: money", 3 * 31 + 2 * 33, 159, 0],
  ["class: average", 159 / 5, 31.8, 1e-9],
  ["six tickets: money", 3 * 31 + 3 * 33, 192, 0],
  ["six tickets: average", 192 / 6, 32, 0],
  ["correlation with news of 3 cents", bounceCorrelation(4, 3, 0), -0.24, 0.005],
  ["covariance for 4 cents", -(4 ** 2) / 4, -4, 0],
  ["formula with followers of 0.5", 4 * (1 - 0.5), 2, 0],
  ["correlation −0.45 in standard errors", 0.45 * Math.sqrt(1000), 14, 0.5],
  ["ratio for 0.6", 1 / (1 - 0.6) ** 2, 6.25, 1e-9],
  ["spread of a count: Poisson", Math.sqrt(50), 7, 0.1],
  ["spread of a count: limit", Math.sqrt(50 * 6.25), 17.7, 0.05],
  ["ratio for 10 minutes", countRatio(0.6, 3, 10), 5.8, 0.05],
  ["ratio for 10 seconds", countRatio(0.6, 3, 1 / 6), 1.5, 0.05],
  ["spread for 10 minutes", Math.sqrt(50 * countRatio(0.6, 3, 10)), 17, 0.5],
  ["100 orders, in spreads", 50 / Math.sqrt(50 * countRatio(0.6, 3, 10)), 3, 0.1],
  ["animation: ratio for 10 minutes", orders.ratio, countRatio(0.6, 3, 10), 0.35],
  ["animation: orders for each one from outside", orders.family, 2.5, 0.03],
  ["animation: orders a minute", orders.rate, 5, 0.1],
  ["orders for 0.9", 1 / (1 - 0.9), 10, 1e-9],
  ["wait or pay, one tick each", 1 / (1 + 1), 0.5, 0],
  ["prices: spread", 2 * Math.sqrt(0.0009), 0.06, 1e-9],
  ["prices: correlation", -0.0009 / 0.0025, -0.36, 1e-9],
  ["prices: variance of the bounce", 0.06 ** 2 / 2, 0.0018, 1e-9],
  ["prices: news", Math.sqrt(0.0025 - 0.0018), 0.026, 0.0005],
  ["prices: with followers", 0.06 / 0.7, 0.086, 0.0005],
  ["join, cents per second", 2 / waitTime(20, 0.5, 0.05), 0.09, 0.005],
  ["improve, cents per second", 1 / waitTime(0, 0.5, 0.05), 0.5, 1e-9],
  ["race of the queues, in %", up(3, 1), 79.5, 0.05],
];
