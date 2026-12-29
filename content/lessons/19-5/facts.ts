import type { Fact } from "@/lib/lesson-types";
import { createRng } from "@/lib/quant/rng";
import { bestBand, beliefBroken, cycleDays, gapWithBreak, look, looseGap, pulledWidth, reachPulled, wall, yearlyGain, type Book } from "./maths";

const corr = (a: number[], b: number[]) => {
  const ma = a.reduce((s, v) => s + v, 0) / a.length;
  const mb = b.reduce((s, v) => s + v, 0) / b.length;
  let ab = 0;
  let aa = 0;
  let bb = 0;
  a.forEach((v, i) => {
    ab += (v - ma) * (b[i] - mb);
    aa += (v - ma) ** 2;
    bb += (b[i] - mb) ** 2;
  });
  return ab / Math.sqrt(aa * bb);
};
const A = [3, 1, -2, 4, -3, 1];
const B = [1, 4, -4, 5, -1, -1];
const C = [4, 2, -1, 5, -2, 2];
const widest = (x: number[]) => {
  let gap = 0;
  let top = 0;
  x.forEach((v, i) => {
    gap += v - A[i];
    top = Math.max(top, Math.abs(gap));
  });
  return top;
};

/** Results of days 101 to 350 for many gaps: average and the worst twentieth. */
const after = (cut: number, stop: number) => {
  const rng = createRng(77);
  const end: number[] = [];
  const runs = 20_000;
  for (let k = 0; k < runs; k++) {
    const z = gapWithBreak(350, cut, 10, rng);
    const book: Book = { held: 0, barred: 0 };
    look(book, z[0], 1, stop);
    let sum = 0;
    for (let d = 1; d <= 350; d++) {
      if (d > 100) sum += book.held * (z[d] - z[d - 1]);
      look(book, z[d], 1, stop);
    }
    end.push(sum);
  }
  end.sort((x, y) => x - y);
  return { mean: end.reduce((s, v) => s + v / runs, 0), low: end[runs / 20] };
};
const loose = after(100, Infinity);
const stopped = after(100, 3);
const healthy = after(350, Infinity);
const healthyStopped = after(350, 3);
const step = 1.5 * Math.sqrt(0.2);

export const facts: Fact[] = [
  ["guess: same-moves-other-gap", looseGap(1.5, 0.9, 250), 10.6, 0.05],
  ["guess: wait-for-the-band", bestBand(0.3), 1, 0.05],
  ["guess: when-the-rope-breaks", loose.mean, 0, 0.12],
  ["stations: correlation of A and B", corr(A, B), 0.74, 0.005],
  ["stations: correlation of A and C", corr(A, C), 1, 1e-12],
  ["stations: widest gap of B", widest(B), 2, 0],
  ["stations: widest gap of C", widest(C), 6, 0],
  ["difference of a day, in %", step, 0.67, 0.005],
  ["gap with 0.99 after a year, in %", looseGap(1.5, 0.99, 250), 3.4, 0.05],
  ["width with a pull, in %", pulledWidth(step, 10), 2, 0.2],
  ["cost of a round trip, in spreads", (4 * 0.15) / 2, 0.3, 1e-12],
  ["cycle at 0.5", cycleDays(0.5, 10), 9, 0.5],
  ["cycle at 1", cycleDays(1, 10), 22, 0.5],
  ["cycle at 1.5", cycleDays(1.5, 10), 42, 0.5],
  ["cycle at 2", cycleDays(2, 10), 86, 0.5],
  ["gain at 0.5", yearlyGain(0.5, 0.3, 10), 5.3, 0.05],
  ["gain at 1", yearlyGain(1, 0.3, 10), 8.2, 0.05],
  ["gain at 1.5", yearlyGain(1.5, 0.3, 10), 7.2, 0.05],
  ["gain at 2", yearlyGain(2, 0.3, 10), 5, 0.05],
  ["best band", bestBand(0.3), 1.03, 0.005],
  ["best band is a maximum", Math.min(yearlyGain(bestBand(0.3), 0.3, 10) - yearlyGain(0.98, 0.3, 10), yearlyGain(bestBand(0.3), 0.3, 10) - yearlyGain(1.09, 0.3, 10)) > 0 ? 1 : 0, 1, 0],
  ["two spreads earn less, in %", 100 * (1 - yearlyGain(2, 0.3, 10) / yearlyGain(bestBand(0.3), 0.3, 10)), 39, 0.5],
  ["best band at a cost of 0.1", bestBand(0.1), 0.69, 0.005],
  ["best band at a cost of 0.8", bestBand(0.8), 1.55, 0.005],
  ["gain lost from a cost of 0.1 to 0.8, in %", 100 * (1 - yearlyGain(bestBand(0.8), 0.8, 10) / yearlyGain(bestBand(0.1), 0.1, 10)), 62, 0.5],
  ["band 0.8 against the best", yearlyGain(0.8, 0.3, 10) / yearlyGain(bestBand(0.3), 0.3, 10) > 0.95 ? 1 : 0, 1, 0],
  ["band 1.3 against the best", yearlyGain(1.3, 0.3, 10) / yearlyGain(bestBand(0.3), 0.3, 10) > 0.95 ? 1 : 0, 1, 0],
  ["desk, a year in thousands", 8.17 * 20, 163, 0.5],
  ["speed per day", Math.LN2 / 10, 0.069, 0.0005],
  ["false finds among 190", 190 * 0.05, 9.5, 1e-9],
  ["false finds among 8", 8 * 0.05, 0.4, 1e-9],
  ["a found pair earns, in spreads", (1.6 * 9.51 - 8.6 * 1.1) / 10.2, 0.6, 0.05],
  ["false share of the finds, one in", 10.2 / 1.6, 6, 0.5],
  ["after a break, average with a stop", stopped.mean, 0, 0.12],
  ["after a break, worst twentieth", loose.low, -9, 0.25],
  ["after a break, worst twentieth with a stop", stopped.low, -4, 0.25],
  ["the stop costs a healthy gap", healthy.mean - healthyStopped.mean, 0.7, 0.1],
  ["the stop costs a healthy gap, in %", 100 * (1 - healthyStopped.mean / healthy.mean), 7, 1],
  ["healthy gap reaches 3 before 0, in %", 100 * reachPulled(1, 3), 3.4, 0.05],
  ["integral up to 1", wall(1), 1.195, 0.0005],
  ["integral up to 3", wall(3), 35.4, 0.05],
  ["belief in a break at 3, in %", 100 * beliefBroken(0.05, 1, 3), 34, 0.5],
  ["belief in a break at 4, in %", 100 * beliefBroken(0.05, 1, 4), 90, 0.5],
  ["bill: percent", 2 * 1.8 * 0.1, 0.36, 1e-12],
  ["bill: spreads", 0.36 / 1.5, 0.24, 1e-12],
  ["bill: net, in %", 0.76 * 1.5, 1.14, 1e-12],
  ["fifty shares: pairs", (50 * 49) / 2, 1225, 0],
  ["fifty shares: false finds", 1215 * 0.05, 60.75, 1e-9],
  ["fifty shares: false share, in %", (100 * 60.75) / 66.75, 91, 0.1],
  ["fifty shares, strict: false share, in %", (100 * 1.215) / 3.715, 33, 0.5],
];
