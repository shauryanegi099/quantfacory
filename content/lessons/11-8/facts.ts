import type { Fact } from "@/lib/lesson-types";
import { blackScholes, digital, greeks } from "@/lib/quant/options";
import { createRng } from "@/lib/quant/rng";
import { airAt, CALL, CRASH, formulaPrice, jumpGap, marketPrice, MONTH, oneYear, PEAK, pressureAt, QUIET, quoteOf, realHeight, STRIKES, threeMonths, TIMES } from "./maths";

const cold = airAt(1, -10);
const [low, high] = [realHeight(3000, cold), realHeight(3300, cold)];
const one = oneYear("one", 238);
const wild = oneYear("volatility", 44);
const all = oneYear("all", 328);
const END = 252;
const errors = (sigma: number) => STRIKES.map((K) => 1000 * (formulaPrice(K, sigma) - marketPrice(K)));

/** Spread of the seller of a one-week put at 90 in a market with crashes, with and without the daily hedge. */
function lastWeek(runs: number) {
  const rng = createRng(5);
  const [T, steps] = [1 / 52, 5];
  const dt = T / steps;
  const push = CRASH.rate * (Math.exp(CRASH.mean + CRASH.sd ** 2 / 2) - 1);
  const sums = [0, 0, 0, 0];
  for (let i = 0; i < runs; i++) {
    let s = 100;
    let gains = 0;
    for (let j = 0; j < steps; j++) {
      const held = greeks({ S: s, K: 90, T: T - j * dt, r: 0.05, sigma: 0.2, kind: "put" }).delta;
      const jump = rng.uniform() < CRASH.rate * dt ? CRASH.mean + CRASH.sd * rng.normal() : 0;
      const next = s * Math.exp((0.05 - push - QUIET ** 2 / 2) * dt + QUIET * Math.sqrt(dt) * rng.normal() + jump);
      gains += held * (next - s);
      s = next;
    }
    const paid = Math.max(90 - s, 0);
    [gains - paid, (gains - paid) ** 2, paid, paid ** 2].forEach((v, k) => (sums[k] += v / runs));
  }
  return { hedged: Math.sqrt(sums[1] - sums[0] ** 2), open: Math.sqrt(sums[3] - sums[2] ** 2) };
}
const week = lastWeek(600_000);
const h = 0.01;

export const facts: Fact[] = [
  ["guess: one-formula-two-planes", low, 2573, 1],
  ["guess: ledger-of-a-seller", one.jump[END], -1.2, 0.03],
  ["guess: wrong-formula-right-price", 100 * quoteOf(90), 23.5, 0.05],
  ["pressure at 3,000 m", pressureAt(3000, { sea: 1013.25, warm: 288.15 }), 701, 0.2],
  ["upper plane", high, 2848, 0.5],
  ["real gap", high - low, 275, 0.3],
  ["error of the lower plane", 3000 - low, 427, 0.5],
  ["error of the upper plane", 3300 - high, 452, 0.5],
  ["below the top", 2700 - low, 127, 0.5],
  ["at the mountain", realHeight(3000, airAt(PEAK.at, -10)), 2631, 0.5],
  ["long-run variance of calm and wild", (TIMES.calm ** 2 * TIMES.toCalm + TIMES.wild ** 2 * TIMES.toWild) / (TIMES.toCalm + TIMES.toWild), 0.04, 2e-4],
  ["wild path: volatility line", wild.volatility[END], -1.87, 0.005],
  ["three faults: account", all.account[END], -4.65, 0.006],
  ["three faults: volatility", all.volatility[END], -0.97, 0.005],
  ["three faults: jumps", all.jump[END], -3.37, 0.005],
  ["three faults: interest", all.interest[END], -0.43, 0.005],
  ["three faults: the rest", all.account[END] - all.volatility[END] - all.jump[END] - all.interest[END], 0.13, 0.005],
  ["three faults: end price", all.price[END], 109, 0.5],
  ["first jump, percent", 100 * (all.jumps[0].to / all.jumps[0].from - 1), -17, 0.5],
  ["second jump, percent", 100 * (all.jumps[1].to / all.jumps[1].from - 1), -15, 0.5],
  ["number of jumps", all.jumps.length, 2, 0],
  ["put 90, market, 1,000", 1000 * marketPrice(90), 145, 0.5],
  ["put 90, formula at 20%", 1000 * formulaPrice(90, 0.2), 61, 0.5],
  ["errors at 23% near the forward", Math.max(...errors(0.23)) > 400 ? 1 : 0, 1, 0],
  ["low strikes improve at 23%", STRIKES.filter((K) => K <= 90).every((_, i) => Math.abs(errors(0.23)[i]) < Math.abs(errors(0.2)[i])) ? 1 : 0, 1, 0],
  ["gap, fall to 90", jumpGap(100, 90, 1), 1.01, 0.005],
  ["gap, rise to 110", jumpGap(100, 110, 1), 0.84, 0.005],
  ["gap, twice the fall", jumpGap(100, 80, 1) / jumpGap(100, 90, 1), 4.1, 0.05],
  ["gap, twice the rise", jumpGap(100, 120, 1) / jumpGap(100, 110, 1), 3.5, 0.05],
  ["gap, fall to 85", jumpGap(100, 85, 1), 2.31, 0.01],
  ["call at 85", blackScholes({ ...CALL, S: 85 }), 3.21, 0.005],
  ["call at 90", blackScholes({ ...CALL, S: 90 }), 5.09, 0.005],
  ["call at 110", blackScholes({ ...CALL, S: 110 }), 17.66, 0.005],
  ["Monday", threeMonths(100, 0.2, 0), 4.61, 0.005],
  ["Thursday", threeMonths(102, 0.19, 3), 5.56, 0.005],
  ["Thursday at 20%", threeMonths(102, 0.2, 3), 5.74, 0.005],
  ["dearer in money, percent", 100 * (threeMonths(102, 0.19, 3) / threeMonths(100, 0.2, 0) - 1), 20, 0.5],
  ["one point of volatility", 0.01 * greeks(CALL).vega, 0.38, 0.005],
  ["one point of interest", 0.01 * greeks(CALL).rho, 0.53, 0.005],
  ["year with two halves", 100 * Math.sqrt((100 * 0.15 ** 2 + 300 * 0.25 ** 2) / 400), 22.9, 0.05],
  ["equal weights", 100 * Math.sqrt((0.15 ** 2 + 0.25 ** 2) / 2), 20.6, 0.05],
  ["contract that pays 1 below 90", (marketPrice(90 + h) - marketPrice(90 - h)) / (2 * h), 0.037, 5e-4],
  ["the same with the put's volatility", digital({ S: 100, K: 90, T: MONTH, r: 0.05, sigma: quoteOf(90), kind: "put" }), 0.057, 5e-4],
  ["last week without a hedge", week.open, 0.39, 0.015],
  ["last week with a hedge", week.hedged, 0.37, 0.015],
  ["the hedge helps a little", week.open > week.hedged ? 1 : 0, 1, 0],
  ["shares for a known fall", (blackScholes(CALL) - blackScholes({ ...CALL, S: 90 })) / 10, 0.536, 5e-4],
  ["shares for a known rise", (blackScholes({ ...CALL, S: 110 }) - blackScholes(CALL)) / 10, 0.721, 5e-4],
];
