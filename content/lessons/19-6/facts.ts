import type { Fact } from "@/lib/lesson-types";
import { normCdf } from "@/lib/quant/normal";
import { createRng } from "@/lib/quant/rng";
import { correlation, fortyShares, law, rankCorrelation, rankOfNormal, worth } from "./maths";

const rating = [1, 2, 3, 4, 5, 6];
const profit = [-4, 6, -2, 3, 1, 5];
const antique = [-4, 60, -2, 3, 1, 5];
const wins = (shares: number) => 100 * normCdf((0.05 * Math.sqrt(shares)) / Math.sqrt(1 + 0.05 ** 2));
const years = (shares: number) => (2 / law(0.05, shares, 12)) ** 2;
const calm = fortyShares(0.5, -1.5, 0, createRng(416));
const wild = fortyShares(0.5, -1.5, 15, createRng(416));
const luck = fortyShares(0, 2, 15, createRng(416));
const bets = Array.from(wild.z, (z, i) => (z - wild.z.reduce((s, v) => s + v / 40, 0)) * wild.r[i]);

export const facts: Fact[] = [
  ["guess: weak-forecast-many-shares", wins(100), 69, 0.5],
  ["guess: breadth-has-a-ceiling", worth(500, 0.05), 19, 0.5],
  ["guess: one-wild-share", correlation(wild.z, wild.r), -0.11, 0.005],
  ["wild share: ordinary before", correlation(calm.z, calm.r), 0.44, 0.005],
  ["wild share: ranks before", rankCorrelation(calm.z, calm.r), 0.43, 0.005],
  ["wild share: ranks after", rankCorrelation(wild.z, wild.r), 0.35, 0.005],
  ["wild share: counts for more than the others", Math.abs(bets[0]) > Math.abs(bets.slice(1).reduce((s, v) => s + v, 0)) ? 1 : 0, 1, 0],
  ["worthless ratings: ordinary", correlation(luck.z, luck.r), 0.3, 0.005],
  ["worthless ratings: ranks", rankCorrelation(luck.z, luck.r), 0.07, 0.005],
  ["finds: ordinary", correlation(rating, profit), 0.48, 0.006],
  ["finds: ranks", rankCorrelation(rating, profit), 0.37, 0.005],
  ["finds with the antique: ordinary", correlation(rating, antique), -0.28, 0.005],
  ["finds with the antique: ranks", rankCorrelation(rating, antique), 0.37, 0.005],
  ["months with a gain, 1 share", 100 * (0.5 + Math.asin(0.05) / Math.PI), 52, 0.5],
  ["months with a gain, 25 shares", wins(25), 60, 0.5],
  ["months with a gain, 400 shares", wins(400), 84, 0.5],
  ["law, 1 share", law(0.05, 1, 12), 0.17, 0.005],
  ["law, 25 shares", law(0.05, 25, 12), 0.87, 0.005],
  ["law, 100 shares", law(0.05, 100, 12), 1.73, 0.005],
  ["law, 400 shares", law(0.05, 400, 12), 3.46, 0.005],
  ["years, 1 share", years(1), 133, 0.5],
  ["years, 25 shares", years(25), 5.3, 0.05],
  ["years, 100 shares", years(100), 1.3, 0.05],
  ["years, 400 shares", years(400), 0.3, 0.05],
  ["factor at an IC of 0.05, in %", 100 * (Math.sqrt(1 + 0.05 ** 2) - 1), 0.1, 0.03],
  ["worth of 10", worth(10, 0.05), 6.9, 0.05],
  ["worth of 50", worth(50, 0.05), 14.5, 0.05],
  ["worth of 200", worth(200, 0.05), 18.3, 0.05],
  ["worth of 500", worth(500, 0.05), 19.3, 0.05],
  ["linked ratio of 10", law(0.03, worth(10, 0.05), 12), 0.27, 0.005],
  ["linked ratio of 50", law(0.03, worth(50, 0.05), 12), 0.4, 0.005],
  ["linked ratio of 200", law(0.03, worth(200, 0.05), 12), 0.44, 0.005],
  ["linked ratio of 500", law(0.03, worth(500, 0.05), 12), 0.46, 0.005],
  ["law of 10", law(0.03, 10, 12), 0.33, 0.005],
  ["law of 50", law(0.03, 50, 12), 0.73, 0.005],
  ["law of 200", law(0.03, 200, 12), 1.47, 0.005],
  ["law of 500", law(0.03, 500, 12), 2.32, 0.005],
  ["third step: worth", worth(500, 0.03), 31, 0.5],
  ["third step: ceiling", 1 / 0.03, 33, 0.5],
  ["pairs among 500", (500 * 499) / 2, 124750, 0],
  ["desk: IC needed for a ratio of 2", 2 / Math.sqrt(6000), 0.026, 0.0005],
  ["desk: IC needed with 19 shares", 2 / Math.sqrt(12 * worth(500, 0.05)), 0.13, 0.005],
  ["desk: shares read from the spread", 1 / 0.13 ** 2, 59, 0.5],
  ["weeks: IC of a week", 0.04 / Math.sqrt(52 / 12), 0.019, 0.0005],
  ["weeks: claim", law(0.04, 100, 52), 2.9, 0.05],
  ["weeks: ratio", law(0.04, 100, 12), 1.4, 0.05],
  ["groups: worth of 300 shares", worth(30, 0.15) * 10, 56, 0.5],
  ["groups: error of unlinked shares", 1.96 / Math.sqrt(300 * 120), 0.01, 0.0005],
  ["fifty shares a week", law(0.04, 50, 52), 2.04, 0.005],
  ["fifty shares a month", law(0.04, 50, 12), 0.98, 0.005],
  ["links: 300 shares", worth(300, 0.06), 15.8, 0.05],
  ["links: 600 shares", worth(600, 0.06), 16.2, 0.05],
  ["links: ceiling", 1 / 0.06, 16.7, 0.05],
  ["links: halved", worth(300, 0.03), 30.1, 0.05],
  ["links: growth of the ratio", Math.sqrt(worth(300, 0.03) / worth(300, 0.06)), 1.38, 0.005],
  ["managers: A", law(0.1, 1, 12), 0.35, 0.005],
  ["managers: B", law(0.02, 300, 12), 1.2, 1e-9],
  ["managers: B with 25", law(0.02, 25, 12), 0.35, 0.005],
  ["managers: link", (300 / 25 - 1) / 299, 0.037, 0.0005],
  ["managers: 0.2 times 0.18", 0.2 * 0.18, 0.037, 0.0015],
  ["managers: spread of 300", 1 / Math.sqrt(300), 0.058, 0.0005],
  ["managers: years for A", (2 / law(0.1, 1, 12)) ** 2, 33, 0.5],
  ["ranks: small correlation", rankOfNormal(0.001) / 0.001, 0.955, 0.0005],
  ["ranks: at 1", rankOfNormal(1), 1, 1e-12],
];
