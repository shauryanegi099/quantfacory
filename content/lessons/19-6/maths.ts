import type { createRng } from "@/lib/quant/rng";

/** Ratio of a year from the correlation of the forecasts, the number of shares and the periods in a year. */
export const law = (ic: number, shares: number, periods: number) => ic * Math.sqrt(shares * periods);

/** How many independent shares N linked ones are worth. `link` is the correlation of two bets. */
export const worth = (shares: number, link: number) => shares / (1 + (shares - 1) * link);

/** Rank correlation of two jointly normal numbers with ordinary correlation rho. */
export const rankOfNormal = (rho: number) => (6 / Math.PI) * Math.asin(rho / 2);

/** Ranks from 1 (smallest) to n. No ties. */
export function ranks(x: ArrayLike<number>) {
  const order = Array.from({ length: x.length }, (_, i) => i).sort((a, b) => x[a] - x[b]);
  const out = new Float64Array(x.length);
  order.forEach((i, k) => (out[i] = k + 1));
  return out;
}

export function correlation(a: ArrayLike<number>, b: ArrayLike<number>) {
  const n = a.length;
  let ma = 0;
  let mb = 0;
  for (let i = 0; i < n; i++) {
    ma += a[i] / n;
    mb += b[i] / n;
  }
  let ab = 0;
  let aa = 0;
  let bb = 0;
  for (let i = 0; i < n; i++) {
    ab += (a[i] - ma) * (b[i] - mb);
    aa += (a[i] - ma) ** 2;
    bb += (b[i] - mb) ** 2;
  }
  return ab / Math.sqrt(aa * bb);
}

export const rankCorrelation = (a: ArrayLike<number>, b: ArrayLike<number>) => correlation(ranks(a), ranks(b));

/** Forty shares with ratings and returns. The first one gets the given rating and the return `wild`. */
export function fortyShares(link: number, rating: number, wild: number, rng: ReturnType<typeof createRng>) {
  const z = new Float64Array(40);
  const r = new Float64Array(40);
  for (let i = 0; i < 40; i++) {
    z[i] = rng.normal();
    r[i] = link * z[i] + Math.sqrt(1 - link * link) * rng.normal();
  }
  z[0] = rating;
  r[0] = wild;
  return { z, r };
}
