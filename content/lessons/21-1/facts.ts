import type { Fact } from "@/lib/lesson-types";
import { COLS, fetches, growth, kept32, LINE, reading, ROWS } from "./maths";

const count = (order: "rows" | "cols" | "shuffled", room: number, seed = 2) => fetches(reading(order, ROWS, COLS, seed), LINE, room).total[ROWS * COLS];
const LOT = 75 * 25_000;
/** The first number of lots whose value no longer fits, found by trying. */
let lots = 0;
while (kept32(lots * LOT, true) === lots * LOT) lots++;
const fixed = Array.from({ length: 999 }, (_, i) => 1000 * (i + 1)).reduce((a, b) => a + b, 0);
/** The float sum of the program, again. */
let float = 0;
for (let i = 0; i < 10_000_000; i++) float = Math.fround(float + Math.fround(0.01));

export const facts: Fact[] = [
  ["guess: rows-or-columns", count("cols", 4), 384, 0],
  ["guess: room-to-grow", growth(64, "double").copies[64], 63, 0],
  ["guess: thirty-two-bits", lots, 1146, 0],
  ["trips along the rows", count("rows", 4), 48, 0],
  ["trips down the columns with room for 16", count("cols", 16), 48, 0],
  ["trips down the columns with room for 15", count("cols", 15), 384, 0],
  ["shuffled reads that need a trip", (10 * count("shuffled", 16)) / 384, 7, 0.1],
  ["copies with four places more", growth(64, "fixed", 4).copies[64], 480, 0],
  ["value after 1,146 lots", kept32(1146 * LOT, true), -2_146_217_296, 0],
  ["value after 3,000 lots, billions", kept32(3000 * LOT, true) / 1e9, 1.33, 0.005],
  ["true value after 3,000 lots, billions", (3000 * LOT) / 1e9, 5.6, 0.03],
  ["2,291 lots without a sign", kept32(2291 * LOT, false), 657_704, 0],
  ["1,200 lots in 32 bits", kept32(1200 * LOT, true), -2_044_967_296, 0],
  ["float sum is too low by", 100_000 - float, 4319, 0.5],
  ["pharmacy sorted, seconds", 20 * 60 + 320 * 2, 1840, 0],
  ["pharmacy unsorted, seconds", 320 * 60 + 320 * 2, 19_840, 0],
  ["pharmacy unsorted, hours", 19_840 / 3600, 5.5, 0.02],
  ["risk sum over records, ms", (2e6 * 1 + 2e6 * 10) / 1e6, 22, 1e-9],
  ["risk sum over a column, ms", (2e6 * 1 + (2e6 / 16) * 10) / 1e6, 3.25, 1e-9],
  ["copy of all trades, MB", (2e6 * 128) / 1e6, 256, 1e-9],
  ["a million paths, GB", (1e6 * 252 * 8) / 1e9, 2.0, 0.02],
  ["report after the swap, minutes", (8 * 60 * (1 + 10 / 16)) / 11, 71, 0.1],
  ["100,000 paths, MB", (100_000 * 252 * 8) / 1e6, 201.6, 1e-9],
  ["32 bits of microseconds, minutes", 2 ** 32 / 1e6 / 60, 71.6, 0.05],
  ["63 bits of nanoseconds, years", 2 ** 63 / 1e9 / 86_400 / 365.25, 292, 0.5],
  ["copies for a million, doubling", growth(1_000_000, "double").copies[1_000_000], 1_048_575, 0],
  ["copies for a million, fixed steps", fixed, 499_500_000, 0],
  ["fixed against doubling", fixed / 1_048_575, 476, 0.5],
];
