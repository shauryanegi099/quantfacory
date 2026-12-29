import { normCdf } from "@/lib/quant/normal";

/** Savings jars: a week adds a note with chance p and takes one otherwise. Chance that the jar, `start` notes full, is empty at some point within `weeks`. */
export function emptyAtSomePoint(p: number, start = 4, weeks = 12): number {
  let now = new Map<number, number>([[start, 1]]);
  let empty = 0;
  for (let k = 0; k < weeks; k++) {
    const next = new Map<number, number>();
    for (const [x, q] of now)
      for (const [y, r] of [[x + 1, q * p], [x - 1, q * (1 - p)]])
        if (y === 0) empty += r;
        else next.set(y, (next.get(y) ?? 0) + r);
    now = next;
  }
  return empty;
}
/** Weight of a diary with `ups` good weeks and `downs` bad ones, from a chance p to one half. */
export const diaryWeight = (ups: number, downs: number, p = 0.6) => (0.5 / p) ** ups * (0.5 / (1 - p)) ** downs;

/** Share of all paths that carries half of the weight, when a drift of size `theta` is weighed away over the time T. */
export const halfOfWeight = (theta: number, T = 1) => 1 - normCdf(Math.abs(theta) * Math.sqrt(T));
/** Chance to pick the wrong one of two worlds that differ by the drift theta, after time T. */
export const wrongWorld = (theta: number, T: number) => normCdf((-theta * Math.sqrt(T)) / 2);

/** The share and its variance: dv = nu v dW with W = rho B + sqrt(1 - rho^2) B'. Everything on a horizon of one year. */
export const V0 = 0.04;
/** Drift of W under weights that take theta out of B and lambda out of B'. */
export const pushOnW = (rho: number, theta: number, lambda: number) => -(rho * theta + Math.sqrt(1 - rho * rho) * lambda);
/** Average realised variance of the year under those weights. */
export function averageVariance(nu: number, rho: number, theta: number, lambda: number): number {
  const m = nu * pushOnW(rho, theta, lambda);
  return Math.abs(m) < 1e-12 ? V0 : (V0 * (Math.exp(m) - 1)) / m;
}
