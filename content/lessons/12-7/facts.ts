import type { Fact } from "@/lib/lesson-types";
import { blackScholes } from "@/lib/quant/options";
import { afternoon, again, averageTraded, BOOK, byGreeks, greek, MOVES, need, SHARES, sum, total, VOL, worst, worth, type Line } from "./maths";

const [puts, month, week, quarter] = BOOK;
const noPuts = BOOK.slice(1);
const hedgeNoPuts = -sum(noPuts, "delta");
const alone = (l: Line) => worst([l], -greek(l, "delta"));
const vega = (l: Line[]) => sum(l, "vega") / 100;
const [v7, v30, v91] = [vega([week]), vega([puts, month]), vega([quarter])];
const gross = Math.abs(v7) + Math.abs(v30) + Math.abs(v91);
/** The grid of the Basel text: 8% up and down in seven prices, volatility 25% up and down. */
const small = Math.min(...[0, 1, 2, 3, 4, 5, 6].flatMap((i) => [-5, 0, 5].map((p) => again(BOOK, SHARES, -8 + (16 * i) / 6, p))));
const oneDay = blackScholes({ S: 100, K: 100, T: 1 / 365, r: 0.05, sigma: VOL });

export const facts: Fact[] = [
  ["guess: zero-made-of-large-numbers", sum(BOOK, "gamma", 90), -250, 0.5],
  ["guess: map-of-bad-days", again(BOOK, SHARES, -15, 10), -10300, 40],
  ["guess: hedge-that-is-never-finished", averageTraded(100, 400), 2800, 60],
  ["mobile, left", 60 * 20 + 50 * 1, 1250, 0],
  ["mobile, right", 100 * 11 + 15 * 10, 1250, 0],
  ["value of the puts", worth(puts, 100, VOL), -78, 0.5],
  ["value of the calls 100", worth(month, 100, VOL), 6383, 0.6],
  ["value of the calls 102", worth(week, 100, VOL), -413, 0.5],
  ["value of the calls 105", worth(quarter, 100, VOL), -2817, 0.5],
  ["delta of the puts", greek(puts, "delta"), 40, 0.5],
  ["delta of the calls 100", greek(month, "delta"), 1382, 0.5],
  ["delta of the calls 102", greek(week, "delta"), -253, 0.5],
  ["delta of the calls 105", greek(quarter, "delta"), -430, 0.5],
  ["delta of the options", sum(BOOK, "delta"), 740, 0.5],
  ["gamma of the puts", greek(puts, "gamma"), -18, 0.5],
  ["gamma of the calls 100", greek(month, "gamma"), 177, 0.5],
  ["gamma of the calls 102", greek(week, "gamma"), -115.3, 0.05],
  ["gamma of 30 days", sum([puts, month], "gamma"), 158.8, 0.05],
  ["gamma of the calls 105", greek(quarter, "gamma"), -43.4, 0.05],
  ["gamma of the book", sum(BOOK, "gamma"), 0, 0.1],
  ["vega of 7 days", v7, -44, 0.5],
  ["vega of 30 days", v30, 261, 0.5],
  ["vega of 91 days", v91, -216, 0.5],
  ["vega of the book", vega(BOOK), 0.6, 0.05],
  ["gross vega", gross, 521, 0.5],
  ["gross vega, one decimal", gross, 521.4, 0.05],
  ["three points apart", 3 * gross, 1564, 1],
  ["front falls by 2 points more", -2 * v30, -522, 1],
  ["what the Greeks promise", byGreeks(BOOK, SHARES, -15, 10), 1030, 1],
  ["worst field", worst(BOOK, SHARES), -10263, 0.5],
  ["worst field without the puts", worst(noPuts, -700), -2429, 1],
  ["shares without the puts", hedgeNoPuts, -700, 0.5],
  ["four worst losses", BOOK.reduce((s, l) => s + alone(l), 0), -33868, 2],
  ["no volatility, −5", again(BOOK, SHARES, -5, 0), 331, 0.5],
  ["no volatility, −10", again(BOOK, SHARES, -10, 0), -106, 0.5],
  ["no volatility, −15", again(BOOK, SHARES, -15, 0), -6327, 0.5],
  ["behind the edge", again(BOOK, SHARES, -20, 10), -21194, 1],
  ["grid of the Basel text", small, -1191, 0.5],
  ["at 85 with 25%", again(BOOK, SHARES, -15, 5), -8243, 0.5],
  ["gamma after a week", sum(BOOK, "gamma", 100, 7), 148, 0.5],
  ["delta after a week", sum(BOOK, "delta", 100, 7) + SHARES, 228, 1],
  ["small move, options alone", total(BOOK, 100.5, 0.21) - total(BOOK, 100, 0.2), 359.7, 0.05],
  ["small move, with the shares", again(BOOK, SHARES, 0.5, 1), -10, 0.5],
  ["1,000 calls on the last day", 1000 * oneDay, 424, 0.6],
  ["cost of the last day, %", (100 * 0.02 * 2800) / (1000 * oneDay), 13, 0.5],
  ["shares in the morning", need(100, 1), 500, 10],
  ["average from 103", averageTraded(103, 400), 71, 2],
  ["a day that ends at 100.01", afternoon(100, 500, 100.01).price[78], 100.01, 1e-9],
  ["exercise, shares", -(-540 + 465.039 * 0.54 + 391.9615 * 0.64), 38, 0.5],
  ["problem 5, factor", greek(week, "gamma") / 61, -1.89, 0.005],
  ["moves in the table", MOVES.length * 4, 28, 0],
];
