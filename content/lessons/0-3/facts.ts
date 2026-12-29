import type { Fact } from "@/lib/lesson-types";
import { greeks } from "@/lib/quant/options";
import { bus, busForecast, call, CALL, callTaylor, expSeries, logSeries } from "./maths";

/** The bus, by adding up its speed in tiny steps. */
function drive(seconds: number) {
  let x = 0;
  const n = 200_000;
  for (let i = 0; i < n; i++) x += ((22 - 12 * Math.exp(-((i + 0.5) * seconds) / n / 10)) * seconds) / n;
  return x;
}
let needed = 1;
while (Math.E - expSeries(1, needed) > 0.01) needed++;
const bend = (h: number) => (call(100 + h) - 2 * call(100) + call(100 - h)) / (h * h);
/** Gain of someone who sold 1,000 calls and holds delta shares. */
const hedged = (dS: number) => 1000 * (CALL[1] * dS - (call(100 + dS) - call(100)));
const zero = (y: number) => 100 * Math.exp(-10 * y);

export const facts: Fact[] = [
  ["guess: bus-forecast", drive(5), 62.8, 0.05],
  ["guess: terms-add-up", needed, 5, 0],
  ["guess: squares-left-over", 1000 * (1 / Math.sqrt(1000)) ** 2, 1, 1e-9],
  ["bus after 5 s, speed only", busForecast(5, 1), 50, 1e-9],
  ["bus after 5 s, with acceleration", busForecast(5, 2), 65, 1e-9],
  ["bus after 5 s, three terms", busForecast(5, 3), 62.5, 1e-9],
  ["bus after 40 s", bus(40), 762, 0.5],
  ["bus after 40 s, two terms", busForecast(40, 2), 1360, 1e-9],
  ["bus after 40 s, three terms", busForecast(40, 3), 80, 1e-9],
  ["average speed over 5 s at steady acceleration", 10 + (1.2 * 5) / 2, 13, 1e-9],
  ["e with five terms", expSeries(1, 5), 2.7083, 5e-5],
  ["log 1.5", Math.log(1.5), 0.4055, 5e-5],
  ["log 1.5, two terms", logSeries(0.5, 2), 0.375, 1e-9],
  ["log 1.5, three terms", logSeries(0.5, 3), 0.4167, 5e-5],
  ["log 2.5", Math.log(2.5), 0.916, 0.0005],
  ["log 2.5, ten terms", logSeries(1.5, 10), -2.4, 0.005],
  ["log 1.1", Math.log(1.1), 0.09531, 5e-6],
  ["gap at 10%", 0.1 - Math.log(1.1), 0.00469, 5e-6],
  ["log 1.1 to the third term", logSeries(0.1, 3), 0.09533, 5e-6],
  ["delta", (call(100.01) - call(99.99)) / 0.02, 0.6368, 5e-5],
  ["gamma", bend(0.05), 0.01876, 5e-6],
  ["call at 80", call(80), 1.86, 0.005],
  ["call at 80, by the line", callTaylor(-20, 2), -2.29, 0.005],
  ["call at 80, two orders", callTaylor(-20, 3), 1.47, 0.005],
  ["call at 80, three orders", callTaylor(-20, 4), 2.15, 0.005],
  ["hedged book, estimate at 5", -500 * CALL[2] * 25, -235, 0.6],
  ["hedged book, real at -5", hedged(-5), -244, 0.5],
  ["hedged book, real at +5", hedged(5), -223, 0.5],
  ["637 shares, real at -5", 637 * -5 - 1000 * (call(95) - call(100)), -245, 0.5],
  ["637 shares, real at +5", 637 * 5 - 1000 * (call(105) - call(100)), -222, 0.5],
  ["half the gamma, real at -10, is still over 500", hedged(-10) / 2, -504.5, 0.05],
  ["delta measured with a step of 0.5, error", (call(100.5) - call(99.5)) / 1 - CALL[1], -0.00002, 0.000005],
  ["hedged book, estimate at 10", -500 * CALL[2] * 100, -938, 0.5],
  ["hedged book, real at -10", hedged(-10), -1009, 0.5],
  ["hedged book, real at +10", hedged(10), -844, 0.5],
  ["hedged book, estimate at 20", -500 * CALL[2] * 400, -3752, 0.5],
  ["hedged book, real at -20", hedged(-20), -4145, 0.5],
  ["hedged book, real at +20", hedged(20), -2982, 0.5],
  ["second-order term over a year", 0.5 * CALL[2] * 100 ** 2 * 0.2 ** 2, 3.75, 0.005],
  ["same, as a share of the option price", (0.5 * CALL[2] * 100 ** 2 * 0.2 ** 2) / CALL[0], 0.36, 0.005],
  ["time cost per day", -greeks({ S: 100, K: 100, T: 1, r: 0.05, sigma: 0.2 }).theta / 252, 0.025, 0.0005],
  ["bend at 88 is stronger than at 112", call(89) - 2 * call(88) + call(87) > call(113) - 2 * call(112) + call(111) ? 1 : 0, 1, 0],
  ["fund A", 9 - 0.5 * 30 ** 2 / 100, 4.5, 1e-9],
  ["fund B", 7 - 0.5 * 10 ** 2 / 100, 6.5, 1e-9],
  ["1,000 smooth steps, squares", 1000 * (1 / 1000) ** 2, 0.001, 1e-12],
  ["root of 1.04", Math.sqrt(1.04), 1.0198039, 5e-8],
  ["root of 104, by hand", 10 * (1 + 0.02 - 0.0002), 10.198, 1e-9],
  ["next term for the root", 0.04 ** 3 / 16, 0.000004, 1e-12],
  ["bond, first order", -10 * zero(0.04) * 0.01, -6.703, 0.0005],
  ["bond, second order", 0.5 * 100 * zero(0.04) * 0.01 ** 2, 0.335, 0.0005],
  ["bond, both", -10 * zero(0.04) * 0.01 + 0.5 * 100 * zero(0.04) * 0.01 ** 2, -6.368, 0.0005],
  ["bond, real", zero(0.05) - zero(0.04), -6.379, 0.0005],
  ["bond, real, yields fall", zero(0.03) - zero(0.04), 7.05, 0.005],
  ["bond, both, yields fall", 10 * zero(0.04) * 0.01 + 0.5 * 100 * zero(0.04) * 0.01 ** 2, 7.038, 0.0005],
  ["option owner, steady moves", 0.5 * CALL[2] * 250, 2.35, 0.006],
  ["option owner, uneven moves", 0.5 * CALL[2] * 125 * 4, 4.69, 0.006],
  ["loan gap by the formula", (1000 * Math.exp(0.18) * 0.18 ** 2) / 24, 1.62, 0.005],
  ["loan gap, real", 1000 * (Math.exp(0.18) - 1.015 ** 12), 1.6, 0.005],
  ["quiz: one percent move, daily, bond with bend 6700", 0.5 * 6700 * 0.02 ** 2, 1.34, 1e-9],
  ["quiz: log return of 20%", 0.2 - 0.02, 0.18, 1e-12],
  ["quiz: true log return of 20%", Math.log(1.2), 0.182, 0.0005],
];
