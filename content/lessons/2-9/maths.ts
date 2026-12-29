import { normCdf, normInv, normPdf } from "@/lib/quant/normal";

/** Squared distance of a pair from the middle, both in standard deviations, for a normal pair with correlation rho. */
export const strange = (a: number, b: number, rho: number) => (a * a + b * b - 2 * rho * a * b) / (1 - rho * rho);

/** The crash corner: a Clayton link between two normals. They fall together, and rise apart. */
export const THETA = 2;
/** Its correlation. The facts check it by simulation. */
export const CORNER_RHO = 0.684;
export function corner(u: number, v: number) {
  const w = (u ** -THETA * (v ** (-THETA / (1 + THETA)) - 1) + 1) ** (-1 / THETA);
  return [normInv(u), normInv(Math.min(Math.max(w, 1e-12), 1 - 1e-12))];
}
/** Chance that both are below k, for the crash corner and for a normal pair with the same correlation. */
export const cornerBoth = (k: number) => (2 * normCdf(k) ** -THETA - 1) ** (-1 / THETA);
export function normalBoth(k: number, rho: number) {
  let sum = 0;
  const n = 4000;
  const h = (k + 9) / n;
  for (let i = 0; i < n; i++) {
    const x = -9 + (i + 0.5) * h;
    sum += normPdf(x) * normCdf((k - rho * x) / Math.sqrt(1 - rho * rho));
  }
  return sum * h;
}
