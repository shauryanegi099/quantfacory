import { createRng } from "@/lib/quant/rng";
import { dot, safest, solve, times } from "../18-2/maths";

/** Forty places of a leisure company. Visitors a day, in hundreds, react to sun and to school holidays. */
const SUN = [6, -3, 8, -2, 5, -4, 4, 2];
const HOLIDAY = [3, 4, 2, 5, 1, 4, 3, 2];
export const PLACES = 40;
export const OWN = 4;
export const exposures = (i: number): [number, number] => [SUN[i % 8], HOLIDAY[i % 8]];
/** Variance of the average of the first n places: common part and own part. A share `hidden` of the
 *  own variance is common to all places, a third influence that nobody listed. */
export function split(n: number, own = OWN, hidden = 0, noSun = false) {
  let [a, b] = [0, 0];
  for (let i = 0; i < n; i++) {
    a += exposures(i)[0] / n;
    b += exposures(i)[1] / n;
  }
  if (noSun) a = 0;
  return { sun: a, holiday: b, common: a * a + b * b, own: own * own * (hidden + (1 - hidden) / n) };
}

/** How many numbers a covariance matrix needs: pair by pair, and from K factors. */
export const pairNumbers = (n: number) => (n * (n + 1)) / 2;
export const factorNumbers = (n: number, k: number) => n * k + (k * (k + 1)) / 2 + n;

/** Made-up shares with three factors, volatilities in percent a year. */
export const SHARES = 40;
export const FACTOR_VOL = [15, 12, 12];
export interface World {
  B: number[][];
  own: number[];
  table: number[][];
}
export function shareWorld(seed: number, n = SHARES): World {
  const rng = createRng(seed);
  // neighbours in the list react alike to the second and third factor, like firms of one industry
  const B = Array.from({ length: n }, (_, i) => {
    const angle = (2 * Math.PI * i) / n;
    return [0.7 + 0.6 * rng.uniform(), 1.3 * Math.cos(angle), 1.3 * Math.sin(angle)];
  });
  const own = B.map(() => 18 + 14 * rng.uniform());
  return { B, own, table: fromFactors(B, FACTOR_VOL.map((v, i) => FACTOR_VOL.map((_, j) => (i === j ? v * v : 0))), own.map((v) => v * v)) };
}
export function fromFactors(B: number[][], F: number[][], own: number[]): number[][] {
  const BF = B.map((row) => F.map((_, k) => row.reduce((s, b, j) => s + b * F[j][k], 0)));
  return BF.map((row, i) => B.map((other, j) => dot(row, other) + (i === j ? own[i] : 0)));
}

/** Days of returns (percent, scaled to a year) grow. At each stop: the table pair by pair, and the
 *  table from regressions on the first k observed factors. */
export function estimates(world: World, stops: number[], k: number, seed: number) {
  const n = world.B.length;
  const m = n + 3;
  const rng = createRng(seed);
  const sum = new Float64Array(m);
  const cross = Array.from({ length: m }, () => new Float64Array(m));
  const day = new Float64Array(m);
  const out: { sample: number[][]; model: number[][] }[] = [];
  let next = 0;
  for (let d = 1; next < stops.length; d++) {
    for (let j = 0; j < 3; j++) day[n + j] = FACTOR_VOL[j] * rng.normal();
    for (let i = 0; i < n; i++) day[i] = world.B[i][0] * day[n] + world.B[i][1] * day[n + 1] + world.B[i][2] * day[n + 2] + world.own[i] * rng.normal();
    for (let i = 0; i < m; i++) {
      sum[i] += day[i];
      const row = cross[i];
      for (let j = 0; j <= i; j++) row[j] += day[i] * day[j];
    }
    if (d < stops[next]) continue;
    const c = (i: number, j: number) => (cross[Math.max(i, j)][Math.min(i, j)] - (sum[i] * sum[j]) / d) / (d - 1);
    const sample = world.B.map((_, i) => world.B.map((_, j) => c(i, j)));
    const F = Array.from({ length: k }, (_, a) => Array.from({ length: k }, (_, b) => c(n + a, n + b)));
    const B = world.B.map((_, i) => solve(F, F.map((_, a) => c(i, n + a))));
    const own = B.map((b, i) => ((sample[i][i] - b.reduce((s, v, a) => s + v * c(i, n + a), 0)) * (d - 1)) / (d - 1 - k));
    out.push({ sample, model: fromFactors(B, F, own) });
    next++;
  }
  return out;
}
/** True volatility of the safest mix that a measured table proposes. */
export const realRisk = (measured: number[][], truth: number[][]) => {
  const w = safest(measured);
  return Math.sqrt(dot(w, times(truth, w)));
};

/** A fund with exposure 1 to the market and −h to a second factor, in % a year. */
export const BOOK = { market: 16, second: 20, link: 0.8, own: 4 };
export function blame(h: number, link = BOOK.link) {
  const joint = -h * link * BOOK.market * BOOK.second;
  return { market: BOOK.market ** 2 + joint, second: (h * BOOK.second) ** 2 + joint, own: BOOK.own ** 2, total: BOOK.market ** 2 + (h * BOOK.second) ** 2 + 2 * joint + BOOK.own ** 2 };
}
