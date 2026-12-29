import type { Fact } from "@/lib/lesson-types";
import { account, carry, gap } from "./maths";

const grown = (r: number, T: number) => Math.exp(r * T);
const paid = account(0.1, true, 420);
const broke = account(0.1, false, 420);
const large = account(0.4, true, 420);
const calls = paid.calls.reduce((s, v) => s + v, 0);
/** The index two ways: discount each dividend, or let each one grow until the last day. */
const F = 2000 * grown(0.065, 0.25) - 36 * grown(0.065, 0.17) - 10 * grown(0.065, 0.1) - 14 * grown(0.065, 0.06);
const path = gap(0.065, 1, 4);
const drop = path.index.findIndex((v, i) => i > 0 && path.time[i] === path.time[i - 1] && path.index[i - 1] - v > 30);
const last = path.index.findIndex((v, i) => i > 0 && path.time[i] === path.time[i - 1] && Math.abs(path.index[i - 1] - v - 14) < 0.01);
const bare = gap(0.065, 0, 4);

export const facts: Fact[] = [
  ["guess: cash-and-carry", 100 * grown(0.05, 1) - 100, 5.1, 0.05],
  ["guess: daily-settlement", (100 * 0.04 * 100_000) / 10_000, 40, 1e-9],
  ["fair price", 100 * grown(0.05, 1), 105.13, 0.005],
  ["gain at 112", 112 - 100 * grown(0.05, 1), 6.87, 0.005],
  ["gain at 112, on the drawn path", carry(112, 0.05, 0, 3).both[120], 6.87, 0.005],
  ["gain at 102", 100 * grown(0.05, 1) - 102, 3.13, 0.005],
  ["with a dividend yield of 4%", 100 * grown(0.01, 1), 101.01, 0.005],
  ["coffee: price with interest", 8 * grown(0.06, 0.5), 8.24, 0.005],
  ["coffee: with storage", 8 * grown(0.06, 0.5) + 0.1, 8.34, 0.005],
  ["day 20, the index in percent", 100 * (paid.price[20] / 2000 - 1), -2.7, 0.05],
  ["day 20, first call", paid.calls[20], 2740, 1e-6],
  ["both calls", calls, 5565, 1e-6],
  ["day of the second call", paid.calls.findIndex((v, i) => i > 20 && v > 0), 25, 0],
  ["number of calls", paid.calls.filter((v) => v > 0).length, 2, 0],
  ["last price", paid.price[60], 2075.6, 1e-6],
  ["account at the end", paid.balance[60], 19_345, 1e-6],
  ["own money", 10_000 + calls, 15_565, 1e-6],
  ["gain", paid.balance[60] - 10_000 - calls, 3780, 1e-6],
  ["gain in points", paid.price[60] - 2000, 75.6, 1e-6],
  ["closed on day", broke.closed, 20, 0],
  ["loss when closed", 10_000 - broke.balance[60], 2740, 1e-6],
  ["no call with 40%", large.calls.reduce((s, v) => s + v, 0), 0, 0],
  ["three-month future", F, 1972.25, 0.005],
  ["index above the future", 2000 - F, 27.75, 0.005],
  ["gap before the dividend", path.future[drop] - path.index[drop - 1], -37.7, 0.05],
  ["gap after the dividend", path.future[drop] - path.index[drop], -1.7, 0.05],
  ["gap after the last dividend", path.future[last] - path.index[last], 8, 0.3],
  ["gap on the last day", path.future[path.time.length - 1] - path.index[path.time.length - 1], 0, 1e-9],
  ["gap without dividends", bare.future[0] - 2000, 33, 0.3],
  ["currency, one year", 50 * grown(0.08 - 0.03, 1), 52.56, 0.005],
  ["one-month future", 2000 * grown(0.065 - 0.013, 1 / 12), 2008.69, 0.005],
  ["one-month future, too dear by", 2016 - 2000 * grown(0.065 - 0.013, 1 / 12), 7.31, 0.005],
  ["in basis points", (10_000 * (2016 - 2000 * grown(0.052, 1 / 12))) / 2000, 37, 0.5],
  ["problem 1", 50 * grown(0.04, 0.5), 51.01, 0.005],
  ["problem 1, with a dividend", 50 * grown(0.04, 0.5) - grown(0.04, 0.25), 50, 0.005],
  ["problem 2", 80 * grown(0.04, 1), 83.26, 0.005],
  ["problem 2: borrowed", grown(-0.03, 1), 0.9704, 0.00005],
  ["problem 2: sold for", 80 * grown(-0.03, 1), 77.64, 0.005],
  ["problem 2: gain", 80 * grown(-0.03, 1) * grown(0.07, 1) - 82, 1.26, 0.005],
  ["problem 4: new forward price", 108 * grown(0.05, 0.5), 110.73, 0.005],
  ["problem 4: value", (108 * grown(0.05, 0.5) - 100) * grown(-0.05, 0.5), 10.47, 0.005],
  ["problem 4: the other way", 108 - 100 * grown(-0.05, 0.5), 10.47, 0.005],
  ["fit: true carry for one year", 100 * (0.065 - 48 / 2000), 4.1, 1e-9],
  ["fit: one point in one week, percent a year", (100 * 1.96 * 52) / 2000, 5.1, 0.05],
  ["quiz: index with yield", 2000 * grown(0.06 - 0.02, 0.5), 2040.4, 0.05],
];
