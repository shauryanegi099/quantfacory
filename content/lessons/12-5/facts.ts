import type { Fact } from "@/lib/lesson-types";
import { normCdf, normPdf } from "@/lib/quant/normal";
import { blackScholes, digital, greeks } from "@/lib/quant/options";
import { createRng } from "@/lib/quant/rng";
import { mean, std } from "@/lib/quant/stats";
import { bestTrades, CALL, DAYS, delta, errorOf, feesOf, hedgeByHand, sellers, totalError, VEGA } from "./maths";

const year = hedgeByHand([64, 64, 64, 64], 31);
const spread = (n: number) => std(sellers(n, 6000, 50 + n).error);
const daily = sellers(252, 4000, 9);
const weekly = sellers(52, 4000, 10);
const sum = (n: number, c: number, k = 1) => feesOf(n, c) + k * errorOf(n);
const best = (c: number) => sum(bestTrades(c, 1), c);

/** Error of a hedged digital option that pays 1 above the strike. */
function digitalSpread(n: number) {
  const rng = createRng(77);
  const dt = 1 / n;
  const value = (S: number, T: number) => digital({ ...CALL, S, T });
  const slope = (S: number, T: number) => (value(S + 0.02, T) - value(S - 0.02, T)) / 0.04;
  const out = Array.from({ length: 6000 }, () => {
    let s = 100;
    let result = value(100, 1);
    for (let j = 0; j < n; j++) {
      const next = s * Math.exp((CALL.r - 0.02) * dt + 0.2 * Math.sqrt(dt) * rng.normal());
      result += slope(s, 1 - j * dt) * (next * Math.exp(-CALL.r * (j + 1) * dt) - s * Math.exp(-CALL.r * j * dt));
      s = next;
    }
    return result - (s > 100 ? Math.exp(-CALL.r) : 0);
  });
  return std(out);
}
const [few, many] = [digitalSpread(52), digitalSpread(208)];

/** Average of f(S_t) for a share that grows at the rate mu, on a grid of normal draws. */
const averageAt = (t: number, mu: number, f: (S: number) => number) => {
  let sum = 0;
  for (let z = -7; z <= 7; z += 0.02) sum += 0.02 * normPdf(z) * f(100 * Math.exp((mu - 0.02) * t + 0.2 * Math.sqrt(t) * z));
  return sum;
};
/** The exact average of the error of n dates: each held share earns the growth above the rate. */
const averageError = (n: number, mu: number) => {
  let sum = blackScholes(CALL) - Math.exp(mu - CALL.r) * blackScholes({ ...CALL, r: mu });
  for (let i = 0; i < n; i++) sum += Math.exp((-CALL.r * i) / n) * averageAt(i / n, mu, (S) => S * delta(S, 1 - i / n)) * (Math.exp((mu - CALL.r) / n) - 1);
  return sum;
};
/** The same by the leading term of the lesson. */
const averageByRule = (n: number, mu: number) => {
  let sum = 0;
  for (let i = 0; i < 100; i++) sum += Math.exp(-CALL.r * (i + 0.5) / 100) * averageAt((i + 0.5) / 100, mu, (S) => S * S * greeks({ ...CALL, S, T: 1 - (i + 0.5) / 100 }).gamma) / 100;
  return (-((mu - CALL.r) ** 2) / (2 * n)) * sum;
};
/** The error of part 2 of the theorem against the rule of part 3, for a strike K. With t = 1 - u², so that the end is smooth. */
const againstRule = (K: number) => {
  let sum = 0;
  for (let i = 0; i < 100; i++) {
    const u = (i + 0.5) / 100;
    sum += 2 * u * 0.01 * Math.exp(-2 * CALL.r * (1 - u * u)) * averageAt(1 - u * u, CALL.r, (S) => (S * S * greeks({ ...CALL, S, K, T: u * u }).gamma) ** 2);
  }
  return Math.sqrt((0.2 ** 4 / 2) * sum) / (Math.sqrt(Math.PI / 4) * 0.2 * greeks({ ...CALL, K }).vega);
};

export const facts: Fact[] = [
  ["guess: one-look-or-each-box", totalError(100), 80, 1e-9],
  ["guess: fees-against-error", bestTrades(0.005, 1), 44, 0.5],
  ["movers, 4 parts", totalError(4), 400, 1e-9],
  ["movers, 400 parts", totalError(400), 40, 1e-9],
  ["game: price on the first date", year.price[63], 91, 0.5],
  ["game: the rule holds then", year.byQuarter.held[63], 41, 0.5],
  ["game: price after six months", year.price[126], 73, 0.5],
  ["game: the rule loses in the second quarter", year.byQuarter.result[126] - year.byQuarter.result[63], -375, 1],
  ["game: chance of such a year", 100 * normCdf((Math.log(year.price[DAYS] / 100) - 0.03) / 0.2), 0.4, 0.1],
  ["game: price at the end", year.price[DAYS], 60, 0.5],
  ["game: never adjusted", year.byHand.result[DAYS], -1765, 0.5],
  ["game: four dates", year.byQuarter.result[DAYS], -409, 0.5],
  ["game: every day", year.byDay.result[DAYS], -23, 0.5],
  ["sigma times vega", 0.2 * VEGA, 7.5, 0.006],
  ["rule for one date", errorOf(1), 6.65, 0.005],
  ["rule, 4", errorOf(4), 3.33, 0.005],
  ["rule, 12", errorOf(12), 1.92, 0.005],
  ["rule, 52", errorOf(52), 0.92, 0.005],
  ["rule, 252", errorOf(252), 0.42, 0.005],
  ["simulated, 4", spread(4), 3.05, 0.09],
  ["simulated, 12", spread(12), 1.82, 0.05],
  ["simulated, 52", std(weekly.error), 0.9, 0.03],
  ["simulated, 252", std(daily.error), 0.41, 0.015],
  ["average error, weekly", mean(weekly.error), 0, 0.05],
  ["part of the premium", errorOf(252) / 10.45, 0.04, 0.005],
  ["average error, daily, growth of 12%", averageError(252, 0.12), -0.002, 0.0005],
  ["average error, daily, growth of −10%", averageError(252, -0.1), -0.008, 0.0005],
  ["average error against its leading term, 52 dates", averageError(52, 0.12) / averageByRule(52, 0.12), 1, 0.01],
  ["average error, four times the dates", averageError(13, -0.1) / averageError(52, -0.1), 4, 0.05],
  ["rule at four dates, too high", errorOf(4) / spread(4), 1.09, 0.03],
  ["strike 100 against the rule", againstRule(100), 1, 0.01],
  ["strike 80 against the rule", againstRule(80), 1.35, 0.01],
  ["strike 140 against the rule", againstRule(140), 1.57, 0.01],
  ["constant in the recap", Math.sqrt(Math.PI / 4), 0.89, 0.005],
  ["fees against the simulation", 0.001 * mean(daily.traded), feesOf(252, 0.001), 0.01],
  ["fees at 0.5%, daily", feesOf(252, 0.005), 2.4, 0.05],
  ["fees at 0.1%, weekly", feesOf(52, 0.001), 0.22, 0.005],
  ["first purchase", 0.001 * 63.7, 0.06, 0.005],
  ["fees at 0.1%, daily", feesOf(252, 0.001), 0.48, 0.005],
  ["fees at 0.1%, four times a day", feesOf(1008, 0.001), 0.95, 0.005],
  ["error, four times a day", errorOf(1008), 0.21, 0.005],
  ["sum, daily", sum(252, 0.001), 0.89, 0.005],
  ["sum, four times a day", sum(1008, 0.001), 1.16, 0.005],
  ["best, 0.02%", bestTrades(0.0002, 1), 1111, 0.5],
  ["best, 0.05%", bestTrades(0.0005, 1), 444, 0.5],
  ["best, 0.1%", bestTrades(0.001, 1), 222, 0.5],
  ["sum, 0.02%", best(0.0002), 0.4, 0.005],
  ["sum, 0.05%", best(0.0005), 0.63, 0.005],
  ["sum, 0.1%", best(0.001), 0.89, 0.005],
  ["sum, 0.5%", best(0.005), 2.0, 0.005],
  ["valley between 100 and 500", Math.max(sum(100, 0.001), sum(500, 0.001)) / best(0.001), 1.05, 0.049],
  ["two typical errors, more trades", bestTrades(0.001, 2) / bestTrades(0.001, 1), 2, 1e-9],
  ["constant of the best rhythm", Math.PI / (2 * Math.SQRT2), 1.11, 0.005],
  ["last tenth of the time", 1 - Math.asin(0.9) / (Math.PI / 2), 0.29, 0.005],
  ["digital, 52 dates", few, 0.14, 0.006],
  ["digital, 208 dates", many, 0.1, 0.006],
  ["digital, factor", few / many, 1.4, 0.09],
  ["problem 1, error at 21", errorOf(21), 1.45, 0.005],
  ["problem 1, fees at 21", feesOf(21, 0.001), 0.14, 0.005],
  ["problem 1, fees at 525", feesOf(525, 0.001), 0.69, 0.006],
  ["problem 2, weekly", 100 * normCdf(-0.375 / errorOf(52)), 34, 0.5],
  ["problem 2, daily", 100 * normCdf(-0.375 / errorOf(252)), 19, 0.5],
  ["problem 2, a hundred deals", 37.5 / (10 * errorOf(52)), 4.1, 0.05],
  ["problem 4", (VEGA / 0.4) * (0.2 ** 2 - 0.18 ** 2), 0.71, 0.005],
  ["problem 5, factor 2", 0.5 * (Math.SQRT2 + Math.SQRT1_2), 1.06, 0.005],
];
