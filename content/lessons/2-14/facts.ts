import type { Fact } from "@/lib/lesson-types";
import { binomialPmf } from "@/lib/quant/binomial";
import { normCdf, normInv } from "@/lib/quant/normal";
import { above, meanOf, PIECES, sdOf, sums } from "./maths";

const ferry = PIECES.ferry;
const load = sums(ferry, [100])[0];
const claims = sums(PIECES.claims, [400])[0];
const losingDays = (n: number, p: number) => 250 * binomialPmf(n, p).reduce((s, v, k) => s + (2 * k < n ? v : 0), 0);
const drift = 125 * (Math.log(1.01) + Math.log(0.99));
const spread = (Math.sqrt(250) * (Math.log(1.01) - Math.log(0.99))) / 2;
/** Chance that a gamma(30) waiting time is above x: a Poisson count of at most 29. */
const waits30 = (x: number) => {
  let term = Math.exp(-x);
  let s = 0;
  for (let k = 0; k < 30; k++) {
    s += term;
    term *= x / (k + 1);
  }
  return s;
};

export const facts: Fact[] = [
  ["guess: galton-board", 1000 * binomialPmf(12, 0.5)[6], 226, 0.5],
  ["guess: sum-finds-its-shape", 1000 * above(load, 1850), 7.5, 0.05],
  ["guess: many-small-bets", losingDays(2500, 0.52), 5, 0.5],
  ["paths to the middle", 4096 * binomialPmf(12, 0.5)[6], 924, 1e-6],
  ["average vehicle, kg", 100 * meanOf(ferry), 1670, 1e-6],
  ["spread of a vehicle, kg", 100 * sdOf(ferry), 707, 0.5],
  ["spread of the load, kg", 1000 * sdOf(ferry), 7072, 0.5],
  ["limit in spreads", 18_000 / (1000 * sdOf(ferry)), 2.55, 0.006],
  ["overloaded if normal, in 1,000", 1000 * normCdf(-18_000 / (1000 * sdOf(ferry))), 5.5, 0.05],
  ["spread as a share, one vehicle, in %", (100 * sdOf(ferry)) / meanOf(ferry), 42, 0.5],
  ["claims beyond 3 spreads, against the normal", above(claims, 20 + 3 * Math.sqrt(19)) / normCdf(-3), 1.5, 0.05],
  ["within 1", 100 * (1 - 2 * normCdf(-1)), 68.3, 0.05],
  ["90%", normInv(0.95), 1.645, 5e-4],
  ["95%", normInv(0.975), 1.96, 5e-4],
  ["99%", normInv(0.995), 2.576, 5e-4],
  ["within 3", 100 * (1 - 2 * normCdf(-3)), 99.73, 0.005],
  ["30 exponentials beyond 3 standard errors, in %", 100 * waits30(30 + 3 * Math.sqrt(30)), 0.42, 0.005],
  ["normal beyond 3, in %", 100 * normCdf(-3), 0.135, 5e-4],
  ["spread of a day", Math.sqrt(2500 * (1 - 0.04 ** 2)), 50, 0.05],
  ["trades for 1% of losing days", (normInv(0.99) / 0.04) ** 2, 3400, 30],
  ["losing days with blocks of 50", losingDays(50, 0.52), 83.8, 0.05],
  ["spread of a day with blocks", 50 * Math.sqrt(50 * (1 - 0.04 ** 2)), 353, 0.5],
  ["perfect records in 24 months, in %", 100 * 0.95 ** 24, 29, 0.3],
  ["true average of the seller", 0.95 - 0.05 * 15, 0.2, 1e-9],
  ["lift, in %", 100 * normCdf(-2.5), 0.62, 0.005],
  ["poll error, in points", (196 * 0.5) / Math.sqrt(1000), 3.1, 0.05],
  ["poll size", (1.96 * 0.5 / 0.02) ** 2, 2401, 0.01],
  ["exactly 5,000 heads, in %", 0.4 / 0.5, 0.8, 1e-9],
  ["5,100.5 heads, in %", 100 * normCdf(-2.01), 2.2, 0.05],
  ["price range, low", 100 * Math.exp(drift - 1.96 * spread), 72, 0.5],
  ["price range, high", 100 * Math.exp(drift + 1.96 * spread), 135, 0.5],
  ["price below 100, in %", 100 * normCdf(-drift / spread), 53, 0.3],
  ["quiz: a year of 400 trades, in %", 100 * normCdf(-1), 16, 0.2],
];
