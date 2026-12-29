import { normCdf } from "@/lib/quant/normal";
import type { Rng } from "@/lib/quant/rng";

/** Chance that μt + σB_t is below its start at time t. */
export const belowStart = (mu: number, sigma: number, t: number) => (t > 0 ? normCdf((-mu * Math.sqrt(t)) / sigma) : 0.5);
/** Time after which that chance is 2.5%. */
export const yearsNeeded = (mu: number, sigma: number) => ((1.96 * sigma) / mu) ** 2;

/** Second path's move, from the first one's move and a fresh one. */
export const mixed = (rho: number, z1: number, z2: number) => rho * z1 + Math.sqrt(Math.max(0, 1 - rho * rho)) * z2;
/** Chance that two moves with correlation `rho` have the same sign. */
export const sameWay = (rho: number) => 0.5 + Math.asin(rho) / Math.PI;
/** Yearly volatility of "one of A, minus h of B". */
export const gapVol = (rho = 0.8, a = 0.2, b = 0.25, h = 1) => Math.sqrt(a * a + h * h * b * b - 2 * h * rho * a * b);

/** Sum of products of small moves of two paths over [0, 1], cut into n steps. */
export function products(rng: Rng, rho: number, n: number): number {
  let sum = 0;
  for (let i = 0; i < n; i++) {
    const z1 = rng.normal();
    sum += (z1 * mixed(rho, z1, rng.normal())) / n;
  }
  return sum;
}
