import type { Fact } from "@/lib/lesson-types";
import { COMPANIES, harvest, indexMove, sharesAfter, weights } from "./maths";

/** Reinvest 30 times, one payment after another, at prices that jump about. */
let owned = 100;
for (let k = 0; k < 30; k++) {
  const price = 100 + 60 * Math.sin(5 * k);
  owned += (owned * 0.04 * price) / (0.96 * price);
}
const long = harvest(30, 0.04, 6);
const other = harvest(30, 0.04, 3);
const year = harvest(1, 0.04, 6);
const end = long.price.length - 1;
const night = year.shares.findIndex((n) => n > 100) - 1;

const value = COMPANIES.reduce((s, c) => s + c.shares * c.price, 0);
const later = COMPANIES.reduce((s, c) => s + c.shares * c.price * (1 + c.move), 0);
const moves = COMPANIES.map((c) => c.move);

export const facts: Fact[] = [
  ["guess: harvest-day", owned, 340, 0.5],
  ["guess: index-weights", (0.45 * 4) / 0.55, 3.3, 0.05],
  ["guess: two-currencies", 100 * 1.5 * 0.5, 75, 1e-9],
  ["the index, in percent", 100 * (later / value - 1), -0.9, 1e-9],
  ["a gain abroad that is gone", 100 * (1.25 * 0.8 - 1), 0, 1e-9],
  ["one payment", 1 / 0.96, 1.0417, 5e-5],
  ["one payment, in percent", 100 * (4000 / 96_000), 4.17, 0.005],
  ["price after 30 years", long.price[end], 126, 0.5],
  ["wealth after 30 years", (long.price[end] * long.shares[end]) / 100, 430, 0.6],
  ["price in the other future", other.price[end], 226, 0.5],
  ["price the night before", year.price[night], 108.55, 0.005],
  ["the payment", 0.04 * year.price[night], 4.34, 0.005],
  ["price the morning after", year.price[night + 1], 104.21, 0.005],
  ["yield as a continuous rate", -100 * Math.log(0.96), 4.08, 0.005],
  ["shares from the continuous rate", Math.exp(-30 * Math.log(0.96)), sharesAfter(0.04, 30), 1e-12],
  ["value of all companies", value, 400_000, 1e-6],
  ["weight of A", 100 * weights("size")[0], 45, 1e-9],
  ["effect of A", 0.45 * -4, -1.8, 1e-9],
  ["effect of the others", 100 * indexMove(weights("size"), [0, ...moves.slice(1)]), 0.9, 1e-9],
  ["equal weights", 100 * indexMove(weights("equal"), moves), 0.83, 0.005],
  ["weights by price, F", 100 * weights("price")[5], 41, 0.05],
  ["F after cutting its shares in five", (100 * 100) / (1220 - 400), 12, 0.25],
  ["index in points, before", value / 200, 2000, 1e-9],
  ["index in points, after", later / 200, 1982, 1e-9],
  ["points paid by A", (900 * 8) / 200, 36, 1e-9],
  ["points as a part of the index, in percent", 100 * ((900 * 8) / value), 1.8, 1e-9],
  ["level with the old divisor", (value - 20_000 + 60_000) / 200, 2200, 1e-9],
  ["new divisor", (200 * 440) / 400, 220, 1e-9],
  ["both up by 20%", 100 * (1.2 * 1.2 - 1), 44, 1e-9],
  ["problem 1: return", 100 * ((246 + 6) / 250 - 1), 0.8, 1e-9],
  ["problem 1: price", 100 * (246 / 250 - 1), -1.6, 1e-9],
  ["problem 2: the others", (0.3 * 5) / 0.7, 2.14, 0.005],
  ["problem 2: new weight", 30 * 0.95, 28.5, 1e-9],
  ["problem 4: price index", 100 * 1.05 ** 20, 265, 0.5],
  ["problem 4: fund", 100 * 1.06 ** 20, 321, 0.5],
  ["problem 4: with dividends", 100 * (1.05 / 0.97) ** 20, 488, 0.5],
  ["problem 4: yearly", 100 * (1.05 / 0.97 - 1), 8.2, 0.05],
  ["problem 5: average", (1.25 + 0.8) / 2, 1.025, 1e-12],
  ["problem 5: one over the average", 1 / 1.025, 0.976, 0.0005],
  ["problem 5: loss of the other side in A's money", 0.2 * 1.25, 0.25, 1e-12],
  ["problem 5: gain of the other side in A's money", 0.25 * 0.8, 0.2, 1e-12],
  ["fit: month 5 in points", 0.0103 * 2000, 21, 0.5],
  ["fit: model for a month in points", (0.0258 / 12) * 2000, 4, 0.5],
  ["quiz: share abroad", 100 * (1.1 * 0.95 - 1), 4.5, 1e-9],
];
