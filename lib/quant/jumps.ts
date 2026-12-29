/** Merton (1976): Brownian motion plus lognormal jumps. All parameters are risk-neutral. */
import { black76, type Kind } from "./options";

export interface MertonParams {
  sigma: number;
  /** expected jumps per year */
  jumpRate: number;
  /** mean of the log jump size */
  jumpMean: number;
  /** standard deviation of the log jump size */
  jumpStd: number;
}

/** Option on a forward: a Poisson-weighted sum of Black-76 prices. */
export function merton76(F: number, K: number, T: number, D: number, kind: Kind, p: MertonParams): number {
  const m = Math.exp(p.jumpMean + 0.5 * p.jumpStd ** 2) - 1;
  const lam = p.jumpRate * T;
  const base = F * Math.exp(-lam * m); // keeps the expected price at F
  let weight = Math.exp(-lam);
  let total = 0;
  let seen = 0;
  for (let n = 0; n < 400; n++) {
    const s2 = p.sigma ** 2 + (n * p.jumpStd ** 2) / T;
    total += weight * black76(base * (1 + m) ** n, K, T, Math.sqrt(s2), D, kind);
    seen += weight;
    if (1 - seen < 1e-15 && n > lam) break;
    weight *= lam / (n + 1);
  }
  return total;
}
