import type { Fact } from "@/lib/lesson-types";
import { normCdf } from "@/lib/quant/normal";
import { createRng } from "@/lib/quant/rng";
import { DAYS, keep, lassoScore, oppositeSigns, pair, RHO, ridgeScore, SHARE, slopes, soft, STRENGTH, taken, TWIN, TWIN_ERROR } from "./maths";

const wishes = [5, 3, 0.8, 0.3];
const total = (kilo: number, square: number) => wishes.reduce((s, z) => s + taken(z, kilo, square), 0);
const belief = (r2: number, p = 20) => (p * (1 - r2)) / r2;
const strength = (r2: number) => r2 / (1 - r2);
const cuts = Array.from({ length: 351 }, (_, i) => i / 100);
const bestLasso = (kind: string) => Math.max(...cuts.map((c) => lassoScore(c, slopes(kind))));

/** Share of samples in which the lasso with a cut of one standard error keeps only one twin, and only the first. */
function dropped(cut: number) {
  const rng = createRng(17);
  let one = 0;
  let first = 0;
  const N = 6000;
  for (let k = 0; k < N; k++) {
    const u = rng.normal();
    const x = TWIN + TWIN_ERROR * u;
    const y = TWIN + TWIN_ERROR * (-RHO * u + Math.sqrt(1 - RHO * RHO) * rng.normal());
    const [a, b] = pair([x + RHO * y, y + RHO * x], cut / Math.sqrt(DAYS), 0, [x, y]);
    one += Number((a === 0) !== (b === 0)) / N;
    first += Number(a !== 0 && b === 0) / N;
  }
  return { one, first };
}
const gone = dropped(1);
const mu = Math.sqrt(STRENGTH / 20) * Math.sqrt(DAYS);
const twice = 2 * belief(SHARE);

export const facts: Fact[] = [
  ["guess: suitcase-fees", total(1, 0), 6, 1e-9],
  ["guess: days-that-say-zero", belief(SHARE), 3980, 1e-6],
  ["guess: signal-twins", 100 * oppositeSigns(), 72, 0.5],
  ["fee on half the square", total(0, 1), 4.55, 1e-9],
  ["both fees", total(1, 1), 3, 1e-9],
  ["charger under the square fee", taken(0.3, 0, 1), 0.15, 1e-9],
  ["square fee of 3 keeps", taken(1, 0, 3), 0.25, 1e-9],
  ["ridge without penalty, in %", 100 * ridgeScore(0), -0.29, 0.005],
  ["ridge at its best, in %", 100 * ridgeScore(belief(SHARE)), 0.19, 0.005],
  ["the best penalty is the best of a grid", Number(Math.max(...cuts.map((c) => ridgeScore(4000 * c))) <= ridgeScore(belief(SHARE))), 1, 0],
  ["factor of the slopes", keep(belief(SHARE)), 0.39, 0.005],
  ["half the best penalty costs, in %", 100 * (ridgeScore(belief(SHARE)) - ridgeScore(belief(SHARE) / 2)), 0.038, 0.0005],
  ["twice the best penalty costs, in %", 100 * (ridgeScore(belief(SHARE)) - ridgeScore(twice)), 0.028, 0.0005],
  ["no penalty costs, in %", 100 * (ridgeScore(belief(SHARE)) - ridgeScore(0)), 0.48, 0.005],
  ["proud belief, weak truth, in %", 100 * ridgeScore(belief(0.02), DAYS, 20, strength(0.0025)), -0.18, 0.005],
  ["lasso with 20 equal signals, in %", 100 * bestLasso("equal"), 0.08, 0.005],
  ["lasso with 3 strong signals, in %", 100 * bestLasso("three"), 0.21, 0.005],
  ["correlation of the forecasts", (STRENGTH / Math.sqrt(STRENGTH + 20 / DAYS)) * Math.sqrt(1 - SHARE), 0.044, 0.0005],
  ["as a yearly ratio", 0.044 * Math.sqrt(252), 0.7, 0.005],
  ["cut of lambda 50 in standard errors", 50 / Math.sqrt(DAYS), 1, 0.01],
  ["useless column survives a cut of 1, in %", 200 * (1 - normCdf(1)), 32, 0.5],
  ["useless column survives a cut of 2, in %", 200 * (1 - normCdf(2)), 5, 0.5],
  ["true signals dropped at a cut of 1", 20 * (normCdf(1 - mu) - normCdf(-1 - mu)), 11, 0.2],
  ["twins: the lasso drops one, in %", 100 * gone.one, 80, 3],
  ["twins: the first one is kept alone, in %", 100 * gone.first, 40, 2],
  ["small unit: sum of squares", DAYS * 0.01 ** 2, 0.25, 0.005],
  ["small unit: factor", (DAYS * 1e-4) / (DAYS * 1e-4 + 3980), 0.00006, 0.000005],
  ["one slope for the sum, in %", 100 * (SHARE - (1 - SHARE) / DAYS), 0.46, 0.005],
  ["problem 1: ridge", 0.06 * keep(1000, 1000), 0.03, 1e-9],
  ["problem 1: lasso", soft(-0.03, 0.02), -0.01, 1e-9],
  ["problem 2: least squares, in %", 100 * ridgeScore(0, 1260, 10, strength(0.01)), 0.21, 0.005],
  ["problem 2: best penalty", belief(0.01, 10), 990, 1e-6],
  ["problem 2: best score, in %", 100 * ridgeScore(990, 1260, 10, strength(0.01)), 0.56, 0.0005],
  ["problem 2: modest penalty", belief(0.0025, 10), 3990, 1e-6],
  ["problem 2: modest belief, in %", 100 * ridgeScore(3990, 1260, 10, strength(0.01)), 0.38, 0.005],
  ["problem 5: border of the penalty, n = 8,000", ridgeScore((2 * 8000 * 3980) / (8000 - 3980), 8000) - ridgeScore(0, 8000), 0, 1e-12],
  ["problem 5: a huge penalty beats none", Number(ridgeScore(1e7) > ridgeScore(0)), 1, 0],
];
