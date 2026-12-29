import { normCdf, normInv, normPdf } from "@/lib/quant/normal";

const X = Float64Array.from({ length: 401 }, (_, i) => -8 + 0.04 * i);
const PHI = X.map((x) => normCdf(x));

/** Average of the largest of n independent standard normals. */
export function meanOfBest(n: number): number {
  let s = 0;
  for (let i = 0; i < X.length; i++) {
    const p = PHI[i] ** n;
    s += X[i] >= 0 ? 1 - p : -p;
  }
  return 0.04 * (s - 0.5); // the point 0 is the end of both integrals
}

/** Density of the largest of n independent standard normals. */
export const densityOfBest = (x: number, n: number) => n * normPdf(x) * normCdf(x) ** (n - 1);

/** What the best of n passes only with this chance. */
export const hurdle = (n: number, chance = 0.05) => normInv((1 - chance) ** (1 / n));

/** Average time until the k-th of n exponential waits with this mean is over. */
export function meanOfKth(n: number, k: number, mean: number): number {
  let s = 0;
  for (let j = n - k + 1; j <= n; j++) s += mean / j;
  return s;
}

/** Density of the k-th smallest of n exponential waits. */
export function densityOfKth(x: number, n: number, k: number, mean: number): number {
  if (x < 0) return 0;
  const F = 1 - Math.exp(-x / mean);
  let c = n;
  for (let j = 1; j < k; j++) c *= (n - j) / j;
  return (c * F ** (k - 1) * Math.exp((-x * (n - k + 1)) / mean)) / mean;
}
