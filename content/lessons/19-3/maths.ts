import { normCdf, normInv, normPdf } from "@/lib/quant/normal";

const cache = new Map<number, number>();
/** Average of the largest of n independent standard normal numbers, by integration. */
export function expectedBest(n: number): number {
  const known = cache.get(n);
  if (known !== undefined) return known;
  const steps = 280;
  const h = 14 / steps;
  let sum = 0;
  for (let k = 0; k <= steps; k++) {
    const x = -6 + k * h;
    const weight = k === 0 || k === steps ? 1 : k % 2 ? 4 : 2;
    sum += weight * x * n * normPdf(x) * normCdf(x) ** (n - 1);
  }
  const value = (sum * h) / 3;
  cache.set(n, value);
  return value;
}
/** The ceiling that needs no independence. */
export const ceiling = (n: number) => Math.sqrt(2 * Math.log(n));
/** Quick approximation for independent tries. */
export const quickBest = (n: number) => 0.4227843351 * normInv(1 - 1 / n) + 0.5772156649 * normInv(1 - 1 / (n * Math.E));

/** Plain standard error of a yearly ratio after this many years. */
export const plainError = (years: number) => 1 / Math.sqrt(years);
/** What multiplies the plain error for independent returns: ratio of one period, skewness, kurtosis. */
export const errorFactor = (s: number, skew: number, kurt: number) => Math.sqrt(1 - skew * s + ((kurt - 1) / 4) * s * s);

/** Long-run share of days on which a random walk with this yearly ratio closes below an earlier high. */
export function belowHigh(ratio: number): number {
  const b = ratio / Math.sqrt(252);
  let sum = 0;
  for (let k = 1; k <= 60000; k++) {
    const add = normCdf(-b * Math.sqrt(k)) / k;
    sum += add;
    if (add < 1e-12) break;
  }
  return 1 - Math.exp(-sum);
}
/** Long-run share of time that a log value with this ratio and volatility is more than d below its high. */
export const deeperThan = (d: number, ratio: number, vol: number) => Math.exp((-2 * ratio * d) / vol);

/**
 * Best of n tries: what it shows, and what it earns next on average.
 * True ratios have the spread `skill`, the errors the spread `error`, and two errors the correlation `link`.
 */
export function bestOf(n: number, skill: number, error: number, link: number) {
  const own = Math.sqrt(skill ** 2 + error ** 2 * (1 - link));
  const shown = expectedBest(n) * own;
  return { shown, next: (shown * skill ** 2) / own ** 2 };
}
