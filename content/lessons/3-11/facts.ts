import type { Fact } from "@/lib/lesson-types";
import { ahead, ALPHA, averageAhead, BETA, firstLink, followed, garch, growth, halfLife, kurtosis, windowVariance, YEAR } from "./maths";

const jumped = 0.02 + ALPHA * 16 + BETA;
const yearly = (v: number) => Math.sqrt(YEAR * v);
const long = garch(1_500_000, ALPHA, BETA, 1);
let [big, both] = [0, 0];
for (let t = 1; t < long.r.length; t++)
  if (Math.abs(long.r[t - 1]) > 2) {
    big++;
    if (Math.abs(long.r[t]) > 2) both++;
  }
const breaches = (p: typeof long, moving: boolean) => {
  const w = windowVariance(p.r, 250);
  return Array.from(w, (x, i) => p.r[i + 250] < -2.326 * Math.sqrt(moving ? p.v[i + 250] : x));
};
const slow = breaches(long, false);
const share = (marks: boolean[]) => {
  const { marked, again } = followed(marks, 10);
  return (100 * again) / marked;
};
const shown = garch(1250, ALPHA, BETA, 5);
const other = 0.05 + 0.1 * 9 + 0.85 * 1.2;

export const facts: Fact[] = [
  ["guess: calm-and-wild", (100 * both) / big, 16, 0.5],
  ["guess: one-wild-day", halfLife(0.98), 34, 0.5],
  ["guess: limits-that-move", share(slow), 35, 1],
  ["days beyond 2%", (100 * big) / long.r.length, 5, 0.3],
  ["breaches of the slow limit", (100 * slow.filter(Boolean).length) / slow.length, 1.5, 0.05],
  ["breaches of the slow limit in 1,000 days", (1000 * slow.filter(Boolean).length) / slow.length, 15, 0.5],
  ["independent breaches within 10 days", 100 * (1 - 0.99 ** 10), 10, 0.5],
  ["shown: breaches of the slow limit", breaches(shown, false).filter(Boolean).length, 20, 0],
  ["shown: breaches of the moving limit", breaches(shown, true).filter(Boolean).length, 9, 0],
  ["shown: none followed", followed(breaches(shown, true), 10).again, 0, 0],
  ["call centre, Tuesday", Math.sqrt(40 + 0.1 * 3600 + 0.8 * 400), 26.8, 0.05],
  ["call centre, Wednesday", Math.sqrt(40 + 0.1 * 100 + 0.8 * 720), 25.0, 0.05],
  ["call centre, Thursday", Math.sqrt(40 + 0.1 * 1600 + 0.8 * 626), 26.5, 0.05],
  ["call centre, long run", Math.sqrt(40 / (1 - 0.9)), 20, 1e-9],
  ["call centre, half-life", halfLife(0.9), 6.6, 0.05],
  ["variance after the fall", jumped, 2.2, 1e-9],
  ["spread after the fall", Math.sqrt(jumped), 1.483, 0.0005],
  ["limit before", 2.326, 2.33, 0.005],
  ["limit after", 2.326 * Math.sqrt(jumped), 3.45, 0.005],
  ["one day, a year", yearly(jumped), 23.5, 0.05],
  ["30 days, a year", yearly(averageAhead(jumped, 0.98, 30)), 21.9, 0.05],
  ["252 days, a year", yearly(averageAhead(jumped, 0.98, 252)), 17.7, 0.05],
  ["EWMA, a year", yearly(0.94 + 0.06 * 16), 21.9, 0.05],
  ["usual, a year", yearly(1), 15.9, 0.05],
  ["half-life of 1.4 days", halfLife(0.6), 1.4, 0.05],
  ["half-life with 0.9 alone", halfLife(0.9), 7, 0.5],
  ["first correlation of squares", firstLink(ALPHA, BETA), 0.205, 0.0005],
  ["an average of squares: variance factor", 1 + (2 * firstLink(ALPHA, BETA)) / 0.02, 21.5, 0.05],
  ["ten years are worth", 2520 / (1 + (2 * firstLink(ALPHA, BETA)) / 0.02), 117, 0.5],
  ["kurtosis", kurtosis(ALPHA, BETA), 4.43, 0.005],
  ["growth of EWMA", growth(0.06, 0.94), -0.0032, 0.00005],
  ["EWMA after 1,000 days", 100 * Math.exp(1000 * growth(0.06, 0.94)), 4.2, 0.05],
  ["ARCH(1) with normal shocks: edge", Math.exp(-growth(1, 1e-300)), 3.56, 0.02],
  ["problem 1: variance", other, 1.97, 1e-9],
  ["problem 1: spread", Math.sqrt(other), 1.4, 0.005],
  ["problem 1: half-life", halfLife(0.95), 13.5, 0.05],
  ["problem 2: tenth day", ahead(other, 0.95, 9), 1.61, 0.005],
  ["problem 2: tenth day, spread", Math.sqrt(ahead(other, 0.95, 9)), 1.27, 0.005],
  ["problem 2: average of ten days", averageAhead(other, 0.95, 10), 1.78, 0.005],
  ["problem 2: a year", yearly(averageAhead(other, 0.95, 10)), 21.2, 0.05],
  ["problem 2: persistence for 10 days", 0.5 ** 0.1, 0.933, 0.0005],
];
