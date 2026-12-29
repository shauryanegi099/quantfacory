import type { Fact } from "@/lib/lesson-types";
import { boatSplit, DEBT, FIRM, perYear, split, touched } from "./maths";

const base = split(FIRM);
/** share of futures in which the firm is worth less than its debt after a year, with real growth of 6% */
const real = (V: number) => split(V, DEBT, 1, 0.25, 0.06).fails;
const distance = (V: number) => (Math.log(V / DEBT) + 0.06 - 0.25 ** 2 / 2) / 0.25;

export const facts: Fact[] = [
  ["guess: who-gets-the-boat", 100 * (1 - 5 / 10), 50, 1e-9],
  ["boat: owner at 20%", boatSplit(40, 0.2).equity, 10.6, 0.05],
  ["boat: lender at 20%", boatSplit(40, 0.2).debt, 39.4, 0.05],
  ["boat: owner at 40%", boatSplit(40, 0.4).equity, 13.2, 0.05],
  ["boat: lender at 40%", boatSplit(40, 0.4).debt, 36.8, 0.05],
  ["equity", base.equity, 43.96, 0.005],
  ["debt", base.debt, 56.04, 0.005],
  ["safe debt", 70 * Math.exp(-0.15), 60.25, 0.005],
  ["value of the put", 70 * Math.exp(-0.15) - base.debt, 4.21, 0.005],
  ["equity if the debt were safe", 100 - 70 * Math.exp(-0.15), 39.75, 0.005],
  ["spread", 100 * base.spread, 1.45, 0.005],
  ["default under Q", 100 * base.fails, 26.5, 0.05],
  ["delta", base.delta, 0.882, 0.0005],
  ["volatility of the shares", 100 * base.equityVol, 50.2, 0.05],
  ["volatility at 60", 100 * split(60).equityVol, 69.5, 0.05],
  ["volatility at 80", 100 * split(80).equityVol, 57.7, 0.05],
  ["volatility at 140", 100 * split(140).equityVol, 41.5, 0.05],
  ["equity at 80", split(80).equity, 27.2, 0.05],
  ["equity at 60", split(60).equity, 13.1, 0.05],
  ["equity at 140", split(140).equity, 81.2, 0.05],
  ["hedge, share of all equity", (100 * (1 - base.delta)) / base.delta, 13.4, 0.05],
  ["hedge, money", ((1 - base.delta) / base.delta) * base.equity, 5.87, 0.005],
  ["distance to default, 100", distance(100), 1.54, 0.005],
  ["distance to default, 80", distance(80), 0.65, 0.005],
  ["real chance, 100", 100 * real(100), 6.2, 0.05],
  ["real chance, 80", 100 * real(80), 25.8, 0.05],
  ["spread, 3 months, bp", 1e4 * split(100, 70, 0.25).spread, 3.1, 0.05],
  ["spread, 1 year, bp", 1e4 * split(100, 70, 1).spread, 80, 0.5],
  ["spread, 1 month, bp", 1e4 * split(100, 70, 1 / 12).spread, 0.0006, 5e-5],
  ["per year of the loan, 5 years", 100 * perYear(base.fails, 5), 6.2, 0.05],
  ["one month in standard deviations", (Math.log(100 / 70) - 0.00125 / 12) / (0.25 * Math.sqrt(1 / 12)), 4.9, 0.05],
  ["touched, 5 years", 100 * touched(100), 52.7, 0.05],
  ["touched, 1 year", 100 * touched(100, 70, 1), 15.5, 0.05],
  ["at the end, 1 year", 100 * split(100, 70, 1).fails, 7.8, 0.05],
  ["a blow, one month, bp a year", 0.005 * 0.6 * 1e4, 30, 1e-9],
  ["income at 0.1 bp, 100 million, a month", (1e8 * 1e-5) / 12, 83, 0.5],
  ["average loss of a month", (1e8 * 0.005 * 0.6) / 12, 25_000, 1e-6],
  ["exercise: gamble, shareholders", 0.4 * 20, 8, 1e-9],
  ["exercise: gamble, lenders", 0.4 * 70 + 0.6 * 30, 46, 1e-9],
  ["exercise: gamble, firm", 0.4 * 90 + 0.6 * 30, 54, 1e-9],
  ["exercise: 60 owed, equity", split(100, 60).equity, 50.6, 0.05],
];
