import type { Fact } from "@/lib/lesson-types";
import { call, dot, FOUR, NEED, pair, portfolioVol, PRICES, RECIPES, solve2, times, turned } from "./maths";

const list = times(RECIPES, [5, 3]);
const perTray = times(turned(RECIPES), PRICES);
const [short, long] = [call(100, 0.25), call(100, 2)];
const mix = solve2([short.gamma, long.gamma], [short.vega, long.vega], NEED.gamma, NEED.vega);
const only = NEED.gamma / short.gamma;
const near = call(100, 0.3);
const wide = solve2([short.gamma, near.gamma], [short.vega, near.vega], NEED.gamma, NEED.vega);
const off = solve2([short.gamma, near.gamma], [short.vega, 1.01 * near.vega], NEED.gamma, NEED.vega);
const bought = mix[0] * short.delta + mix[1] * long.delta;
const angle = Math.acos(0.8);
const crowd = (n: number) => portfolioVol(Array(n).fill(1 / n), Array(n).fill(0.3), Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 1 : 0.25))));

export const facts: Fact[] = [
  ["guess: risk-arrows", 100 * portfolioVol([1, 1], [0.1, 0.1], pair(0)), 14.1, 0.05],
  ["guess: two-lines-meet", (100 * only * short.vega) / NEED.vega, 25, 1e-6],
  ["flour", list[0], 13, 0],
  ["tomatoes", list[1], 27, 0],
  ["cheese", list[2], 5, 0],
  ["cost of the list", dot(list, PRICES), 117, 0],
  ["one tray of lasagne", perTray[0], 18, 0],
  ["one tray of soup", perTray[1], 9, 0],
  ["cost by trays", dot(perTray, [5, 3]), 117, 0],
  ["portfolio return", dot([0.6, 0.4], [0.05, -0.01]), 0.026, 1e-12],
  ["60/40, correlation -0.2", portfolioVol([0.6, 0.4], [0.2, 0.1], pair(-0.2)), 0.1187, 5e-5],
  ["60/40, correlation 0.6", portfolioVol([0.6, 0.4], [0.2, 0.1], pair(0.6)), 0.1475, 5e-5],
  ["60/40, variances alone", 0.36 * 0.04 + 0.16 * 0.01, 0.016, 1e-12],
  ["60/40, covariance part", 2 * 0.6 * 0.4 * -0.2 * 0.02, -0.00192, 1e-12],
  ["60/40, variance", 0.016 - 0.00192, 0.01408, 1e-12],
  ["volatilities averaged", 0.6 * 0.2 + 0.4 * 0.1, 0.16, 1e-12],
  ["stocks that fit into 12% by averaging", 0.2 * 0.2 + 0.8 * 0.1, 0.12, 1e-12],
  ["the four, volatility", portfolioVol(FOUR.w, FOUR.vols, FOUR.corr), 0.1031, 5e-5],
  ["the four, average", dot(FOUR.w, FOUR.vols), 0.15, 1e-9],
  ["need, gamma", NEED.gamma, 18.76, 0.005],
  ["need, vega", NEED.vega, 37524, 0.5],
  ["short gamma", short.gamma, 0.03929, 5e-6],
  ["short vega", short.vega, 19.64, 0.005],
  ["long gamma", long.gamma, 0.01248, 5e-6],
  ["long vega", long.vega, 49.91, 0.005],
  ["gamma only", only, 478, 0.5],
  ["gamma only, vega left", NEED.vega - only * short.vega, 28143, 0.5],
  ["gamma only, loss for 3 points", (NEED.vega - only * short.vega) * 0.03, 844, 0.5],
  ["mix, short", mix[0], 273, 0.5],
  ["mix, long", mix[1], 644, 0.5],
  ["same expiry, vega over gamma at 100", short.vega / short.gamma, 500, 1e-6],
  ["same expiry, vega over gamma at 110", call(110, 0.25).vega / call(110, 0.25).gamma, 500, 1e-6],
  ["two years, vega over gamma", long.vega / long.gamma, 4000, 1e-6],
  ["share of gamma, short", (mix[0] * short.gamma) / NEED.gamma, 4 / 7, 1e-9],
  ["share of gamma, long", (mix[1] * long.gamma) / NEED.gamma, 3 / 7, 1e-9],
  ["close expiries, short", wide[0], -6686, 0.5],
  ["close expiries, long", wide[1], 7871, 0.5],
  ["delta of the calls bought", bought, 600, 0.5],
  ["shares left after the hedge", 1000 * call(100, 1).delta - bought, 37, 0.5],
  ["one year, vega over gamma", NEED.vega / NEED.gamma, 2000, 1e-6],
  ["second vega 1% higher, short", off[0] / wide[0] - 1, -0.06, 0.005],
  ["second vega 1% higher, long", off[1] / wide[1] - 1, -0.06, 0.005],
  ["return without the third", dot([0.5, 0.3], [0.04, -0.02]), 0.014, 1e-12],
  ["return with the third", 0.014 + 0.2 * 0.01, 0.016, 1e-12],
  ["third return for zero", -0.014 / 0.2, -0.07, 1e-12],
  ["20 stocks", crowd(20), 0.161, 0.0005],
  ["400 stocks, near the floor", crowd(400), 0.15, 0.001],
  ["angle of 0.8", (angle * 180) / Math.PI, 36.9, 0.05],
  ["twice the angle of 0.8", (2 * angle * 180) / Math.PI, 73.7, 0.05],
  ["smallest third correlation", Math.cos(2 * angle), 0.28, 1e-9],
  ["100 stocks, weight of the diagonal", 100 / 100 ** 2, 0.01, 1e-12],
];
