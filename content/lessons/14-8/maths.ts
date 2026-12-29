import { black76 } from "@/lib/quant/options";
import { createRng } from "@/lib/quant/rng";

export interface Sabr {
  alpha: number;
  beta: number;
  rho: number;
  nu: number;
}

/** z / x(z), with the limit 1 at z = 0. */
const bend = (z: number, rho: number) => (Math.abs(z) < 1e-6 ? 1 + (rho * z) / 2 : z / Math.log((Math.sqrt(1 + 2 * rho * z + z * z) + z + rho) / (1 + rho)));
/** The formula of Hagan and others, as quoted by Choi and Wu, equation (9). */
export function smile(K: number, F: number, T: number, { alpha, beta, rho, nu }: Sabr) {
  const b = 1 - beta;
  const k = Math.log(K / F);
  const m = (F * K) ** (b / 2);
  const slow = 1 + ((b * b) / 24) * k ** 2 + (b ** 4 / 1920) * k ** 4;
  const time = 1 + T * ((b * b * alpha ** 2) / (24 * m * m) + (rho * beta * nu * alpha) / (4 * m) + ((2 - 3 * rho * rho) / 24) * nu * nu);
  return (alpha / (m * slow)) * bend((nu / alpha) * m * k, rho) * time;
}
/** Prices at expiry, without interest. */
export const put = (K: number, F: number, T: number, s: Sabr) => black76(F, K, T, smile(K, F, T, s), 1, "put");
export const call = (K: number, F: number, T: number, s: Sabr) => black76(F, K, T, smile(K, F, T, s), 1, "call");
/** Chance of ending below K that the prices contain: the slope of the put price. */
export const below = (K: number, F: number, T: number, s: Sabr) => (put(K * 1.001, F, T, s) - put(K * 0.999, F, T, s)) / (0.002 * K);

/* ---- two sets with the same smile today ---- */
export const FLAT: Sabr = { alpha: 19.7, beta: 0, rho: 0, nu: 0.4 };
export const STEEP: Sabr = { alpha: 0.199, beta: 1, rho: -1 / Math.sqrt(6), nu: 0.2 * Math.sqrt(6) };
/** The volatility factor after the forward went from 100 to F, if it moves as it does on average. */
export const along = (s: Sabr, F: number): Sabr => ({ ...s, alpha: s.alpha + ((s.rho * s.nu) / 100 ** s.beta) * (F - 100) });

/** Change of the price of the call with strike 100 when the forward moves by 1. */
export function delta(s: Sabr, T: number, moves: boolean) {
  const h = 0.01;
  const at = (F: number) => call(100, F, T, moves ? along(s, F) : s);
  return (at(100 + h) - at(100 - h)) / (2 * h);
}

/* ---- the three numbers of a smile, and back ---- */
export const threeNumbers = ({ alpha, beta, rho, nu }: Sabr, F: number) => {
  const level = alpha * F ** (beta - 1);
  const lambda = nu / level;
  return { level, slope: (level * (rho * lambda - (1 - beta))) / 2, bend: (level * ((1 - beta) ** 2 + (2 - 3 * rho * rho) * lambda * lambda)) / 12 };
};
export function fromSmile(level: number, slope: number, bendOf: number, F: number, beta: number): Sabr {
  const lean = (2 * slope) / level + 1 - beta;
  const lambda = Math.sqrt((12 * (bendOf / level) - (1 - beta) ** 2 + 3 * lean * lean) / 2);
  return { alpha: level * F ** (1 - beta), beta, rho: lean / lambda, nu: lambda * level };
}

/* ---- an interest rate, ten years ahead, in percentage points ---- */
export const RATE = { F: 3, T: 10 };
export const RATES: Sabr = { alpha: 0.25 * Math.sqrt(3), beta: 0.5, rho: -0.3, nu: 0.35 };
/** End rates by small steps. A rate that reaches 0 stays there. Sorted. */
export function endRates(T: number, s: Sabr, seed: number, paths = 4000, perYear = 8) {
  const rng = createRng(seed);
  const steps = Math.max(Math.round(T * perYear), 16);
  const dt = Math.sqrt(T / steps);
  const other = Math.sqrt(1 - s.rho * s.rho);
  const out = new Float64Array(paths);
  for (let i = 0; i < paths; i++) {
    let [f, a] = [RATE.F, s.alpha];
    for (let j = 0; j < steps && f > 0; j++) {
      const z = rng.normal();
      f += a * f ** s.beta * dt * z;
      a *= Math.exp(s.nu * dt * (s.rho * z + other * rng.normal()) - (s.nu * s.nu * dt * dt) / 2);
    }
    out[i] = Math.max(f, 0);
  }
  return out.sort();
}
/** Price of 1 at K − h, minus 2 at K, 1 at K + h, times a million. */
export const butterfly = (K: number, h: number, T: number, s: Sabr) => 1e6 * (put(K - h, RATE.F, T, s) - 2 * put(K, RATE.F, T, s) + put(K + h, RATE.F, T, s));
