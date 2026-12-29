import type { Fact } from "@/lib/lesson-types";
import { call, copy, copyOf, discount, MARKET, priceRange, put } from "./maths";

const D = discount();
const c = copyOf(call);
const p = copyOf(put);
const one = copy(1, 0);
const small = { S0: 50, up: 60, down: 45, r: 0.04, T: 1 };
const problem1 = copy(0, 7, small);
/** 1,000 calls sold at 10.00, 667 shares bought, the rest borrowed. */
const desk = (S: number) => 667 * S - 1000 * call(S) - (66700 - 10000) / D;
/** Problem 5: chances-free. Shares, cash and calls with strike 110 that pay 0, 5 and 20 at 90, 105 and 120. */
const shares5 = 5 / 15;
const cash5 = -shares5 * 90 * D;
const calls5 = (20 - (shares5 * 120 + cash5 / D)) / 10;

export const facts: Fact[] = [
  ["guess: build-the-copy", c.price, 9.59, 0.005],
  ["popcorn: a ticket", (3 * 26 - 28) / 5, 10, 1e-9],
  ["popcorn: a bag", (2 * 28 - 26) / 5, 6, 1e-9],
  ["popcorn: group pack", 4 * 10 + 5 * 6, 70, 1e-9],
  ["popcorn: from packs", 1.4 * 26 + 1.2 * 28, 70, 1e-9],
  ["popcorn: tickets in the packs", 1.4 * 2 + 1.2, 4, 1e-9],
  ["popcorn: bags in the packs", 1.4 + 1.2 * 3, 5, 1e-9],
  ["shares", c.shares, 0.6667, 0.00005],
  ["cash", c.cash, -57.07, 0.005],
  ["call", c.price, 9.593, 0.0005],
  ["worth at the top before the loan", c.shares * 120, 80, 1e-9],
  ["put", p.price, 4.72, 0.005],
  ["put: shares", p.shares, -1 / 3, 1e-9],
  ["put: cash", p.cash, 38.05, 0.005],
  ["bank after a year", 100 / D, 105.13, 0.005],
  ["your 90%", D * 0.9 * 20, 17.12, 0.005],
  ["your colleague's 30%", D * 0.3 * 20, 5.71, 0.005],
  ["10%", D * 0.1 * 20, 1.9, 0.005],
  ["70%", D * 0.7 * 20, 13.32, 0.005],
  ["1 if up", one.price, 0.4796, 0.00005],
  ["1 if down", D - one.price, 0.4716, 0.00005],
  ["call from the two", 20 * one.price, 9.59, 0.005],
  ["bare: down", 10 / D, 10.51, 0.005],
  ["bare: up", 10 / D - 20, -9.49, 0.005],
  ["covered", (10 - c.price) / D, 0.43, 0.005],
  ["desk: shares", 667 * 100, 66700, 0],
  ["desk: debt after a year", 56700 / D, 59607, 0.5],
  ["desk: up", desk(120), 433, 0.5],
  ["desk: down", desk(90), 423, 0.5],
  ["sell at 11", 11 - c.price, 1.41, 0.005],
  ["range: low", priceRange(100, call).low, 4.88, 0.005],
  ["range: high", priceRange(100, call).high, 9.59, 0.005],
  ["range: low at 105", priceRange(105, call).low, 4.88, 0.005],
  ["wider: 130 and 80", copy(30, 0, { ...MARKET, up: 130, down: 80 }).price, 14.34, 0.005],
  ["narrower: 115 and 95", copy(15, 0, { ...MARKET, up: 115, down: 95 }).price, 7.22, 0.005],
  ["problem 1: shares", problem1.shares, -0.4667, 0.00005],
  ["problem 1: cash", problem1.cash, 26.9, 0.005],
  ["problem 1: price", problem1.price, 3.57, 0.005],
  ["problem 2: lower outcome", 106 - 100 / D, 0.87, 0.005],
  ["problem 2: upper outcome", 110 - 100 / D, 4.87, 0.005],
  ["problem 4: share at 105", copyOf(call, { ...MARKET, S0: 105 }).price, 12.93, 0.005],
  ["problem 5: cash", cash5, -28.54, 0.005],
  ["problem 5: calls", calls5, 1, 1e-9],
  ["problem 5: price", shares5 * 100 + cash5 + calls5 * 3.8, 8.6, 0.005],
];
