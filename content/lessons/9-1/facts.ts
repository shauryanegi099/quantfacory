import type { Fact } from "@/lib/lesson-types";
import { ASKS, BIDS, debts, gross, money, net, netted, owedBy, roundTrip, runBook, STALLS, STORY } from "./maths";

const day = debts(60, 6);
const story = runBook(STORY, { last: 10000 });
const three = [
  { from: 0, to: 1, amount: 100 },
  { from: 1, to: 2, amount: 90 },
  { from: 2, to: 0, amount: 95 },
];
/** By hand, share by share: 200, 300, 300 and 200 shares on both sides. */
const byHand = 2 * (200 * 0.01 + 300 * 0.02 + 300 * 0.04 + 200 * 0.07);
/** A dealer sells at 100 + h. Of 1,000 customers, the share pi knows whether the value is 100 + J or 100 − J. */
const breakEven = (pi: number, J: number) => {
  const informed = 1000 * pi;
  const others = 1000 - informed;
  const buyersWhenHigh = informed + others / 2;
  const buyersWhenLow = others / 2;
  return (J * (buyersWhenHigh - buyersWhenLow)) / (buyersWhenHigh + buyersWhenLow);
};

export const facts: Fact[] = [
  ["guess: walk-the-book", byHand, 68, 1e-9],
  ["guess: clearing-house", net(day).reduce((s, v) => s + Math.abs(v), 0) / 2, 109, 1e-9],
  ["strawberries, 90 crates", money(STALLS, 90), 370, 1e-9],
  ["strawberries, per crate", money(STALLS, 90) / 90, 4.11, 0.005],
  ["strawberries, above the first price", 100 * (370 / 360 - 1), 2.8, 0.05],
  ["currency, 500 there", 500 * 1.04, 520, 1e-9],
  ["currency, and back", (500 * 1.04) / 1.12, 464.29, 0.005],
  ["currency, loss in percent", 100 * (1 - 1.04 / 1.12), 7.1, 0.05],
  ["story: best bid after nine orders", story[8].bid / 100, 99.99, 1e-9],
  ["story: best ask after nine orders", story[8].ask / 100, 100.01, 1e-9],
  ["story: D is filled", story[9].trades[0].maker, 4, 0],
  ["story: the seller receives", story[10].trades[0].price / 100, 99.99, 1e-9],
  ["story: E and H are filled", story[10].trades.reduce((s, x) => s + x.maker, 0), 5 + 8, 0],
  ["story: best bid at the end is C's", story[10].bid / 100, 99.98, 1e-9],
  ["round trip, 1,000 shares", roundTrip(1000), 68, 1e-9],
  ["round trip, 200 shares", roundTrip(200), 4, 1e-9],
  ["round trip, 1,800 shares", roundTrip(1800), 240, 1e-9],
  ["1,800 against 1,000 shares", roundTrip(1800) / roundTrip(1000), 3.5, 0.05],
  ["round trip with three times the depth", roundTrip(1000, 3), 28, 1e-9],
  ["average price paid", money(ASKS, 1000) / 1000, 100.034, 1e-9],
  ["average price received", money(BIDS, 1000) / 1000, 99.966, 1e-9],
  ["round trip in basis points", (10_000 * roundTrip(1000)) / 100_000, 6.8, 1e-9],
  ["what is left of 5 basis points", 5 - 6.8, -1.8, 1e-9],
  ["loss over 250 round trips", 250 * 0.00018 * 100_000, 4500, 1e-6],
  ["gain on paper over 250 round trips", 250 * 0.0005 * 100_000, 12_500, 1e-6],
  ["option spread against its middle", 100 * (2 / 10), 20, 1e-9],
  ["owed before clearing", gross(day), 601, 0],
  ["owed after clearing", netted(day), 109, 0],
  ["Bank 1, net", net(day)[0], -2, 0],
  ["Bank 1 owes, pair by pair", owedBy(day, 0).reduce((s, v) => s + v, 0), 56, 0],
  ["creditors of Bank 1", owedBy(day, 0).filter((v) => v > 0).length, 5, 0],
  ["Bank 1 is owed", [1, 2, 3, 4, 5, 6, 7].reduce((s, i) => s + owedBy(day, i)[0], 0), 54, 0],
  ["even book, extra cost per 1,000 shares", ((1000 / 300) * 0.01) / 2, 0.0167, 5e-5],
  ["three firms, gross", gross(three), 285, 0],
  ["three firms, net", netted(three, 3), 10, 0],
  ["waiting, average price", 0.6 * 99.99 + 0.4 * 100.06, 100.018, 1e-9],
  ["waiting, chance that breaks even", (100 * (100.06 - 100.01)) / (100.06 - 99.99), 71.4, 0.05],
  ["50 small orders", 50 * 200 * 0.01, 100, 1e-9],
  ["price risk over a quarter of a day", 100 * 0.02 * Math.sqrt(0.25), 1, 1e-9],
  ["price risk of an order spread evenly over that time", (10_000 * 100 * 0.02 * Math.sqrt(0.25)) / Math.sqrt(3), 6000, 300],
  ["dealer's break-even half spread", breakEven(0.1, 0.5), 0.05, 1e-9],
  ["the same from the formula", 0.1 * 0.5, 0.05, 1e-9],
];
