import type { Fact } from "@/lib/lesson-types";
import { mean } from "@/lib/quant/stats";
import { createRng } from "@/lib/quant/rng";
import { averageBurnt, BET, betSlope, callSlope, endsAbove, lidAverage, reacts } from "./maths";

const D = Math.exp(-BET.r * BET.T);
/** The call as the average of its payoff over a fine grid of bell-curve values. */
const call = (k: number) => {
  let sum = 0;
  for (let z = -9; z < 9; z += 0.0005) sum += Math.max(BET.S * Math.exp((BET.r - BET.sigma ** 2 / 2) * BET.T + BET.sigma * Math.sqrt(BET.T) * z) - k, 0) * Math.exp((-z * z) / 2);
  return (D * sum * 0.0005) / Math.sqrt(2 * Math.PI);
};
const cover = (h: number) => (call(BET.K - h) - call(BET.K)) / h;
const bet = (s: number) => D * endsAbove(s);

/** The park, by simulation: one number decides, the block burns n when it is below 1/n. */
const rng = createRng(54);
const draws = Array.from({ length: 400_000 }, () => rng.uniform());
const burnt = (n: number, power: number) => draws.map((u) => (u < 1 / n ? n ** power : 0));
const capped = (m: number) => Array.from({ length: m }, (_, i) => 2 ** (i + 1) * 0.5 ** (i + 1)).reduce((a, b) => a + b, 0) + 2 ** m * 0.5 ** m;
const pdf5 = 8 / (3 * Math.PI * Math.sqrt(5));

export const facts: Fact[] = [
  ["guess: mass-escapes", mean(burnt(8, 1)), 1, 0.02],
  ["guess: last-paths", 100_000 * reacts(0.01), 20, 0.5],
  ["average burnt, exactly", averageBurnt(500, 1), 1, 1e-12],
  ["square root blocks, average", mean(burnt(16, 0.5)), 0.25, 0.01],
  ["square root blocks, average square", mean(burnt(16, 0.5).map((x) => x * x)), 1, 0.03],
  ["the marked future burns up to n = 6", [5, 6, 7].filter((n) => 0.15 < 1 / n).length, 2, 0],
  ["lid under the square root stays below 1.9", lidAverage(1_000_000, 0.5) + (0.5 * 2) / Math.sqrt(1_000_000), 1.86, 0.005],
  ["lid for power 1 is the sum of 1/k", lidAverage(10, 1), 2.92897, 1e-4],
  ["no fire in 30 years, 1 in 5", 100 * 0.8 ** 30, 0.1, 0.05],
  ["no fire in 30 years, 1 in 50", 100 * 0.98 ** 30, 55, 0.5],
  ["no fire in 30 years, 1 in 500", 100 * 0.998 ** 30, 94, 0.5],
  ["ten years without a loss, 1 in 200", 100 * 0.995 ** 10, 95, 0.5],
  ["square chances add up to", Array.from({ length: 127 }, (_, i) => 1 / (i + 1) ** 2).reduce((a, b) => a + b, 0), 1.64, 0.005],
  ["price of the bet", bet(100), 0.5323, 5e-5],
  ["cover with a gap of 10", cover(10), 0.6249, 5e-5],
  ["cover with a gap of 5", cover(5), 0.5792, 5e-5],
  ["cover with a gap of 1", cover(1), 0.5417, 5e-5],
  ["cover with a gap of 0.1", cover(0.1), 0.5333, 5e-5],
  ["slope of the bet, by a tiny change", (bet(100.001) - bet(99.999)) / 0.002, betSlope(), 1e-8],
  ["slope of the bet", betSlope(), 0.0188, 5e-5],
  ["shares for a million bets", 1e6 * betSlope(), 18_762, 0.5],
  ["their value, in millions", 100 * betSlope(), 1.88, 0.005],
  ["a rise from 100 to 102", 1e6 * (bet(102) - bet(100)), 37_000, 200],
  ["slope of the call", callSlope(), 0.6368, 5e-5],
  ["slope of one path that reacts", D / 0.01, 95.1, 0.05],
  ["1,000 bets, one week", 1000 * betSlope(100, 0.2, 1 / 52), 143.7, 0.05],
  ["1,000 bets, one year, twice the volatility", betSlope(100, 0.2) / betSlope(100, 0.1), 0.547, 0.001],
  ["true density at 0 in the synthetic world", (1000 * pdf5 * Math.sqrt(5 / 3)) / 1.2, 408, 0.5],
  ["noise from 20 paths, in percent", 100 / Math.sqrt(20), 22, 0.5],
  ["repairs for ever", 120 / (1 - 0.8), 600, 1e-9],
  ["the wheel with a bank of 2^20", capped(20), 21, 1e-9],
  ["2^20", 2 ** 20, 1_048_576, 0],
];
