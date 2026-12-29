import type { Fact } from "@/lib/lesson-types";
import { formula, monthsTo, run } from "./maths";

const thirty = run(200, 0.05, 360);
const interest = (from: number, to: number) => thirty.interest.slice(from + 1, to + 1).reduce((a, b) => a + b, 0);
const older = run(200, 0.05, 480, 120).balance[480];
const fee = (growth: number, cost: number, years: number) => 1 - ((1 + growth - cost) / (1 + growth)) ** years;
const loan = (amount: number, rate: number, n: number) => (amount * rate) / 12 / (1 - (1 + rate / 12) ** -n);
/** What is left of a loan after k payments, step by step. */
const left = (amount: number, rate: number, n: number, k: number) => run(-loan(amount, rate, n), rate, k).balance[k] + amount * (1 + rate / 12) ** k;

export const facts: Fact[] = [
  ["guess: loop-at-work", run(200, 0.05, 12).balance[12] - 2400, 56, 0.5],
  ["guess: small-fee", 100 * fee(0.05, 0.01, 30), 25, 0.5],
  ["interest per month", 5 / 12, 0.4167, 5e-5],
  ["month 2, interest", thirty.interest[2], 0.83, 0.005],
  ["month 2, balance", thirty.balance[2], 400.83, 0.005],
  ["month 3, interest", thirty.interest[3], 1.67, 0.005],
  ["month 3, balance", thirty.balance[3], 602.5, 0.005],
  ["one year", thirty.balance[12], 2455.77, 0.005],
  ["one year, interest", interest(0, 12), 55.77, 0.005],
  ["10 years", formula(200, 0.05, 120), 31056, 0.5],
  ["20 years", formula(200, 0.05, 240), 82207, 0.5],
  ["30 years", formula(200, 0.05, 360), 166452, 0.5],
  ["40 years", formula(200, 0.05, 480), 305204, 0.5],
  ["30 years, step by step", thirty.balance[360], 166451.73, 0.005],
  ["30 years, interest", interest(0, 360), 94452, 0.5],
  ["interest in the last ten years", interest(240, 360), 60245, 0.5],
  ["the month in which interest beats the deposit", thirty.interest.findIndex((v) => v > 200), 168, 0],
  ["interest in that month", thirty.interest[168], 200.5, 0.005],
  ["older sister", older, 138752, 0.5],
  ["older sister, share of the younger one's result", (100 * older) / thirty.balance[360], 83, 0.5],
  ["one month, by the formula", formula(200, 0.05, 1), 200, 1e-9],
  ["40 years against 20", formula(200, 0.05, 480) / formula(200, 0.05, 240), 3.7, 0.05],
  ["at 4%", formula(200, 0.04, 360), 138810, 0.5],
  ["what the fee costs the saver", formula(200, 0.05, 360) - formula(200, 0.04, 360), 27642, 0.5],
  ["what the fee costs the saver, percent", 100 * (1 - formula(200, 0.04, 360) / formula(200, 0.05, 360)), 16.6, 0.05],
  ["fee, kept per year", (100 * 1.04) / 1.05, 99.05, 0.005],
  ["fee, 40 years", 100 * fee(0.05, 0.01, 40), 32, 0.5],
  ["fee, climb in the first year, points", 100 * fee(0.05, 0.01, 1), 0.95, 0.005],
  ["fee, climb in the last year, points", 100 * (fee(0.05, 0.01, 40) - fee(0.05, 0.01, 39)), 0.66, 0.005],
  ["fee of 2%", 100 * fee(0.05, 0.02, 30), 44, 0.5],
  ["fee of 2%, kept", 100 * (1 - fee(0.05, 0.02, 30)), 56, 0.5],
  ["daily trading, kept", 0.9995 ** 252, 0.8816, 5e-5],
  ["daily trading, lost percent", 100 * (1 - 0.9995 ** 252), 11.8, 0.05],
  ["daily trading, after a gain of 10%", 1.1 * 0.9995 ** 252, 0.97, 0.0005],
  ["weekly trading, kept", 0.9995 ** 52, 0.9743, 5e-5],
  ["weekly trading, after a gain of 10%", 100 * (1.1 * 0.9995 ** 52 - 1), 7.2, 0.05],
  ["months to 100,000", monthsTo(100_000, 200, 0.05), 271, 0],
  ["one deposit before", formula(200, 0.05, 270), 99505, 0.5],
  ["years and months to 100,000", 22 * 12 + 7, 271, 0],
  ["rate typed as 5, number of digits", Math.floor(Math.log10(formula(200, 5, 360))) + 1, 58, 0],
  ["prices rise by 2%", formula(200, 0.05, 360) / 1.02 ** 30, 91893, 0.5],
  ["361 deposits", formula(200, 0.05, 361) - formula(200, 0.05, 360), 893.55, 0.005],
  ["loan for the oven", loan(12_000, 0.06, 36), 365.06, 0.005],
  ["loan for the oven, all payments", 36 * loan(12_000, 0.06, 36), 13142.28, 0.005],
  ["loan for the oven, interest", 36 * loan(12_000, 0.06, 36) - 12_000, 1142.28, 0.005],
  ["loan for the oven, nothing left at the end", left(12_000, 0.06, 36, 36), 0, 1e-6],
  ["house, v to the 180", (1 + 0.05 / 12) ** -180, 0.473, 0.0005],
  ["house, still owed halfway, step by step", (100 * left(300_000, 0.05, 360, 180)) / 300_000, 68, 0.5],
  ["yearly fee of 2% on 7%", 10_000 * 1.05 ** 20, 26533, 0.5],
  ["growth of 7%", 10_000 * 1.07 ** 20, 38697, 0.5],
  ["a fifth of the profit", 10_000 + 0.8 * 10_000 * (1.07 ** 20 - 1), 32957, 0.5],
  ["a growth at which both managers cost the same", 1.8026 - 0.02 - (0.2 + 0.8 * 1.8026 ** 20) ** (1 / 20), 0, 1e-4],
  ["what manager A takes in all at that growth, percent", 100 * (1 - (1.7826 / 1.8026) ** 20), 20, 0.05],
  ["first guess for the cost of the loan", 12_000 * 0.06 * 3, 2160, 1e-9],
  ["yearly fee without growth", 100 * (1 - 0.98 ** 20), 33, 0.5],
];
