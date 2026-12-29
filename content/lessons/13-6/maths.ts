/** Numbers of lesson 13.6: options on two prices. Rates and volatilities per year, one year to expiry. */
import { normCdf, normPdf } from "@/lib/quant/normal";
import { blackScholes, exchangeOption } from "@/lib/quant/options";

export const BASE = { S1: 100, S2: 100, s1: 0.2, s2: 0.3, rho: 0.5, r: 0.05, T: 1 };
export type Two = typeof BASE;

/** Volatility of the ratio of two prices. */
export const ratioVol = (s1: number, s2: number, rho: number) => Math.sqrt(Math.max(s1 ** 2 + s2 ** 2 - 2 * rho * s1 * s2, 0));
export const exchange = (p: Two = BASE) => (p.rho > 0.99999 && p.s1 === p.s2 ? Math.max(p.S1 - p.S2, 0) : exchangeOption(p.S1, p.S2, p.T, p.s1, p.s2, p.rho));
export const call = (S: number, K: number, sigma: number, r = BASE.r, T = 1) => blackScholes({ S, K, T, r, sigma });

/** Price today of max(a S1 + b S2 - K, 0) with b > 0: given the first price, this is a call on the second one. */
export function onTwo(a: number, b: number, K: number, p: Two = BASE, n = 400) {
  const { S1, S2, s1, s2, r, T } = p;
  const rho = Math.min(Math.max(p.rho, -0.9999), 0.9999);
  const D = Math.exp(-r * T);
  const own = s2 * Math.sqrt((1 - rho ** 2) * T);
  let sum = 0;
  for (let i = 0; i < n; i++) {
    const z = -8 + (16 * (i + 0.5)) / n;
    const first = S1 * Math.exp((r - s1 ** 2 / 2) * T + s1 * Math.sqrt(T) * z);
    // average of the second price, given z
    const mean = S2 * Math.exp(r * T + s2 * rho * Math.sqrt(T) * z - (s2 ** 2 * rho ** 2 * T) / 2);
    const strike = (K - a * first) / b;
    let value: number;
    if (strike <= 0) value = mean - strike;
    else {
      const d = Math.log(mean / strike) / own + own / 2;
      value = mean * normCdf(d) - strike * normCdf(d - own);
    }
    sum += ((normPdf(z) * 16) / n) * b * value;
  }
  return D * sum;
}
/** Call on the average of both shares. */
export const basket = (p: Two = BASE, K = 100) => onTwo(0.5, 0.5, K, p);
/** Half a call on each share. */
export const separate = (p: Two = BASE, K = 100) => (call(p.S1, K, p.s1, p.r, p.T) + call(p.S2, K, p.s2, p.r, p.T)) / 2;
/** Right to receive the second share for the first one and K in money. */
export const spread = (K: number, p: Two = BASE) => onTwo(-1, 1, K, p);

/** A foreign share, paid out at home at a fixed exchange rate. X is the home price of one unit of foreign money. */
export const FOREIGN = { S: 100, X: 1, r: 0.05, rf: 0.03, sS: 0.2, sX: 0.1, rho: -0.5, T: 1 };
export type Foreign = typeof FOREIGN;
export const growth = (p: Foreign = FOREIGN) => p.rf - p.rho * p.sS * p.sX;
export const quantoForward = (p: Foreign = FOREIGN) => p.S * Math.exp(growth(p) * p.T);
export const plainForward = (p: Foreign = FOREIGN) => p.S * Math.exp(p.rf * p.T);
/** Call on the foreign share, paid at home at the rate 1. The growth goes in as a dividend yield. */
export const quantoCall = (K: number, p: Foreign = FOREIGN) => blackScholes({ S: p.S, K, T: p.T, r: p.r, sigma: p.sS, q: p.r - growth(p) });
export const naiveCall = (K: number, p: Foreign = FOREIGN) => blackScholes({ S: p.S, K, T: p.T, r: p.r, sigma: p.sS, q: p.r - p.rf });
