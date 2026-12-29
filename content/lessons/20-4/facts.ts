import type { Fact } from "@/lib/lesson-types";
import { createRng } from "@/lib/quant/rng";
import { clean, copyScore, labelLink, shared } from "./maths";

const rows = (n: number) => Array.from({ length: n }, (_, i) => i);
const purged = (n: number, a: number, b: number, h: number) => rows(n).filter((i) => (i < a || i > b) && !clean(i, a, b, h));
/** The same rows, found by looking for a shared day with any test row. */
const touching = (n: number, a: number, b: number, h: number) => rows(n).filter((i) => (i < a || i > b) && rows(b - a + 1).some((k) => shared(i, a + k, h) > 0));
const left = (n: number, a: number, b: number, h: number, e = 0) => rows(n).filter((i) => clean(i, a, b, h, e)).length;

/** Copying the labels d rows before and after, on simulated noise. */
function copied(d: number, h: number) {
  const rng = createRng(44);
  const r = Array.from({ length: 400_000 }, () => rng.normal());
  const sum = [0];
  r.forEach((v) => sum.push(sum[sum.length - 1] + v));
  const y = rows(r.length - h).map((i) => sum[i + h] - sum[i]);
  let [miss, all] = [0, 0];
  for (let i = d; i < y.length - d; i++) {
    miss += (y[i] - (y[i - d] + y[i + d]) / 2) ** 2;
    all += y[i] ** 2;
  }
  return 1 - miss / all;
}

const waiting = Math.log(0.05 / labelLink(20, 20, 0.98)) / Math.log(0.98);

export const facts: Fact[] = [
  ["guess: shared-days", purged(60, 24, 35, 10).length, 18, 1e-9],
  ["guess: copy-the-neighbour", 100 * copyScore(1, 20), 95, 1e-9],
  ["guess: memory-after-the-purge", labelLink(20, 20, 0.9), 0.31, 0.005],
  ["rule and shared days agree", Number(String(purged(60, 24, 35, 10)) === String(touching(60, 24, 35, 10))), 1, 1e-9],
  ["first purged row", purged(60, 24, 35, 10)[0], 15, 1e-9],
  ["last purged row", purged(60, 24, 35, 10)[17], 44, 1e-9],
  ["left after the purge", left(60, 24, 35, 10), 30, 1e-9],
  ["left after an embargo of 5", left(60, 24, 35, 10, 5), 25, 1e-9],
  ["left for walk-forward", rows(60).filter((i) => i <= 24 - 10).length, 15, 1e-9],
  ["twelve rows: purged", purged(12, 5, 6, 3).length, 4, 1e-9],
  ["twelve rows: left", left(12, 5, 6, 3), 6, 1e-9],
  ["copying, simulated, in %", 100 * copied(1, 20), 95, 0.3],
  ["copying 15 rows away", copyScore(15, 20), 0, 1e-9],
  ["copying 20 rows away, in %", 100 * copyScore(20, 20), -50, 1e-9],
  ["behind an embargo of 25, 90%", labelLink(45, 20, 0.9), 0.02, 0.005],
  ["right after the purge, 98%", labelLink(20, 20, 0.98), 0.77, 0.005],
  ["behind an embargo of 25, 98%", labelLink(45, 20, 0.98), 0.47, 0.005],
  ["each row multiplies the link by the memory", labelLink(31, 20, 0.9) / labelLink(30, 20, 0.9), 0.9, 1e-9],
  ["problem 1: left", left(1000, 400, 599, 20), 762, 1e-9],
  ["problem 1: with embargo", left(1000, 400, 599, 20, 10), 752, 1e-9],
  ["problem 1: cost, in %", (100 * (800 - 752)) / 800, 6, 1e-9],
  ["problem 2: leave one out, in %", 100 * copyScore(1, 5), 80, 1e-9],
  ["problem 2: honest, in %", 100 * copied(5, 5), -50, 1],
  ["problem 5: embargo", waiting, 135.3, 0.35],
  ["problem 5: behind 10 rows", labelLink(30, 20, 0.98), 0.63, 0.005],
  ["quiz: 50 days, in %", 100 * copyScore(1, 50), 98, 1e-9],
];
