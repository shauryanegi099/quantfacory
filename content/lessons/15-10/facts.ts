import type { Fact } from "@/lib/lesson-types";
import { createRng } from "@/lib/quant/rng";
import { averageCall, backwards, monthlyVegas, Tape, TRIP, workFor } from "./maths";

/** The trip, worked out again without the sheet. */
const price = (t: typeof TRIP) => (t.km * t.perKm + t.hours * t.wage) / t.pupils + t.entry;
const inPrice = (name: keyof typeof TRIP, base = TRIP, h = 1e-4) => (price({ ...base, [name]: base[name] + h }) - price({ ...base, [name]: base[name] - h })) / (2 * h);
/** One path of the call, z = 0.5. */
const path = (S: number, sigma: number, r: number) => Math.exp(-r) * Math.max(S * Math.exp(r - sigma ** 2 / 2 + 0.5 * sigma) - 100, 0);
const h = 1e-5;
/** Multiplications of a chain with the given sizes, counted one by one. */
const count = (sizes: number[], fromResult: boolean) => {
  let total = 0;
  const left = [...sizes];
  while (left.length > 2) {
    const k = fromResult ? 1 : left.length - 2;
    total += left[k - 1] * left[k] * left[k + 1];
    left.splice(k, 1);
  }
  return total;
};
const inside = Array(12).fill(100);
const vegas = monthlyVegas(createRng(77), 300_000);
const all = vegas.reduce((a, b) => a + b, 0);
/** Steps and arrows of the call on twelve month ends, as in the Python cell: the log starts from 0 there. */
const tape = new Tape();
averageCall(tape, Array(12).fill(0.2), Array(12).fill(0.3));
const arrows = tape.work().sweep / 2;
const ratio = workFor(14).back;
const bestGap = (n: number) => {
  let [best, at] = [Infinity, 0];
  for (let k = 1; k <= n; k++) if (n / k + k < best) [best, at] = [n / k + k, k];
  return { best, at };
};

export const facts: Fact[] = [
  ["guess: which-end-first", count([1, ...inside, 100], true) / 1000, 120, 1e-9],
  ["guess: all-slopes-at-once", workFor(100).back, 4, 0.25],
  ["price of the trip", price(TRIP), 20, 1e-9],
  ["trip: km", inPrice("km"), 0.03, 1e-6],
  ["trip: cost per km", inPrice("perKm"), 6.67, 0.005],
  ["trip: hours", inPrice("hours"), 1, 1e-6],
  ["trip: wage", inPrice("wage"), 0.27, 0.005],
  ["trip: pupils", inPrice("pupils"), -0.47, 0.005],
  ["trip: entry", inPrice("entry"), 1, 1e-6],
  ["trip: walk back, pupils", backwards(TRIP).pupils ?? 0, -0.467, 0.0005],
  ["trip: pupils, with 15 of them", inPrice("pupils", { ...TRIP, pupils: 15 }), -1.87, 0.005],
  ["trip: 0.10 more per km", 0.1 * 200 / 30, 0.67, 0.005],
  ["path: value", path(100, 0.2, 0.05), 13.206, 0.0005],
  ["path: last price", 100 * Math.exp(0.13), 113.88, 0.005],
  ["path: slope in S", (path(100 + h, 0.2, 0.05) - path(100 - h, 0.2, 0.05)) / (2 * h), 1.083, 0.0005],
  ["path: slope in sigma", (path(100, 0.2 + h, 0.05) - path(100, 0.2 - h, 0.05)) / (2 * h), 32.5, 0.005],
  ["path: slope in r", (path(100, 0.2, 0.05 + h) - path(100, 0.2, 0.05 - h)) / (2 * h), 95.12, 0.005],
  ["path: sigma forwards, third line", Math.exp(0.13) * 0.3, 0.342, 0.0005],
  ["path: sigma forwards, fourth line", 100 * Math.exp(0.13) * 0.3, 34.16, 0.006],
  ["path: back, second line", Math.exp(0.13) * 100 * Math.exp(-0.05), 108.33, 0.005],
  ["path: back, sigma", 0.5 * 108.33 - 0.2 * 108.33, 32.5, 0.005],
  ["path: back, r", 108.33 - 0.9512 * 13.883, 95.12, 0.01],
  ["tables, from the inputs", count([1, ...inside, 100], false), 11_010_000, 1e-6],
  ["tables, factor", 11_010_000 / 120_000, 92, 0.3],
  ["one input, 100 results, from the input", count([100, ...inside, 1], false), 120_000, 1e-6],
  ["one input, 100 results, from the result", count([100, ...inside, 1], true), 11_010_000, 1e-6],
  ["both 100", count([100, ...inside, 100], true), 12_000_000, 1e-6],
  ["work of the walk back, 14 inputs", ratio, 4.1, 0.06],
  ["work of bumps, 14 inputs", 1 + 2 * 14, 29, 1e-9],
  ["work of walks forwards, 14 inputs", workFor(14).forwards, 45, 0.1],
  ["work of bumps, 100 inputs", workFor(100).bumps, 201, 1e-9],
  ["work of walks forwards, 100 inputs", workFor(100).forwards, 320, 0.5],
  ["work of the walk back, 1,000 inputs", workFor(1000).back, 4.2, 0.05],
  ["arrows per step", arrows / tape.work().program, 1.57, 0.02],
  ["Python: walk back per program", (2 * 198) / 127, 3.1, 0.02],
  ["vega of month 1", vegas[0], 5.1, 0.12],
  ["vega of month 12, below 0.1", vegas[11], 0.04, 0.02],
  ["sum of the vegas", all, 23, 0.25],
  ["share of the first three months, %", (100 * (vegas[0] + vegas[1] + vegas[2])) / all, 56, 0.6],
  ["share of the last three months, %", (100 * (vegas[9] + vegas[10] + vegas[11])) / all, 2, 0.4],
  ["10,000 options, one point of volatility", 10_000 * 23.0 * 0.01, 2300, 1e-6],
  // Five lines hold one number per path in the first month, six in the other eleven, three at the end; the mean is one number
  ["memory of the tape, MB", ((5 + 11 * 6 + 4) * 100_000 * 8) / 1e6, 60, 0.1],
  ["500 options backwards, seconds", 0.1 * (1 + 500 * (workFor(14).back - 1)), 157, 1],
  ["500 options forwards, seconds", 0.1 * workFor(14).back, 0.4, 0.02],
  ["1,000 inputs, bumps, minutes", (3 * 2001) / 60, 100, 0.1],
  ["1,000 inputs, back, seconds", 3 * workFor(1000).back, 12.6, 0.1],
  ["root of 4, slope", (Math.sqrt(4 + h) - Math.sqrt(4 - h)) / (2 * h), 0.25, 1e-6],
  ["problem 1: slope in b", ((2 + 3 + h) * (3 + h) - (2 + 3 - h) * (3 - h)) / (2 * h), 8, 1e-6],
  ["problem 2: bumps for 400 inputs, s", 2 * 801, 1602, 1e-9],
  ["problem 2: 20 by 20 with walks, s", 2 * (1 + 20 * 3), 122, 1e-9],
  ["problem 2: 20 by 20 with bumps, s", 2 * 41, 82, 1e-9],
  ["problem 5: best gap", bestGap(10_000).at, 100, 1e-9],
  ["problem 5: values kept", bestGap(10_000).best, 200, 1e-9],
];
