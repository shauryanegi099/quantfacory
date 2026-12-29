import type { Fact } from "@/lib/lesson-types";
import { normCdf } from "@/lib/quant/normal";
import { blackScholes, digital, greeks } from "@/lib/quant/options";
import { CALL } from "../11-1/maths";
import { above, aboveByValue, byCargo, reading } from "./maths";

const base = reading(100, 0.2);
const long = reading(100, 0.4, 10);
const wild = reading(100, 0.6);
const atForward = (T: number) => blackScholes({ ...CALL, r: 0, T });

export const facts: Fact[] = [
  ["guess: ships-and-cargo", 100 * byCargo(40), 73, 0.5],
  ["guess: hundred-futures", base.average, 119.6, 0.05],
  ["guess: delta-and-chance-part-ways", 100 * long.chance, 41, 0.5],
  ["large ships with 80", 100 * byCargo(80), 84, 0.5],
  ["N(d2)", base.chance, 0.5596, 0.00005],
  ["N(d1)", base.value, 0.6368, 0.00005],
  ["delta", greeks(CALL).delta, 0.6368, 0.00005],
  ["put, pays under Q", 100 * normCdf(-(0.05 - 0.02) / 0.2), 44, 0.05],
  ["put, delta", greeks({ ...CALL, kind: "put" }).delta, -0.3632, 0.00005],
  ["average where it pays", base.average, 119.63, 0.005],
  ["received", base.received, 63.68, 0.005],
  ["paid", base.paid, 53.23, 0.005],
  ["price", base.price, 10.45, 0.005],
  ["average gain at expiry", base.chance * (base.average - 100), 11, 0.05],
  ["wrong product: share times N(d2)", 100 * base.chance, 55.96, 0.005],
  ["real chance at 12%", 100 * above(100, 1, 0.12, 0.2), 69, 0.2],
  ["real chance at 8%", 100 * above(100, 1, 0.08, 0.2), 62, 0.3],
  ["growth in the share measure", 100 * (0.05 + 0.04), 9, 1e-9],
  ["chance at growth 9%", above(100, 1, 0.09, 0.2), 0.6368, 0.00005],
  ["strike 130, by number", 100 * reading(130, 0.2).chance, 12.3, 0.05],
  ["strike 130, by price", 100 * reading(130, 0.2).value, 16.8, 0.05],
  ["60%, by number", 100 * wild.chance, 41, 0.5],
  ["60%, by price", 100 * wild.value, 65, 0.5],
  ["10 years, 40%: delta", long.value, 0.85, 0.005],
  ["20 years, 40%: delta", aboveByValue(100, 20, 0.05, 0.4), 0.93, 0.005],
  ["20 years, 40%: Q", 100 * above(100, 20, 0.05, 0.4), 37, 0.5],
  ["10 years, 20%: Q", 100 * above(100, 10, 0.05, 0.2), 68, 0.5],
  ["10 years, 40%, real growth 8%", 100 * above(100, 10, 0.08, 0.4), 50, 1e-6],
  ["10 years, 40%: average where it pays", long.average, 344, 0.5],
  ["digital for 100,000", 100000 * digital(CALL), 53232, 1],
  ["digital with the delta", 100000 * Math.exp(-0.05) * base.value, 60577, 1],
  ["difference", 100000 * Math.exp(-0.05) * (base.value - base.chance), 7345, 1],
  ["1,000 calls: shares", 1000 * base.value, 637, 0.5],
  ["1,000 calls: shares in money", 1000 * base.received, 63683, 1],
  ["1,000 calls: loan", 1000 * base.paid, 53232, 1],
  ["1,000 calls: price", 1000 * base.price, 10451, 1],
  ["problem 1, price", 100 * 0.4496 - 110 * Math.exp(-0.05) * 0.372, 6.04, 0.01],
  ["problem 1, average", (100 * Math.exp(0.05) * 0.4496) / 0.372, 127.06, 0.01],
  ["problem 2, one year", atForward(1), 7.97, 0.005],
  ["problem 2, one month, exact", atForward(1 / 12), 2.3, 0.005],
  ["problem 2, one month, rule", 0.4 * 100 * 0.2 * Math.sqrt(1 / 12), 2.31, 0.005],
  ["problem 5, first limit", (0.05 + 0.08) / 0.4, 0.325, 1e-9],
  ["problem 5, second limit", (0.05 - 0.08) / 0.4, -0.075, 1e-9],
  ["problem 5, N(d1) for 100 years", aboveByValue(100, 100, 0.05, 0.4), 0.9994, 0.00005],
  ["problem 5, N(d2) for 100 years", above(100, 100, 0.05, 0.4), 0.2266, 0.00005],
  ["problem 5, price", blackScholes({ ...CALL, sigma: 0.4, T: 100 }), 99.79, 0.005],
  ["fit: true frequency", 100 * normCdf((0.1 * 0.25) / 0.1), 59.9, 0.05],
  ["years for 621 quarters", 621 / 4, 155, 0.5],
  ["skew of 0.1 points per unit of strike, digital", 100 * greeks(CALL).vega * 0.001 * Math.exp(0.05), 3.9, 0.05],
];
