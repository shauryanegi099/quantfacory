import { blackScholes, greeks } from "@/lib/quant/options";
import { createRng } from "@/lib/quant/rng";

/** Money in each share when nothing is said. The third is sold short. */
export const LONG = [600_000, 400_000] as const;

/** Synthetic daily returns of three shares, rounded to 0.1% so that they can be read in a table. */
export function table(days: number, seed: number, rho = 0.8, size = 0.015): number[][] {
  const rng = createRng(seed);
  return Array.from({ length: days }, () => {
    const market = rng.normal();
    return [0, 1, 2].map(() => Math.round(1000 * size * (Math.sqrt(rho) * market + Math.sqrt(1 - rho) * rng.normal())) / 1000);
  });
}

export const dot = (a: readonly number[], b: readonly number[]) => a.reduce((sum, v, j) => sum + v * b[j], 0);

/** Typical day, from the covariance matrix: three shares with equal size and one common correlation. */
export function risk(v: readonly number[], rho: number, size = 0.015): number {
  let sum = 0;
  v.forEach((a, i) => v.forEach((b, j) => (sum += a * b * (i === j ? 1 : rho))));
  return size * Math.sqrt(sum);
}

const CALL = { S: 100, K: 100, T: 1, r: 0.05, sigma: 0.2 } as const;
export const DELTA = greeks(CALL).delta;
export const PRICE = blackScholes(CALL);
export const callAt = (S: number) => blackScholes({ ...CALL, S });

/** Which shapes NumPy puts together: the shape of the result, or null. Compared from the right. */
export function fits(a: number[], b: number[]): number[] | null {
  const out: number[] = [];
  for (let k = 1; k <= Math.max(a.length, b.length); k++) {
    const m = a.at(-k) ?? 1;
    const n = b.at(-k) ?? 1;
    if (m !== n && m !== 1 && n !== 1) return null;
    out.unshift(Math.max(m, n));
  }
  return out;
}
