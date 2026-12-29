import type { Fact } from "@/lib/lesson-types";
import { approved, averageShown, blockAverage, DAYS, falseGain, manyYears, publications, votesAhead, WORLDS, YEAR } from "./maths";

const chance = (world: number, k: number) => 100 * blockAverage(world, k, approved, 0.5);
// World 6 is yes, no, no, yes.
const night = 6;
const all = Array.from({ length: WORLDS }, (_, w) => w);

/** Every tower of two levels, for uneven chances too: the largest miss should be nothing. */
function towerMiss(): number {
  let miss = 0;
  for (const p of [0.2, 0.5, 0.65])
    for (const f of [approved, votesAhead])
      for (let s = 0; s <= 4; s++)
        for (let k = s; k <= 4; k++)
          for (const w of all) miss = Math.max(miss, Math.abs(blockAverage(w, s, (v) => blockAverage(v, k, f, p), p) - blockAverage(w, s, f, p)));
  return miss;
}

/** All eight paths of three steps: the highest value, and a rule that sells at the first +1. */
const three = Array.from({ length: 8 }, (_, w) => {
  const s = [0];
  for (let i = 0; i < 3; i++) s.push(s[i] + ((w >> i) & 1 ? 1 : -1));
  return s;
});
const mean = (v: number[]) => v.reduce((a, b) => a + b, 0) / v.length;
const honest = manyYears(0, 40_000, 5);
const small = manyYears(5, 40_000, 6);

/** Exact spread of the yearly gain. The gain is a sum of c[t][i] x_t x_i over independent normal steps, so its variance is twice the sum of squares of the symmetric part. */
function exactSpread(leak: number, n = DAYS): number {
  const c = Array.from({ length: n }, (_, t) => {
    const last = Math.min(t + leak, n);
    // step i is inside the prices i + 1 to `last` of the average, and inside the price of day t if i < t
    return Float64Array.from({ length: n }, (_, i) => Math.max(0, last - i) / (last + 1) - (i < t ? 1 : 0));
  });
  let sum = 0;
  for (let t = 0; t < n; t++) for (let i = 0; i < n; i++) sum += ((c[t][i] + c[i][t]) / 2) ** 2;
  return Math.sqrt(2 * sum);
}

export const facts: Fact[] = [
  ["guess: worlds-still-possible", chance(night, 1), 87.5, 1e-9],
  ["guess: before-it-was-published", 4 * publications(YEAR), 16, 1e-9],
  ["guess: average-of-the-year", 100 * manyYears(DAYS, 40_000, 7).wins, 96, 0.5],
  ["night: before any report", chance(night, 0), 50, 1e-9],
  ["night: after B", chance(night, 2), 75, 1e-9],
  ["night: after C", chance(night, 3), 50, 1e-9],
  ["night: after D", chance(night, 4), 100, 1e-9],
  ["night: votes ahead", votesAhead(night), 100, 0],
  ["a no at the first station", chance(8, 1), 12.5, 1e-9],
  ["yes at A and B settles it", chance(3, 2), 100, 1e-9],
  ["no world is a tie", all.filter((w) => votesAhead(w) === 0).length, 0, 0],
  ["signature: tower property on the whole tree", towerMiss(), 0, 1e-9],
  ["average of what is shown after two", 100 * averageShown(2, approved, 0.5), 50, 1e-9],
  ["questions with 4 blocks", 2 ** 4, 16, 0],
  ["questions at the end", 2 ** WORLDS, 65536, 0],
  ["whole year, exact", falseGain(DAYS), 125, 1e-9],
  ["five days, exact", falseGain(5), 19.1, 0.06],
  ["one day, exact", falseGain(1), 5.1, 0.01],
  ["five days, simulated", small.mean, 19.1, 1.5],
  ["five days as a share of the full effect", falseGain(DAYS) / falseGain(5), 6.5, 0.05],
  ["honest gain", honest.mean, 0, 1.6],
  ["honest years with a gain", 100 * honest.wins, 65, 1],
  ["spread with five days", small.sd, 98, 2.5],
  ["spread with five days, exact", exactSpread(5), 98, 0.5],
  ["spread with no leak, exact", exactSpread(0), 102, 0.5],
  ["ten days as a share of the full effect", falseGain(10) / falseGain(DAYS), 0.25, 0.01],
  ["years to see five days", (2 * 98) / 19.1, 10.3, 0.05],
  ["years to see five days, squared", ((2 * 98) / 19.1) ** 2, 105, 0.5],
  ["highest of three steps", mean(three.map((s) => Math.max(...s))), 1, 1e-12],
  ["sell at the first +1", mean(three.map((s) => (Math.max(...s) >= 1 ? 1 : s[3]))), 0, 1e-12],
  ["three steps: reach +1", mean(three.map((s) => (Math.max(...s) >= 1 ? 1 : 0))), 5 / 8, 1e-12],
];
