/** Numbers of lesson 13.4: lookback, forward-start and cliquet options. Rates and volatilities per year. */
import { normCdf } from "@/lib/quant/normal";
import { blackScholes } from "@/lib/quant/options";

export const BASE = { S: 100, r: 0.05, sigma: 0.2, T: 1 };

/** Chance under Q that the lowest log return of the time T is at x < 0 or lower (lesson 13.2). */
export function lowAtMost(x: number, { r, sigma, T } = BASE) {
  const nu = r - sigma ** 2 / 2;
  const s = sigma * Math.sqrt(T);
  return normCdf((x - nu * T) / s) + Math.exp((2 * nu * x) / sigma ** 2) * normCdf((x + nu * T) / s);
}

/** Average of the lowest price: S less the chances of a touch, added up over all levels below S. */
export function meanLow(p = BASE, cells = 4000) {
  const depth = 8 * p.sigma * Math.sqrt(p.T);
  const dx = depth / cells;
  let sum = 0;
  for (let i = 0; i <= cells; i++) {
    const x = -i * dx;
    sum += (i === 0 || i === cells ? 0.5 : 1) * Math.exp(x) * lowAtMost(x, p);
  }
  return p.S * (1 - sum * dx);
}

/** The right to buy at the lowest price of the time T: pays S_T - min. */
export const hindsight = (p = BASE, cells?: number) => p.S - Math.exp(-p.r * p.T) * meanLow(p, cells);

/** The right to buy at the lowest of today's price and n closes. Exact: Spitzer's identity turns the law of a walk's highest point into a sum over single dates. Counted in shares, S_T/S over the lowest price behaves like that highest point, for a walk with the trend r + sigma^2/2. */
export function lowestClose(n: number, { S, r, sigma, T } = BASE) {
  const one = Array.from({ length: n + 1 }, (_, k) => {
    if (!k) return 0;
    const mean = ((r + sigma ** 2 / 2) * T * k) / n;
    const sd = sigma * Math.sqrt((T * k) / n);
    return normCdf(-mean / sd) + Math.exp(-mean + sd ** 2 / 2) * normCdf(mean / sd - sd);
  });
  const all = [1];
  for (let m = 1; m <= n; m++) {
    let sum = 0;
    for (let k = 1; k <= m; k++) sum += one[k] * all[m - k];
    all.push(sum / m);
  }
  return S * (1 - all[n]);
}

/** Call per unit of the share: strike k times the starting price. */
export const unit = (k: number, sigma: number, T = 1, r = BASE.r) => blackScholes({ S: 1, K: k, T, r, sigma });

/** One piece of a ratchet: the rise over the time T, at most `cap`, never below 0. Per 100, paid at the end of the piece, value at its start. */
export const piece = (cap: number, atStrike: number, atCap = atStrike, T = 1) => 100 * (unit(1, atStrike, T) - unit(1 + cap, atCap, T));

/** Value today of `n` pieces in a row, each lasting T. */
export const ratchet = (n: number, value: number, T = 1, r = BASE.r) => Array.from({ length: n }, (_, i) => value * Math.exp(-r * i * T)).reduce((a, b) => a + b, 0);

/** Two worlds with the same options today. In both, the first year has variance H or L, and the two years together 2H or 2L. */
export const [HIGH, LOW] = [0.25, 0.18];
export type World = "same" | "other";
/** Equally likely pairs: variance of the first year, variance of the second. Needs 2 L >= H. */
export function futures(world: World, high = HIGH, low = LOW) {
  const [H, L] = [high ** 2, low ** 2];
  // "same": the second year repeats the first. "other": the total of both years is drawn on its own.
  return world === "same" ? [[H, H], [L, L]] : [[H, H], [H, 2 * L - H], [L, 2 * H - L], [L, L]];
}
const average = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
/** Price today of an ordinary call with strike K after 1 or 2 years. */
export const today = (world: World, K: number, years: 1 | 2, high = HIGH) =>
  average(futures(world, high).map(([a, b]) => blackScholes({ S: 100, K, T: years, r: BASE.r, sigma: Math.sqrt(years === 1 ? a : (a + b) / 2) })));
/** Price today of a call that starts in a year, with strike k times the price of that day. */
export const later = (world: World, k = 1, high = HIGH) => 100 * average(futures(world, high).map(([, b]) => unit(k, Math.sqrt(b))));
