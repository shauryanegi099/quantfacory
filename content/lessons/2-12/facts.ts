import type { Fact } from "@/lib/lesson-types";
import { normCdf, normInv, normPdf } from "@/lib/quant/normal";
import { blackScholes, digital } from "@/lib/quant/options";
import { mostLate, SHAPES } from "./maths";

const base = { S: 100, K: 100, T: 1, r: 0.05, sigma: 0.2 };
const cantelli = (k: number) => 1 / (1 + k * k);
const kAny = (p: number) => Math.sqrt(1 / p - 1);

export const facts: Fact[] = [
  ["guess: markov-budget", Math.floor((100 * 8) / 20), 40, 1e-9],
  ["guess: jensen-gap", 120 / (60 / 30 + 60 / 90), 45, 1e-9],
  ["guess: tail-caps", 100 / 4 ** 2, 6.25, 1e-9],
  ["late calls at 40 minutes", mostLate(100, 8, 40), 20, 1e-9],
  ["ordinary service beyond 20 minutes, in %", 100 * Math.exp(-20 / 8), 8, 0.3],
  ["contract with the spread, in %", 100 * cantelli((20 - 8) / 3), 5.9, 0.05],
  ["average minutes for the drive", (120 + 40) / 2, 80, 1e-9],
  ["two values, average payoff", (20 + 0) / 2, 10, 1e-9],
  ["cloud, average payoff", 20 * normPdf(0), 7.98, 0.005],
  ["average log of plus or minus 50%", (Math.log(1.5) + Math.log(0.5)) / 2, -0.144, 5e-4],
  ["bell curve beyond 2, in %", 100 * SHAPES.normal.tail(2), 4.6, 0.06],
  ["bell curve beyond 3, in %", 100 * SHAPES.normal.tail(3), 0.27, 0.005],
  ["bell curve beyond 4, in %", 100 * SHAPES.normal.tail(4), 0.006, 0.0005],
  ["fat tails beyond 2, in %", 100 * SHAPES.fat.tail(2), 4.1, 0.05],
  ["fat tails beyond 3, in %", 100 * SHAPES.fat.tail(3), 1.4, 0.05],
  ["fat tails beyond 4, in %", 100 * SHAPES.fat.tail(4), 0.62, 0.005],
  ["fat tails against the bell curve at 4", SHAPES.fat.tail(4) / SHAPES.normal.tail(4), 100, 4],
  ["cap against the bell curve at 4", 1 / 16 / SHAPES.normal.tail(4), 1000, 20],
  ["payoff at the forward, today", Math.exp(-0.05) * (100 * Math.exp(0.05) - 100), 4.88, 0.005],
  ["time value", blackScholes(base) - Math.exp(-0.05) * (100 * Math.exp(0.05) - 100), 5.57, 0.005],
  ["buffer, bell curve", 10_000 * normInv(0.99), 23_263, 1],
  ["buffer, any shape", 10_000 * kAny(0.01), 99_499, 1],
  ["one in how many days", 1 / normCdf(-4), 31_574, 1],
  ["in years", 1 / normCdf(-4) / 252, 125, 0.5],
  ["cost of the unknown shape at 5%", kAny(0.05) / normInv(0.95), 2.7, 0.06],
  ["cost of the unknown shape at 0.1%", kAny(0.001) / normInv(0.999), 10, 0.3],
  ["digital at 20% volatility", digital(base), 0.532, 5e-4],
  ["digital at 40% volatility", digital({ ...base, sigma: 0.4 }), 0.447, 5e-4],
  ["loaves for any shape", 200 + 20 * kAny(0.05), 287.2, 0.05],
  ["loaves for the bell curve", 200 + 20 * 1.645, 232.9, 1e-9],
  ["one option on the average", (20 + 0 + 0 + 0) / 4, 5, 1e-9],
];
