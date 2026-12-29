import { blackScholes, impliedVol76, type Kind } from "@/lib/quant/options";
import { createRng, mixSeed } from "@/lib/quant/rng";

export const YEAR = 252;
export const MONTH = 21;
export const SIGMA = 0.2;
const RATE = 0.05;

/** Yearly volatility from daily log returns, no average subtracted. */
export function realised(r: ArrayLike<number>, from = 0, to = r.length): number {
  let sum = 0;
  for (let i = from; i < to; i++) sum += r[i] * r[i];
  return Math.sqrt((sum / (to - from)) * YEAR);
}

/** Typical error of that number: sigma sqrt((kurtosis - 1) / n) / 2, for many days. */
export const typicalError = (sigma: number, n: number, kurtosis = 3) => (sigma * Math.sqrt((kurtosis - 1) / n)) / 2;

/** `months` stretches of `days` daily returns at a volatility of 20%. Fat days follow a Student t with 6 degrees of freedom, kurtosis 6. */
export function months(count: number, days: number, fat: boolean, seed: number): Float64Array[] {
  const sd = SIGMA / Math.sqrt(YEAR);
  return Array.from({ length: count }, (_, m) => {
    const rng = createRng(mixSeed(seed, m));
    return Float64Array.from({ length: days }, () => {
      const z = rng.normal();
      if (!fat) return sd * z;
      let chi = 0;
      for (let i = 0; i < 6; i++) chi += rng.normal() ** 2;
      return (sd * z * Math.sqrt(4 / 6)) / Math.sqrt(chi / 6);
    });
  });
}

/** Four options on one share at 100, with 5% interest. Prices as they would stand on a screen. */
export interface Quote {
  name: string;
  short: string;
  K: number;
  T: number;
  kind: Kind;
  price: number;
}
export const QUOTES: Quote[] = [
  { name: "one-year call at 100", short: "1 year, call 100", K: 100, T: 1, kind: "call", price: 10.45 },
  { name: "one-week call at 100", short: "1 week, call 100", K: 100, T: 1 / 52, kind: "call", price: 1.38 },
  { name: "three-month put at 90", short: "3 months, put 90", K: 90, T: 0.25, kind: "put", price: 1.34 },
  { name: "three-month call at 110", short: "3 months, call 110", K: 110, T: 0.25, kind: "call", price: 0.91 },
];
export const priceAt = ({ K, T, kind }: Quote, sigma: number) => blackScholes({ S: 100, K, T, r: RATE, sigma, kind });
export const standsFor = ({ K, T, kind, price }: Quote) => {
  const D = Math.exp(-RATE * T);
  return impliedVol76(price, 100 / D, K, T, D, kind);
};

/** Independent numbers in n averages over m days each, when each window starts one day after the last. */
export function independent(n: number, m: number): number {
  let row = 1;
  for (let l = 1; l < m; l++) row += 2 * (1 - l / n) * (1 - l / m);
  return n / row;
}

/** What the measured volatility is on average, as a share of the true one, for n bell-shaped days: a little below 1. */
export function shortfall(n: number): number {
  // sqrt(2/n) Gamma((n+1)/2) / Gamma(n/2), built up from n = 1 and n = 2
  let ratio = n % 2 ? 1 / Math.sqrt(Math.PI) : Math.sqrt(Math.PI) / 2;
  for (let k = n % 2 ? 1 : 2; k < n; k += 2) ratio *= (k + 1) / k;
  return ratio * Math.sqrt(2 / n);
}
