import { normCdf, normInv, normPdf } from "@/lib/quant/normal";

/** Student t with 4 degrees of freedom, divided by the root of 2, so that its standard deviation is 1. */
export function fatInv(p: number): number {
  const a = Math.sqrt(4 * p * (1 - p));
  const q = Math.cos(Math.acos(Math.min(1, a)) / 3) / a;
  return Math.sign(p - 0.5) * Math.sqrt(2 * Math.max(0, q - 1));
}
export const fatPdf = (x: number) => Math.SQRT2 * 0.375 * (1 + (x * x) / 2) ** -2.5;
export function fatCdf(x: number): number {
  const w = x / Math.sqrt(1 + (x * x) / 2);
  return 0.5 + 0.375 * Math.SQRT2 * w * (1 - (w * w) / 6);
}

export type Law = "bell" | "fat";
export const inverse = (law: Law) => (law === "bell" ? normInv : fatInv);
export const density = (law: Law) => (law === "bell" ? normPdf : fatPdf);
export const below = (law: Law) => (law === "bell" ? normCdf : fatCdf);

/** The place of the quantile in a sorted record of n losses, counted from the smallest. */
export const place = (n: number, level: number) => Math.ceil(level * n - 1e-9);
export function historical(losses: ArrayLike<number>, level: number): number {
  return Float64Array.from(losses).sort()[place(losses.length, level) - 1];
}

/** Money lost if the share moves by x percent. One unit is 10,000. */
export const UNIT = 10000;
export type Position = "shares" | "sold" | "bought";
export const lossOf: Record<Position, (x: number) => number> = {
  shares: (x) => -UNIT * x,
  sold: (x) => UNIT * (x * x - 1),
  bought: (x) => UNIT * (1 - x * x),
};
/** Exact Value at Risk of the three positions. */
export function exactVar(position: Position, law: Law, level: number): number {
  const q = inverse(law);
  if (position === "shares") return UNIT * q(level);
  if (position === "sold") return UNIT * (q(0.5 + level / 2) ** 2 - 1);
  return UNIT * (1 - q(1 - level / 2) ** 2);
}

const logFactorial = (n: number) => {
  let s = 0;
  for (let i = 2; i <= n; i++) s += Math.log(i);
  return s;
};
/** Exact density of the k-th smallest of n independent draws. */
export function placeDensity(n: number, k: number, law: Law): (x: number) => number {
  const front = logFactorial(n) - logFactorial(k - 1) - logFactorial(n - k);
  const F = below(law);
  const f = density(law);
  return (x) => Math.exp(front + (k - 1) * Math.log(F(x)) + (n - k) * Math.log(Math.max(1e-300, 1 - F(x)))) * f(x);
}
/** Standard error of the empirical quantile for long records. */
export const quantileError = (n: number, level: number, law: Law) => Math.sqrt((level * (1 - level)) / n) / density(law)(inverse(law)(level));

/** High water in metres. Two bays with the same 99% height. */
export const SEA = { mean: 2, sd: 0.3, calmMean: 1.95, calmSd: 0.2, stormChance: 0.015, stormFrom: 2.2 };
export const wallOf = (level: number) => SEA.mean + SEA.sd * normInv(level);
/** Average extra height of a storm, chosen so that the stormy bay passes the 99% wall on 1% of days too. */
export const STORM = (() => {
  const wall = wallOf(0.99);
  const calmOver = (1 - SEA.stormChance) * (1 - normCdf((wall - SEA.calmMean) / SEA.calmSd));
  return (wall - SEA.stormFrom) / Math.log(SEA.stormChance / (0.01 - calmOver));
})();

export const atLeastOnce = (level: number, days: number) => 1 - level ** days;
