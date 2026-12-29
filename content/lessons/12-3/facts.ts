import type { Fact } from "@/lib/lesson-types";
import { blackScholes, greeks } from "@/lib/quant/options";
import { bookResult, boats, CALL, crossing, drift, LEGS, perPoint, vegaHedge } from "./maths";

const year = perPoint(100, 1);
const put = perPoint(100, 1, "put");
const month = perPoint(100, 1 / 12);
const week = perPoint(100, 1 / 52);
const h = vegaHedge(1 / 12);
const rentPerGamma = (0.5 * 0.04 * 1e4) / 252;
const at130 = { ...CALL, K: 130 };
const line = (c: typeof CALL, to: number) => blackScholes(c) + greeks(c).vega * (to - 0.2);
const withYield = greeks({ ...CALL, q: 0.03 });

export const facts: Fact[] = [
  ["guess: gust-and-compass", crossing(3, 1), 172, 0.5],
  ["guess: two-hills", perPoint(100, 1 / 6).vega, 0.161, 0.0005],
  ["guess: same-vega-other-gamma", h.gammaBought / h.gammaSold, 12, 0.001],
  ["metres to the side per km", 1000 * drift(1, 1), 17, 0.5],
  ["one degree over 50 km", drift(50, 1), 0.9, 0.05],
  ["half a degree", crossing(3, 0.5), 344, 0.5],
  ["end of the long way, in the picture", boats(600, 3, 1, 5).tilted[LEGS], 10.3, 0.05],
  ["electricity, long contract", 360 * 10 * 0.03, 108, 1e-9],
  ["electricity, short contract", 5 * 10 * 0.03, 1.5, 1e-9],
  ["vega of the call", 100 * year.vega, 37.52, 0.005],
  ["vega by the rule", 0.2 * 1e4 * 0.018762, 37.52, 0.005],
  ["vega for a point", year.vega, 0.375, 0.0005],
  ["rule with a dividend yield", withYield.vega - 0.2 * 1e4 * withYield.gamma, 0, 1e-8],
  ["rho of the call", 100 * year.rho, 53.23, 0.005],
  ["loan in the copy of the call", 100 * year.delta - year.value, 53.23, 0.005],
  ["rho of the put", 100 * put.rho, -41.89, 0.005],
  ["money in the copy of the put", 100 * put.delta - put.value, -41.89, 0.005],
  ["difference of the rhos", 100 * Math.exp(-0.05), 95.12, 0.005],
  ["gamma, week against year", week.gamma / year.gamma, 8, 0.5],
  ["vega, year against week", year.vega / week.vega, 7, 0.3],
  ["calls bought", h.bought, 3275, 0.5],
  ["3.7 times the gamma", month.gamma / year.gamma, 3.7, 0.05],
  ["gamma sold", h.gammaSold, 18.8, 0.05],
  ["gamma bought", h.gammaBought, 225.1, 0.05],
  ["gamma together", h.gammaBought - h.gammaSold, 206.4, 0.05],
  ["eleven times as large", (h.gammaBought - h.gammaSold) / h.gammaSold, 11, 0.001],
  ["vega sold", h.vega, 375, 0.5],
  ["rent sold", rentPerGamma * h.gammaSold, 14.9, 0.05],
  ["rent bought", rentPerGamma * h.gammaBought, 178.7, 0.05],
  ["rent together", rentPerGamma * (h.gammaBought - h.gammaSold), 163.8, 0.05],
  ["quotes up by 1 and 4", bookResult(1 / 12, 0, 1, 4, true), 1100, 50],
  ["quotes down by 1 and 4", bookResult(1 / 12, 0, -1, -4, true), -1100, 50],
  ["rho, month, a quarter point", 1000 * month.rho * 0.25, 11, 0.5],
  ["rho, year, a quarter point", 1000 * year.rho * 0.25, 133, 0.5],
  ["as points of volatility", (1000 * year.rho * 0.25) / (1000 * year.vega), 0.333, 0.03],
  ["strike 130 at 40%", blackScholes({ ...at130, sigma: 0.4 }), 8.29, 0.006],
  ["strike 130 by the rule", line(at130, 0.4), 6.66, 0.005],
  ["strike 130 down to 10%, below zero", Math.sign(line(at130, 0.1)), -1, 0],
  ["gamma, one week", 1000 * week.gamma, 144, 0.5],
  ["vega, one week", 1000 * week.vega, 55, 0.5],
  ["typical day of gamma", 93.8 * 2 * 0.2 * 0.2 * (1 / 252) * 1000 * Math.SQRT1_2, 21, 0.2],
  ["rho with the future held fixed", -year.value, -10.45, 0.005],
  ["vega, three months", 100 * perPoint(100, 0.25).vega, 19.64, 0.005],
  ["problem 1", 500 * 19.64 * -0.03, -294.6, 0.05],
  ["problem 3, year quote", 4 * Math.sqrt(1 / 12), 1.15, 0.006],
  ["problem 3, gain", (3275 * 11.458 * 4 - 1000 * 37.524 * 4 * Math.sqrt(1 / 12)) / 100, 1068, 0.5],
  ["problem 4, gamma", 1000 * (month.gamma - year.gamma), 49.99, 0.006],
  ["problem 4, vega", 1000 * (month.vega - year.vega), -260.66, 0.005],
  ["problem 4, rent", rentPerGamma * 50, 39.7, 0.05],
  ["problem 5", -(0.5 * 0.2 * 100 * year.vega + 0.05 * 100 * year.rho), -6.41, 0.005],
];
