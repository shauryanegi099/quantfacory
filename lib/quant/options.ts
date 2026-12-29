/**
 * Closed-form option prices.
 *
 * Conventions: rates are continuously compounded, volatility is annual, time is
 * in years. Theta is per year. Vega and rho are per 1.00 change. All prices are
 * expectations under the risk-neutral measure Q.
 */
import { normCdf, normPdf } from "./normal";

export type Kind = "call" | "put";

export interface Contract {
  S: number;
  K: number;
  T: number;
  r: number;
  sigma: number;
  /** continuous dividend yield */
  q?: number;
  kind?: Kind;
}

/** Undiscounted lognormal option on a forward: E[max(±(F_T − K), 0)] with total standard deviation s. */
function lognormalOption(F: number, K: number, s: number, kind: Kind): number {
  const sign = kind === "call" ? 1 : -1;
  if (s <= 0) return Math.max(sign * (F - K), 0);
  const d1 = Math.log(F / K) / s + s / 2;
  return sign * (F * normCdf(sign * d1) - K * normCdf(sign * (d1 - s)));
}

export function blackScholes({ S, K, T, r, sigma, q = 0, kind = "call" }: Contract): number {
  return Math.exp(-r * T) * lognormalOption(S * Math.exp((r - q) * T), K, sigma * Math.sqrt(T), kind);
}

export interface Greeks {
  delta: number;
  gamma: number;
  vega: number;
  theta: number;
  rho: number;
}

export function greeks({ S, K, T, r, sigma, q = 0, kind = "call" }: Contract): Greeks {
  const sign = kind === "call" ? 1 : -1;
  const s = sigma * Math.sqrt(T);
  const d1 = (Math.log(S / K) + (r - q) * T) / s + s / 2;
  const d2 = d1 - s;
  const Dq = Math.exp(-q * T);
  const Dr = Math.exp(-r * T);
  return {
    delta: sign * Dq * normCdf(sign * d1),
    gamma: (Dq * normPdf(d1)) / (S * s),
    vega: S * Dq * normPdf(d1) * Math.sqrt(T),
    theta:
      (-S * Dq * normPdf(d1) * sigma) / (2 * Math.sqrt(T)) -
      sign * r * K * Dr * normCdf(sign * d2) +
      sign * q * S * Dq * normCdf(sign * d1),
    rho: sign * K * T * Dr * normCdf(sign * d2),
  };
}

/** Pays 1 if S_T > K (call) or S_T < K (put). */
export function digital({ S, K, T, r, sigma, q = 0, kind = "call" }: Contract): number {
  const sign = kind === "call" ? 1 : -1;
  const s = sigma * Math.sqrt(T);
  const d2 = (Math.log(S / K) + (r - q) * T) / s - s / 2;
  return Math.exp(-r * T) * normCdf(sign * d2);
}

/** Option on a forward or future. D is the discount factor to expiry. */
export function black76(F: number, K: number, T: number, sigma: number, D: number, kind: Kind): number {
  return D * lognormalOption(F, K, sigma * Math.sqrt(T), kind);
}

/** Normal model: the forward moves by an absolute, not a percentage, amount. */
export function bachelier(F: number, K: number, T: number, normalVol: number, D: number, kind: Kind): number {
  const sign = kind === "call" ? 1 : -1;
  const s = normalVol * Math.sqrt(T);
  const d = (sign * (F - K)) / s;
  return D * (sign * (F - K) * normCdf(d) + s * normPdf(d));
}

/** Down-and-out call, continuously monitored, for a barrier H at or below the strike. */
export function downAndOutCall(c: Contract & { H: number }): number {
  const { S, K, r, sigma, q = 0, H } = c;
  if (H > K) throw new Error("This formula needs the barrier at or below the strike");
  if (S <= H) return 0;
  const power = 1 - (2 * (r - q)) / (sigma * sigma);
  return blackScholes({ ...c, kind: "call" }) - (S / H) ** power * blackScholes({ ...c, S: (H * H) / S, kind: "call" });
}

/** Call on the geometric average, averaged continuously over the option's life. */
export function geometricAsianCall({ S, K, T, r, sigma, q = 0 }: Contract): number {
  const mean = 0.5 * (r - q - (sigma * sigma) / 6);
  return Math.exp(-r * T) * lognormalOption(S * Math.exp(mean * T), K, sigma * Math.sqrt(T / 3), "call");
}

/** Margrabe: the right to swap asset 2 for asset 1. */
export function exchangeOption(S1: number, S2: number, T: number, sigma1: number, sigma2: number, rho: number): number {
  const vol = Math.sqrt(sigma1 ** 2 + sigma2 ** 2 - 2 * rho * sigma1 * sigma2);
  return lognormalOption(S1, S2, vol * Math.sqrt(T), "call");
}

/** Black-76 implied volatility by bisection on log-volatility. NaN outside the no-arbitrage bounds. */
export function impliedVol76(price: number, F: number, K: number, T: number, D: number, kind: Kind): number {
  const sign = kind === "call" ? 1 : -1;
  const low = D * Math.max(sign * (F - K), 0);
  const high = D * (kind === "call" ? F : K);
  if (!(price > low && price < high)) return NaN;
  let a = Math.log(1e-6);
  let b = Math.log(20);
  for (let i = 0; i < 80; i++) {
    const m = (a + b) / 2;
    if (black76(F, K, T, Math.exp(m), D, kind) < price) a = m;
    else b = m;
  }
  return Math.exp((a + b) / 2);
}
