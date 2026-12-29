import type { Fact } from "@/lib/lesson-types";
import { merton76 } from "@/lib/quant/jumps";
import { normCdf } from "@/lib/quant/normal";
import { blackScholes } from "@/lib/quant/options";
import { mean, std } from "@/lib/quant/stats";
import { CALL, CRASH, dayBelow, EVERY_WORLD, liftLoad, MARKS, QUIET, sellers, uncovered, WEEK_PUT, type World } from "./maths";

const base = blackScholes(CALL);
const crash = { sigma: QUIET, jumpRate: CRASH.rate, jumpMean: CRASH.mean, jumpStd: CRASH.sd };
const crashCall = merton76(100 * Math.exp(0.05), 100, 1, Math.exp(-0.05), "call", crash);
const crashPut = merton76(100 * Math.exp(0.05 / 52), 90, 1 / 52, Math.exp(-0.05 / 52), "put", crash);
const ends = (world: World) => sellers(world, 77, 3000).map((l) => l[MARKS]);
const results = (Object.keys(EVERY_WORLD) as World[]).map((world) => ({ world, x: ends(world) }));
const drift = results.find((r) => r.world === "drift")!.x;
const share = (crowd: string) => {
  const { rides } = liftLoad(crowd, 40_000, 8, 3);
  return (100 * rides.filter((x) => x > 680).length) / rides.length;
};
const half = { a: (0.1 - 0.045) * 0.5, sd: 0.3 * Math.sqrt(0.5) };
const rms = Math.sqrt((0.15 ** 2 + 0.25 ** 2) / 2);

export const facts: Fact[] = [
  ["guess: which-is-the-model", 1 / dayBelow(-0.05, 0.08, 0.2) / 252, 184, 0.5],
  ["guess: one-broken-assumption", mean(drift), 0, 0.05],
  ["chance of such a day, 1 in", 1 / dayBelow(-0.05, 0.08, 0.2), 46_000, 500],
  ["a normal day, percent", 20 / Math.sqrt(252), 1.3, 0.05],
  ...results.flatMap(({ world, x }): Fact[] => [
    [`${world}: average result`, mean(x), EVERY_WORLD[world].mean, (4 * EVERY_WORLD[world].sd) / Math.sqrt(3000)],
    [`${world}: spread`, std(x), EVERY_WORLD[world].sd, 0.12],
  ]),
  ["loss without the copy", uncovered(0.25) - base, 17.7, 0.05],
  ["price of the call", base, 10.45, 0.005],
  ["call at 26%", blackScholes({ ...CALL, sigma: 0.26 }), 12.71, 0.005],
  ["lift, limit in standard deviations", 80 / (14 * Math.sqrt(8)), 2.02, 0.005],
  ["lift, spread of the total", 14 * Math.sqrt(8), 39.6, 0.05],
  ["lift, rides above, percent", 100 * normCdf(-80 / (14 * Math.sqrt(8))), 2.2, 0.05],
  ["lift, two kinds of people", share("two"), 2.2, 0.3],
  ["lift, team", share("team"), 100, 0.05],
  ["years between days beyond 4 sd", 1 / (2 * normCdf(-4)) / 252, 63, 0.5],
  ["error of the growth rate", 20 / Math.sqrt(10), 6.3, 0.05],
  ["error of the growth rate, 95%", (1.96 * 20) / Math.sqrt(10), 12.4, 0.05],
  ["one point of volatility, 1,000 calls", 1000 * (blackScholes({ ...CALL, sigma: 0.21 }) - base), 376, 0.5],
  ["dividends, 1,000 calls", 1000 * (blackScholes({ ...CALL, q: 0.03 }) - base), -1798, 0.5],
  ["asked price", 10.45 + 0.38 + 0.53, 11.36, 1e-9],
  ["call with crashes", crashCall, 10.41, 0.005],
  ["put with crashes", crashPut, 0.025, 0.0005],
  ["put of the model", blackScholes(WEEK_PUT), 0.00004, 0.000005],
  ["times the model price", crashPut / blackScholes(WEEK_PUT), 630, 5],
  ["variance with crashes", QUIET ** 2 + CRASH.rate * (CRASH.mean ** 2 + CRASH.sd ** 2), 0.04, 1e-12],
  ["problem 1, average", 50 * Math.exp(0.05), 52.56, 0.005],
  ["problem 1, median", 50 * Math.exp(half.a), 51.39, 0.005],
  ["problem 1, deviations", (Math.log(0.8) - half.a) / half.sd, -1.18, 0.005],
  ["problem 1, probability", 100 * normCdf((Math.log(0.8) - half.a) / half.sd), 11.9, 0.05],
  ["problem 5, volatility", 100 * rms, 20.6, 0.05],
  ["problem 5, call", blackScholes({ ...CALL, sigma: rms }), 10.68, 0.005],
];
