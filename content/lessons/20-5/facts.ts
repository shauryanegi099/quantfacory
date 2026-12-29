import type { Fact } from "@/lib/lesson-types";
import { createRng } from "@/lib/quant/rng";
import { averageDays, cheapMinusDear, exits, market } from "./maths";

const mean = (v: number[]) => v.reduce((s, x) => s + x, 0) / v.length;

const markets = (() => {
  const rng = createRng(77);
  const file: number[] = [];
  const paid: number[] = [];
  for (let k = 0; k < 60; k++) {
    const m = market(rng);
    file.push(...cheapMinusDear(m, "file"));
    paid.push(...cheapMinusDear(m, "paid"));
  }
  return { file: 100 * mean(file), paid: 100 * mean(paid) };
})();

/** Yearly ratio of holding against a price of pure chance that is scaled with the whole file. */
function scaledByAll(worlds: number, days = 2520) {
  const rng = createRng(31);
  const ratios: number[] = [];
  for (let w = 0; w < worlds; w++) {
    const r = Array.from({ length: days }, () => rng.normal());
    let p = 0;
    const price = r.map((v) => (p += v));
    const m = mean(price);
    const gains = r.slice(1).map((v, t) => -(price[t] - m) * v);
    const g = mean(gains);
    ratios.push((g / Math.sqrt(mean(gains.map((v) => (v - g) ** 2)))) * Math.sqrt(252));
  }
  return mean(ratios);
}

/** Correlation of (whole mean − mean so far) with the next return, over many files. */
function meanLeak(n: number, t: number, files: number) {
  const rng = createRng(19);
  let [ab, aa, bb] = [0, 0, 0];
  for (let k = 0; k < files; k++) {
    // The sums of the first t and of the last n − t − 1 returns are normal themselves.
    const first = Math.sqrt(t) * rng.normal();
    const next = rng.normal();
    const rest = Math.sqrt(n - t - 1) * rng.normal();
    const a = (first + next + rest) / n - first / t;
    ab += a * next;
    aa += a * a;
    bb += next * next;
  }
  return ab / Math.sqrt(aa * bb);
}
const leak = (n: number, t: number) => Math.sqrt(t / (n * (n - t)));

export const facts: Fact[] = [
  ["guess: answer-in-the-average", 1 / Math.sqrt(4), 0.5, 1e-9],
  ["guess: first-wall", averageDays(5, 3000), 25, 1e-6],
  ["guess: rewritten-prices", markets.file, 11, 1],
  ["by the price paid, in %", markets.paid, 0, 0.8],
  ["groups of 25", 1 / Math.sqrt(25), 0.2, 1e-9],
  ["groups of 200, in %", 100 / 200, 0.5, 1e-9],
  ["no wall within 20 days, in %", 100 * exits(5, 20).open, 47, 0.5],
  ["walls at 3", averageDays(3, 3000), 9, 1e-6],
  ["by hand: one old share of A", 8 * 60, 480, 1e-9],
  ["by hand: year 1 of A in the file", 40 / 8, 5, 1e-9],
  ["scaled with the whole file, yearly ratio", scaledByAll(600), 0.5, 0.05],
  ["choosing: distance of the two scores", 5.5 + 9.5, 15, 1e-9],
  ["problem 1", 90 / 6, 15, 1e-9],
  ["problem 2: the others", 0.3 / Math.sqrt(0.3 + 0.7 / 9), 0.49, 0.005],
  ["problem 2: the root", Math.sqrt(0.3 + 0.7 / 9), 0.615, 0.0005],
  ["problem 2: ten with the own one", 1 / Math.sqrt(10), 0.32, 0.005],
  ["problem 5: after 500", leak(1000, 500), 0.032, 0.0005],
  ["problem 5: after 900", leak(1000, 900), 0.095, 0.0005],
  ["problem 5: after 900, simulated", meanLeak(1000, 900, 200_000), 0.095, 0.007],
  ["problem 5: correlation of 0.5%", Math.sqrt(0.005), 0.07, 0.001],
];
