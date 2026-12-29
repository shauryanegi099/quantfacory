import type { Fact } from "@/lib/lesson-types";
import { A, D, desk, EXTRA, oneCurve, OVERNIGHT, overnightSwap, parRates, START, term, threeWays, YEARS } from "./maths";

const quotes = parRates(term(EXTRA));
const single = oneCurve(quotes);
const annuity = single.reduce((a, b) => a + b, 0);
const roof = [1, 2, 3, 4, 5].map((k) => 100 * (1.05 / 1.03) ** k);
const old = threeWays(0.01, EXTRA);
const high = threeWays(0.06, EXTRA);
const offer = threeWays(0.036, EXTRA);

export const facts: Fact[] = [
  ["guess: floating-side-and-its-extra", (threeWays(0, EXTRA).both - threeWays(0, EXTRA).overnight) / 1e6, 1.12, 0.005],
  ["guess: old-swap-two-curves", (old.both - old.termOnly) / 1000, 73, 0.5],
  ["guess: extra-walks-away", -desk(0, 0.015).both / 1e6, 5.3, 0.05],
  ["the desk is flat on the first day", desk(0, START).both, 0, 1e-4],
  ["D1", D[0], 0.9804, 0.00005],
  ["D2", D[1], 0.9518, 0.00005],
  ["D3", D[2], 0.9152, 0.00005],
  ["D4", D[3], 0.8716, 0.0001],
  ["annuity", A, 3.7191, 0.00005],
  ["annuity, single curve", annuity, 3.693, 0.0006],
  ["overnight swap", 100 * overnightSwap, 3.45, 0.005],
  ["term swap", 100 * quotes[YEARS - 1], 3.75, 0.005],
  ["term swap, extra of 2 points", 100 * parRates(term(0.02))[YEARS - 1], 5.45, 0.005],
  ["quote, 1 year", 100 * quotes[0], 2.3, 1e-9],
  ["quote, 2 years", 100 * quotes[1], 2.7926, 0.00005],
  ["quote, 3 years", 100 * quotes[2], 3.2771, 0.00005],
  ["quote, 4 years", 100 * quotes[3], 3.7512, 0.00005],
  ["old swap, two curves, millions", old.both / 1e6, 10.23, 0.005],
  ["old swap, single curve, millions", old.termOnly / 1e6, 10.16, 0.005],
  ["old swap, the offer is too low by", old.both - 10.19e6, 42_000, 100],
  ["old swap at 1%, extra of 2 points: error, millions", (threeWays(0.01, 0.02).both - threeWays(0.01, 0.02).termOnly) / 1e6, 0.76, 0.005],
  ["swap at 6%, error", high.termOnly - high.both, 59_816, 1],
  ["pay 3.60%, two curves", offer.both, 562_000, 500],
  ["pay 3.60%, overnight only", offer.overnight, -553_000, 500],
  ["single curve, error of forward rate in year 4, points", 100 * (single[2] / single[3] - 1 - OVERNIGHT[3] - EXTRA), 0.0092, 0.0001],
  ["DV01 of a new swap to the term quotes", 1e4 * A, 37_191, 0.5],
  ["roof, all payments", roof.reduce((a, b) => a + b, 0), 529.89, 0.005],
  ["roof, year 1", roof[0], 101.94, 0.005],
  ["roof, year 3", roof[2], 105.94, 0.005],
  ["roof, year 5", roof[4], 110.09, 0.005],
  ["problem 1: fair rate", (100 * (0.03 * 0.975 + 0.036 * 0.945)) / 1.92, 3.295, 0.0005],
  ["problem 1: short cut", (100 * 0.055) / 1.92, 2.865, 0.0005],
  ["problem 1: value", 1e7 * 0.006 * 0.945, 56_700, 1e-6],
  ["problem 2: second forward rate", (3.5 * 1.91 - 3.2 * 0.97) / 0.94, 3.81, 0.0005],
  ["problem 2: overnight, year 1", 100 * (1 / 0.97 - 1), 3.093, 0.0005],
  ["problem 2: overnight, year 2", 100 * (0.97 / 0.94 - 1), 3.191, 0.0006],
  ["problem 2: basis, year 1", 3.2 - 100 * (1 / 0.97 - 1), 0.107, 0.0005],
  ["problem 2: basis, year 2", (3.5 * 1.91 - 3.2 * 0.97) / 0.94 - 100 * (0.97 / 0.94 - 1), 0.618, 0.0005],
  ["problem 4: difference after one point", 1e6 * (A - annuity), 27_000, 500],
  ["problem 4: relative error of the hedge, %", 100 * (1 - annuity / A), 0.7, 0.05],
  ["problem 5: error, millions", 100 * (quotes[3] - 0.01) * (annuity - A), -0.073, 0.0005],
];
