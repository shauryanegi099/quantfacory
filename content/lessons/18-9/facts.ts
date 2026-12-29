import type { Fact } from "@/lib/lesson-types";
import { normCdf, normInv, normPdf } from "@/lib/quant/normal";
import { atLeastOnce, below, density, exactVar, fatInv, historical, place, placeDensity, quantileError, SEA, STORM, UNIT, wallOf } from "./maths";

const z = normInv(0.99);
const sum = (f: (x: number) => number, a: number, b: number, n = 20000) => {
  let s = 0;
  for (let i = 0; i < n; i++) s += f(a + ((i + 0.5) * (b - a)) / n);
  return (s * (b - a)) / n;
};
/** Average distance of two independent limits, each the third-worst of 250 days. */
const third = placeDensity(250, 248, "bell");
const distance = (() => {
  const n = 9000;
  const h = 9 / n;
  let G = 0;
  let s = 0;
  for (let i = 0; i < n; i++) {
    const g = third(-1 + (i + 0.5) * h) * h;
    s += (G + g / 2) * (1 - G - g / 2) * h;
    G += g;
  }
  return 2 * s;
})();
const choose = (n: number, k: number): number => (k === 0 ? 1 : (choose(n, k - 1) * (n - k + 1)) / k);
const count = (p: number, k: number) => choose(250, k) * p ** k * (1 - p) ** (250 - k);
const upTo = (p: number, k: number) => Array.from({ length: k + 1 }, (_, i) => count(p, i)).reduce((a, b) => a + b, 0);

const wall = wallOf(0.99);
const overCalm = (1 - SEA.stormChance) * (1 - normCdf((wall - SEA.calmMean) / SEA.calmSd));
const calmPart = (1 - SEA.stormChance) * sum((x) => (x * normPdf((x - SEA.calmMean) / SEA.calmSd)) / SEA.calmSd, wall, 4);
const overStorm = SEA.stormChance * Math.exp(-(wall - SEA.stormFrom) / STORM);
const echo = (rho: number, h: number) => Math.sqrt((h + 2 * Array.from({ length: h - 1 }, (_, i) => (h - i - 1) * rho ** (i + 1)).reduce((a, b) => a + b, 0)) / h);
const worst = [-8, -5, -4, -2, -1, ...Array.from({ length: 15 }, (_, i) => i + 1)].map((v) => -v);
const oneInHundred = [...Array.from({ length: 99 }, () => 0), 100];

/** Ten days, calm (0.7) today, turning wild (2.3) for good with a chance of 2% each day: true 99% limit over the root rule. */
const turning = (() => {
  const cases = Array.from({ length: 10 }, (_, wild) => ({ p: wild === 0 ? 0.98 ** 9 : 0.02 * 0.98 ** (9 - wild), sd: Math.sqrt((10 - wild) * 0.49 + wild * 5.29) }));
  let low = 0;
  let high = 50;
  for (let i = 0; i < 60; i++) {
    const x = (low + high) / 2;
    if (cases.reduce((s, c) => s + c.p * normCdf(x / c.sd), 0) < 0.99) low = x;
    else high = x;
  }
  return low / (Math.sqrt(10) * 0.7 * z);
})();
/** Sum of ten independent fat-tailed days, by adding densities on a grid: true 99% limit over the root rule. */
const fatTen = (() => {
  const h = 0.05;
  const half = 800;
  const one = Float64Array.from({ length: 2 * half + 1 }, (_, i) => density("fat")((i - half) * h) * h);
  const add = (a: Float64Array, b: Float64Array) => {
    const out = new Float64Array(2 * half + 1);
    for (let i = 0; i <= 2 * half; i++) for (let j = Math.max(0, i - half); j <= Math.min(2 * half, i + half); j++) out[i] += a[j] * b[i - j + half];
    return out;
  };
  const two = add(one, one);
  const four = add(two, two);
  const ten = add(add(four, four), two);
  let s = 0;
  let i = 0;
  while (s + ten[i] < 0.99) s += ten[i++];
  return ((i - half - 0.5 + (0.99 - s) / ten[i]) * h) / (Math.sqrt(10) * fatInv(0.99));
})();

export const facts: Fact[] = [
  ["guess: sea-wall", 100 * atLeastOnce(0.99, 250), 92, 0.2],
  ["guess: three-ways", exactVar("sold", "bell", 0.99), 56300, 60],
  ["guess: limit-with-luck", UNIT * distance, 2600, 10],
  ["z at 99%", z, 2.326, 0.0005],
  ["no wet day in a year, in %", 100 * 0.99 ** 250, 8.1, 0.05],
  ["higher wall, in %", 100 * atLeastOnce(0.999, 250), 22, 0.2],
  ["wall, 99%", wall, 2.7, 0.005],
  ["wall, 99.9% minus 99%, in cm", 100 * (wallOf(0.999) - wall), 23, 0.2],
  ["bell bay: average over the wall", SEA.mean + (SEA.sd * normPdf(z)) / 0.01, 2.8, 0.005],
  ["stormy bay: share over the wall, in %", 100 * (overCalm + overStorm), 1, 1e-6],
  ["stormy bay: average over the wall", (calmPart + overStorm * (wall + STORM)) / 0.01, 3.89, 0.005],
  ["shares, exact", exactVar("shares", "bell", 0.99), 23263, 0.6],
  ["z for both sides", normInv(0.995), 2.576, 0.0005],
  ["hedged options, exact", exactVar("sold", "bell", 0.99), 56349, 0.6],
  ["hedged options, fat tails", exactVar("sold", "fat", 0.99), 95988, 1],
  ["bought options", exactVar("bought", "bell", 0.99), 9998, 0.6],
  ["shares, fat tails", exactVar("shares", "fat", 0.99), 26495, 0.6],
  ["fat tails: quantile and distribution agree", below("fat")(fatInv(0.99)), 0.99, 1e-9],
  ["fat tails: spread 1", sum((x) => x * x * density("fat")(x), -400, 400, 400000), 1, 0.001],
  ["ten days, shares", Math.sqrt(10) * exactVar("shares", "bell", 0.99), 73566, 1],
  ["place in 250 days", place(250, 0.99), 248, 0],
  ["error, sorted losses", UNIT * quantileError(250, 0.99, "bell"), 2361, 0.6],
  ["error, sorted losses, in % of the limit", (100 * quantileError(250, 0.99, "bell")) / z, 10, 0.2],
  ["error, formula", (UNIT * z) / Math.sqrt(500), 1040, 0.6],
  ["density at the 99% quantile", normPdf(z), 0.0267, 0.0001],
  ["density at the middle over that at the tail", normPdf(0) / normPdf(z), 15, 0.05],
  ["error of the median, sorted", UNIT * quantileError(250, 0.5, "bell"), 793, 0.6],
  ["days for the same error as the formula", (quantileError(250, 0.99, "bell") / (z / Math.sqrt(500))) ** 2, 5.2, 0.06],
  ["distance of two limits, in % of the limit", (100 * distance) / z, 11, 0.2],
  ["95% range, low end", sum(third, -1, 1.9018), 0.025, 0.0005],
  ["95% range, high end", sum(third, 2.8094, 9), 0.025, 0.0005],
  ["days until the worst day covers the limit", Math.ceil(Math.log(0.025) / Math.log(0.99)), 368, 0],
  ["each day keeps 20%", echo(0.2, 10), 1.2, 0.002],
  ["calm today, may turn wild", turning, 1.63, 0.005],
  ["calm today: the rule is too low by, in %", 100 * (1 - 1 / turning), 40, 1.5],
  ["independent, fat tails, ten days", fatTen, 0.92, 0.005],
  ["exceptions in a year, standard deviation", Math.sqrt(250 * 0.01 * 0.99), 1.6, 0.03],
  ["average gain of 0.1", (-1 + z * Math.sqrt(10)) / (Math.sqrt(10) * (z - 0.1)), 0.9, 0.004],
  ["first problem, 90%", historical(worst, 0.9), 4, 0],
  ["first problem, 95%", historical(worst, 0.95), 5, 0],
  ["first problem, 99%", historical(worst, 0.99), 8, 0],
  ["one loss in 100 days, 99%", historical(oneInHundred, 0.99), 0, 0],
  ["one loss in 100 days, 99.5%", historical(oneInHundred, 0.995), 100, 0],
  ["seven or more exceptions, in %", 100 * (1 - upTo(0.01, 6)), 1.4, 0.05],
  ["seven or more at 2%, in %", 100 * (1 - upTo(0.02, 6)), 24, 0.5],
  ["at most four at 2%, in %", 100 * upTo(0.02, 4), 44, 0.5],
  ["hedged options, move of 5%", UNIT * (5 ** 2 - 1), 240000, 0],
  ["bet, average", 5000 - 0.009 * 500000, 500, 1e-9],
  ["two bets, no payout, in %", 100 * 0.991 ** 2, 98.2, 0.01],
  ["two bets, at least one payout, in %", 100 * (1 - 0.991 ** 2), 1.79, 0.005],
  ["two bets, at most one payout, in %", 100 * (0.991 ** 2 + 2 * 0.009 * 0.991), 99.99, 0.005],
];
