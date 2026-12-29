import type { Fact } from "@/lib/lesson-types";
import { blackScholes } from "@/lib/quant/options";
import { below, call, chordGap, freeCollar, losing, put, STRATEGIES, total, worth, type Leg } from "./maths";

const cost = (name: string) => total(STRATEGIES[name].legs);
const C = (K: number) => worth(call(K));
const P = (K: number) => worth(put(K));
const at = (name: string, S: number) => total(STRATEGIES[name].legs, S, 0.2, 0) - cost(name);

/** What a school pays for its heating, by contract. */
const units = 50_000;
const school = (market: number, cap = Infinity, floor = 0, fee = 0) => units * (Math.min(Math.max(market, floor), cap) + fee);

const wings: Leg[] = [put(85), call(115)];
const wingCost = total(wings);
const paidWings = 1 - (below(115 + wingCost) - below(85 - wingCost));
/** Average of a function of the final price, by adding up thin strips. */
function average(f: (S: number) => number) {
  let sum = 0;
  for (let i = 0; i < 40_000; i++) {
    const z = -8 + (i + 0.5) * 0.0004;
    sum += f(100 * Math.exp(-0.005 + 0.1 * z)) * Math.exp((-z * z) / 2) * 0.0004;
  }
  return sum / Math.sqrt(2 * Math.PI);
}
const seller = (S: number) => wingCost - total(wings, S, 0.2, 0);
const lost = average((S) => (seller(S) < 0 ? 1 : 0));

/** Slopes of the bank note: flat, half of the rise, flat. Each change is one strike. */
const noteSlopes = [0, 0.5, 0];
const five = { S: 100, T: 5, r: 0.04, sigma: 0.2 };
const bond = 100 * Math.exp(-0.2);
const smallTent = C(98) - 2 * C(100) + C(102);

export const facts: Fact[] = [
  ["guess: stack-the-legs", 5 - cost("straddle"), -2.98, 0.005],
  ["guess: fair-straddle", 100 * losing("straddle"), 58, 0.5],
  ["guess: bend-the-line", noteSlopes.filter((m, i) => i > 0 && m !== noteSlopes[i - 1]).length, 2, 0],
  ["straddle", cost("straddle"), 7.98, 0.005],
  ["straddle, average payoff", average((S) => Math.abs(S - 100)), 7.98, 0.005],
  ["call at 100", C(100), 3.99, 0.005],
  ["call at 110", C(110), 0.95, 0.005],
  ["call at 90", C(90), 10.71, 0.005],
  ["call spread", cost("spread"), 3.03, 0.005],
  ["butterfly", cost("butterfly"), 3.69, 0.005],
  ["strangle", cost("strangle"), 3.95, 0.005],
  ["put at 95", P(95), 1.89, 0.005],
  ["free collar, upper strike", freeCollar(), 105.62, 0.005],
  ["free collar, cost of the options", total(STRATEGIES.collar.legs) - 100, 0, 1e-6],
  ["given up at 115", 115 - freeCollar(), 9.38, 0.005],
  ["buyer's average at 30%", total(STRATEGIES.straddle.legs, 100, 0.3) - cost("straddle"), 3.98, 0.005],
  ["buyer's average at 12%", total(STRATEGIES.straddle.legs, 100, 0.12) - cost("straddle"), -3.19, 0.005],
  ["school, mild, market", school(0.12), 6000, 1e-6],
  ["school, normal, market", school(0.2), 10_000, 1e-6],
  ["school, dear, market", school(0.32), 16_000, 1e-6],
  ["school, mild, cap", school(0.12, 0.24, 0, 0.01), 6500, 1e-6],
  ["school, dear, cap", school(0.32, 0.24, 0, 0.01), 12_500, 1e-6],
  ["school, mild, cap and floor", school(0.12, 0.24, 0.17), 8500, 1e-6],
  ["school, dear, cap and floor", school(0.32, 0.24, 0.17), 12_000, 1e-6],
  ["rule of thumb factor", Math.sqrt(2 / Math.PI), 0.798, 0.0005],
  ["rule of thumb, 20% and a quarter", 0.8 * 100 * 0.2 * 0.5, 8, 1e-9],
  ["valley: cash", 20 + 70, 90, 1e-9],
  ["gap of the parabola at 20", chordGap(0.05, 20), 2.5, 1e-9],
  ["gap of the parabola at 10", chordGap(0.05, 10), 0.625, 1e-9],
  ["half a spread on four options", (4 * 0.05) / cost("butterfly"), 0.054, 0.0005],
  ["straddle at 30%", total(STRATEGIES.straddle.legs, 100, 0.3), 11.96, 0.005],
  ["next morning at 105 and 20%", total(STRATEGIES.straddle.legs, 105, 0.2, 0.25 - 1 / 252), 9.07, 0.005],
  ["spread 95/105", C(95) - C(105), 4.82, 0.005],
  ["butterfly at 97", at("butterfly", 97), 3.31, 0.005],
  ["sold straddle at 97", -at("straddle", 97), 4.98, 0.005],
  ["butterfly at 120", at("butterfly", 120), -3.69, 0.005],
  ["sold straddle at 120", -at("straddle", 120), -12.02, 0.005],
  ["wings: collected", wingCost, 0.6, 0.005],
  ["wings: seller loses", 100 * paidWings, 11.7, 0.05],
  ["wings: average loss", average((S) => Math.min(seller(S), 0)) / lost, -4.47, 0.01],
  ["wings: average win", average((S) => Math.max(seller(S), 0)) / (1 - lost), 0.59, 0.005],
  ["wings: average", average(seller), 0, 1e-4],
  ["note: safe part", bond, 81.87, 0.005],
  ["note: call for five years", blackScholes({ ...five, K: 100 }), 26.7, 0.005],
  ["note: share of the rise", (100 * (100 - bond)) / blackScholes({ ...five, K: 100 }), 67.9, 0.05],
  ["note: with a cap at 150", (100 * (100 - bond)) / (blackScholes({ ...five, K: 100 }) - blackScholes({ ...five, K: 150 })), 110.6, 0.1],
  ["note: spread", blackScholes({ ...five, K: 100 }) - blackScholes({ ...five, K: 150 }), 16.39, 0.006],
  ["note: savings instead", 100 * Math.exp(0.2), 122.14, 0.005],
  ["small tent", smallTent, 0.159, 0.0005],
  ["small tent, density", smallTent / 4, 0.0397, 0.0001],
  ["density at 100", Math.exp(-(0.05 ** 2) / 2) / (100 * 0.1 * Math.sqrt(2 * Math.PI)), 0.0398, 0.0001],
  ["big tent over 100", cost("butterfly") / 100, 0.0369, 0.0001],
];
