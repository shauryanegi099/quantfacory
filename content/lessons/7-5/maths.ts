import { brownianPath } from "@/lib/engine/sims";
import { blackScholes, greeks } from "@/lib/quant/options";
import { mixSeed } from "@/lib/quant/rng";

/** Two Brownian paths over time 1 whose moves have correlation rho. */
export function pair(steps: number, rho: number, seed: number): [Float64Array, Float64Array] {
  const first = brownianPath(steps, 1, mixSeed(seed, 1));
  const other = brownianPath(steps, 1, mixSeed(seed, 2));
  const mix = Math.sqrt(1 - rho ** 2);
  return [first, first.map((b, i) => rho * b + mix * other[i])];
}

// ------------------------------------------------------------------ fisher

export const KILOS = 100;
export const PRICE = 10;
/** Spread of the catch and of the price at the end of the season */
export const KILOS_SPREAD = 20;
export const PRICE_SPREAD = 2;

export interface Season {
  kilos: Float64Array;
  price: Float64Array;
  /** corners added up so far, in money */
  corners: Float64Array;
}

export function season(steps: number, rho: number, seed: number): Season {
  const [a, b] = pair(steps, rho, seed);
  const kilos = a.map((v) => KILOS + KILOS_SPREAD * v);
  const price = b.map((v) => PRICE + PRICE_SPREAD * v);
  const corners = new Float64Array(steps + 1);
  for (let i = 1; i <= steps; i++) corners[i] = corners[i - 1] + (kilos[i] - kilos[i - 1]) * (price[i] - price[i - 1]);
  return { kilos, price, corners };
}

// --------------------------------------------------------------- nine boxes

export const LEVELS = 12;
/** What the three small steps are called: time, first path, second path */
export type Total = "tt" | "t1" | "t2" | "11" | "12" | "22";

/** Totals of the products of small steps over time 1, cut into 2, 4, 8, … 4,096 pieces. */
export function totals(rho: number, seed: number): Record<Total, Float64Array> {
  const n = 2 ** LEVELS;
  const [a, b] = pair(n, rho, seed);
  const out = Object.fromEntries(["tt", "t1", "t2", "11", "12", "22"].map((k) => [k, new Float64Array(LEVELS)])) as Record<Total, Float64Array>;
  for (let level = 1; level <= LEVELS; level++) {
    const jump = n / 2 ** level;
    const h = jump / n;
    for (let i = 0; i < n; i += jump) {
      const x = a[i + jump] - a[i];
      const y = b[i + jump] - b[i];
      out.tt[level - 1] += h * h;
      out.t1[level - 1] += h * x;
      out.t2[level - 1] += h * y;
      out["11"][level - 1] += x * x;
      out["12"][level - 1] += x * y;
      out["22"][level - 1] += y * y;
    }
  }
  return out;
}

// ------------------------------------------------------------------ option

export const STRIKE = 100;
/** The volatility inside the option's value, and the life of the option in years */
export const PRICED = 0.2;
export const LIFE = 1;
/** We watch the option for nine months */
export const WATCH = 0.75;
export const OPTION_STEPS = 1500;

const contract = (t: number, S: number) => ({ S, K: STRIKE, T: LIFE - t, r: 0, sigma: PRICED });
export const optionValue = (t: number, S: number) => blackScholes(contract(t, S));

export interface Pieces {
  S: Float64Array;
  /** change of the value so far, and its three pieces */
  change: Float64Array;
  time: Float64Array;
  slope: Float64Array;
  bend: Float64Array;
}

/** A stock from 100 back to `end`, with the volatility `real`, and the option value split along the way. */
export function pieces(real: number, end: number, seed: number, steps = OPTION_STEPS): Pieces {
  const B = brownianPath(steps, WATCH, seed);
  const L = Math.log(end / STRIKE);
  const S = B.map((b, i) => STRIKE * Math.exp((L * i) / steps + real * (b - (B[steps] * i) / steps)));
  const h = WATCH / steps;
  const [change, time, slope, bend] = [0, 1, 2, 3].map(() => new Float64Array(steps + 1));
  const start = optionValue(0, S[0]);
  for (let i = 0; i < steps; i++) {
    const g = greeks(contract(i * h, S[i]));
    const d = S[i + 1] - S[i];
    time[i + 1] = time[i] + g.theta * h;
    slope[i + 1] = slope[i] + g.delta * d;
    bend[i + 1] = bend[i] + 0.5 * g.gamma * d * d;
    change[i + 1] = optionValue((i + 1) * h, S[i + 1]) - start;
  }
  return { S, change, time, slope, bend };
}
