import type { Fact } from "@/lib/lesson-types";
import { averageBond, averageRange, bond, fairMiddle, fairRate, lifted, linked, missing, range100, reach, today } from "./maths";

const dear = (t: number, T: number, sigma: number, kappa: number) => 100 * Math.expm1(missing(t, T, sigma, kappa));
/** The colleague's bond in problem 2: area under e^(-0.2u) u up to ten years. */
const area = (1 - 3 * Math.exp(-2)) / 0.04;
/** The same model with a drift on quarters: how much faster than the bank a bond grows if the drift uses the running sum up to the end of the period. */
const B = reach(10, 0.2);
const t = 3;
const T = 9;
const [sigma, kappa] = [0.01, 0.1];
const sum = (f: (u: number) => number, a: number, b: number, n = 2000) => Array.from({ length: n }, (_, i) => f(a + ((i + 0.5) * (b - a)) / n)).reduce((x, y) => x + y, 0) * ((b - a) / n);

export const facts: Fact[] = [
  ["guess: full-tank-on-average", averageRange(8, 2) - 500, 33, 0.5],
  ["guess: bonds-stop-being-fair", dear(5, 30, 0.01, 0), 21, 0.2],
  ["guess: one-hand-or-two", 1 * Math.sqrt(2 - 2 * linked(2, 20, 1)), 0, 1e-9],
  ["range at 6 litres", range100(6), 667, 0.5],
  ["range at 10 litres", range100(10), 400, 1e-9],
  ["average range", averageRange(8, 2), 533, 0.5],
  ["middle that keeps the promise", fairMiddle(2), 8.47, 0.005],
  ["average range there", averageRange(fairMiddle(2), 2), 500, 1e-9],
  ["ten-year bond at 4%", bond(4), 67.03, 0.005],
  ["average of 2% and 6%", averageBond(4, 2), 68.38, 0.005],
  ["too dear", averageBond(4, 2) - bond(4), 1.35, 0.005],
  ["middle of the rate", fairRate(4, 2), 4.2, 0.005],
  ["average price there", averageBond(fairRate(4, 2), 2), bond(4), 1e-9],
  ["30-year bond without a drift, in the text", dear(5, 30, 0.01, 0), 20.9, 0.05],
  ["with a volatility that fades", dear(5, 30, 0.01, 0.1), 2.2, 0.05],
  ["yearly gain of the 30-year bond, quiz", 100 * 0.5 * 0.3 ** 2, 4.5, 1e-9],
  ["drift of the rate 20 years ahead, points", 100 * 0.01 ** 2 * 20, 0.2, 1e-12],
  ["typical move of the gap with two sources", Math.sqrt(2 - 2 * linked(2, 20, 2)), 1.02, 0.005],
  ["drift added up, formula against sum", lifted(t, T, sigma, kappa), sum((s) => sigma ** 2 * Math.exp(-kappa * (T - s)) * reach(T - s, kappa), 0, t), 1e-9],
  ["problem 1a, basis points", 1e4 * 0.008 ** 2 * 10, 6.4, 1e-9],
  ["problem 1a, 25 years", 1e4 * 0.008 ** 2 * 25, 16, 1e-9],
  ["problem 1b, points", 100 * lifted(10, 10, 0.008, 0), 0.32, 1e-9],
  ["problem 2, B(10)", B, 4.32, 0.005],
  ["problem 2, area", area, 14.85, 0.005],
  ["problem 2, area by a sum", sum((u) => Math.exp(-0.2 * u) * u, 0, 10), 14.85, 0.005],
  ["problem 2, colleague's drift", 1e4 * 0.01 ** 2 * Math.exp(-2) * 10, 1.35, 0.005],
  ["problem 2, right drift", 1e4 * 0.01 ** 2 * Math.exp(-2) * B, 0.59, 0.006],
  ["problem 2, growth in %", 100 * (0.5 * 0.01 ** 2 * B ** 2 - 0.01 ** 2 * area), -0.055, 0.0005],
  ["problem 3, 20-year bond", 0.5 * 0.2 ** 2, 0.02, 1e-12],
  ["today's shortest forward rate", 100 * today(0), 2.5, 1e-9],
  ["today's longest forward rate", 100 * today(30), 4.5, 0.05],
  ["option on the gap, one source, on 100 million", 1e8 * 17.5e-4, 175_000, 1e-6],
  ["option on the gap, two sources, on 100 million", 1e8 * 45.6e-4, 456_000, 1e-6],
];
