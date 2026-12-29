import { normCdf, normPdf } from "@/lib/quant/normal";
import { createRng } from "@/lib/quant/rng";

/** The logarithm of the gamma function (Lanczos), for x above 0. */
export function logGamma(x: number): number {
  const c = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5];
  let sum = 1.000000000190015;
  c.forEach((v, i) => (sum += v / (x + 1 + i)));
  const t = x + 5.5;
  return (x + 0.5) * Math.log(t) - t + Math.log((2.5066282746310005 * sum) / x);
}

export const betaPdf = (p: number, a: number, b: number) =>
  p <= 0 || p >= 1 ? 0 : Math.exp(logGamma(a + b) - logGamma(a) - logGamma(b) + (a - 1) * Math.log(p) + (b - 1) * Math.log(1 - p));

const CELLS = 4000;
/** Chance below each of 4001 points between 0 and 1. */
function betaTable(a: number, b: number): Float64Array {
  const table = new Float64Array(CELLS + 1);
  for (let i = 1; i <= CELLS; i++) table[i] = table[i - 1] + betaPdf((i - 0.5) / CELLS, a, b) / CELLS;
  return table;
}
export const betaBelow = (p: number, a: number, b: number) => betaTable(a, b)[Math.round(p * CELLS)];
/** The middle 95%. */
export function betaRange(a: number, b: number): [number, number] {
  const table = betaTable(a, b);
  const at = (q: number) => table.findIndex((v) => v >= q) / CELLS;
  return [at(0.025), at(0.975)];
}
/** Chance that a draw from the first beta is above a draw from the second. */
export function betaBeats(a: number, b: number, c: number, d: number): number {
  const other = betaTable(c, d);
  let sum = 0;
  for (let i = 1; i <= CELLS; i++) sum += (betaPdf((i - 0.5) / CELLS, a, b) / CELLS) * ((other[i] + other[i - 1]) / 2);
  return sum;
}

/** The town is Beta(12, 4): 75% good on average, worth 16 reviews. */
export const PRIOR_A = 12;

/** Normal prior, normal record: weight of the record, best guess and its spread. */
export function blend(average: number, se: number, m = 0, tau = 2) {
  const before = 1 / tau ** 2;
  const record = 1 / se ** 2;
  const w = record / (before + record);
  return { w, guess: w * average + (1 - w) * m, spread: Math.sqrt(1 / (before + record)) };
}

/** Skill has spread TAU, a record has the error SE. */
export const TAU = 2;
export const SE = 5;
/** How often the 95% range of a record holds the true skill, among the records above the top `share`. */
export function coverageOfTheBest(share: number, z: number): number {
  const total = Math.sqrt(TAU ** 2 + SE ** 2);
  const { w, spread } = blend(1, SE);
  const from = z * total;
  const step = 0.002;
  let sum = 0;
  for (let x = from + step / 2; x < from + 40; x += step)
    sum += (step * normPdf(x / total) * (normCdf((x + 1.96 * SE - w * x) / spread) - normCdf((x - 1.96 * SE - w * x) / spread))) / total;
  return sum / share;
}

export interface Fund {
  skill: number;
  record: number;
}
export function funds(count: number, seed: number): Fund[] {
  const rng = createRng(seed);
  return Array.from({ length: count }, () => {
    const skill = TAU * rng.normal();
    return { skill, record: skill + SE * rng.normal() };
  });
}
