/**
 * Maths behind the research labs. TypeScript only, and only for made-up markets.
 * The author writes the Python versions; see CLAUDE.md before adding any.
 */
import { heston76, type HestonParams } from "./heston";
import { merton76, type MertonParams } from "./jumps";
import { black76, impliedVol76, type Kind } from "./options";
import { createRng, mixSeed } from "./rng";
import { fitQuadratic, shiftTest } from "./stats";

export type Market = { model: "black"; sigma: number } | ({ model: "heston" } & HestonParams) | ({ model: "merton" } & MertonParams);

/** The project's example markets (RESEARCH_PROMPT.md, Sections 5 and 6, and scripts/decay_simulation.py). */
export const CALM: Market = { model: "black", sigma: 0.13 };
export const HESTON: Market = { model: "heston", v0: 0.0196, kappa: 3, theta: 0.0225, volOfVol: 0.5, rho: -0.65 };
export const JUMPS: Market = { model: "merton", sigma: 0.12, jumpRate: 1, jumpMean: -0.05, jumpStd: 0.04 };

export const FORWARD = 25_000;
export const EXPIRIES = [7, 14, 21, 28, 35, 63, 91];

/** Undiscounted option price. */
export function price(m: Market, K: number, T: number, kind: Kind, F = FORWARD): number {
  if (m.model === "black") return black76(F, K, T, m.sigma, 1, kind);
  return m.model === "heston" ? heston76(F, K, T, 1, kind, m) : merton76(F, K, T, 1, kind, m);
}

export function impliedVol(m: Market, K: number, T: number, F = FORWARD): number {
  const kind = K < F ? "put" : "call";
  return impliedVol76(price(m, K, T, kind, F), F, K, T, 1, kind);
}

/** Level, skew and curvature at standardised moneyness −1, 0 and +1, in volatility points. */
export function smile(m: Market, days: number) {
  const T = days / 365;
  const level = impliedVol(m, FORWARD, T);
  const at = (k: number) => impliedVol(m, FORWARD * Math.exp(k * level * Math.sqrt(T)), T);
  const [low, high] = [at(-1), at(1)];
  return { level: 100 * level, skew: 100 * (low - high), curvature: 100 * ((low + high) / 2 - level), low: 100 * low, high: 100 * high };
}

/** Volatility at a strike a fixed share below the forward, minus the at-the-money level, in points. */
export function wing(m: Market, days: number, below = 0.06): number {
  const T = days / 365;
  return 100 * (impliedVol(m, FORWARD * (1 - below), T) - impliedVol(m, FORWARD, T));
}

export interface Decay {
  /** one entry per expiry: price of the put, and ln(price / T) */
  points: { days: number; price: number; y: number; kept: boolean }[];
  /** slope of the fitted curve one week from expiry; undefined with fewer than five expiries left */
  slope?: number;
  fit?: { a: number; b: number; c: number };
}

/** The Carr and Wu picture for a put `below` (0.06 is 6%) under the forward. */
export function decay(m: Market, below: number, lowestPrice = 0): Decay {
  const K = FORWARD * Math.exp(-below);
  const points = EXPIRIES.map((days) => {
    const T = days / 365;
    const p = price(m, K, T, "put");
    return { days, price: p, y: Math.log(p / T), kept: p >= lowestPrice };
  });
  const kept = points.filter((p) => p.kept);
  if (kept.length < 5) return { points };
  const fit = fitQuadratic(kept.map((p) => Math.log(p.days / 365)), kept.map((p) => p.y));
  return { points, fit, slope: 2 * fit.a * Math.log(7 / 365) + fit.b };
}

export interface GapDesign {
  /** days on each side of the date */
  days: number;
  /** true change, in volatility points */
  effect: number;
  /** how strongly each day repeats the one before, 0 to 0.95 */
  persistence: number;
  /** long-run day-to-day spread of the gap, in volatility points */
  spread: number;
}

/** A made-up daily gap: it leans on yesterday's value, and shifts by `effect` halfway through. */
export function gapSeries({ days, effect, persistence, spread }: GapDesign, seed: number): Float64Array {
  const rng = createRng(seed);
  const kick = spread * Math.sqrt(1 - persistence ** 2);
  const out = new Float64Array(2 * days);
  let x = spread * rng.normal();
  for (let i = 0; i < out.length; i++) {
    if (i) x = persistence * x + kick * rng.normal();
    out[i] = x + (i >= days ? effect : 0);
  }
  return out;
}

/** Share of made-up histories in which a 5% test sees a change, with and without the correction. */
export function detectionRate(design: GapDesign, lags: number, runs: number, seed: number) {
  let plain = 0;
  let corrected = 0;
  for (let i = 0; i < runs; i++) {
    const gap = gapSeries(design, mixSeed(seed, i));
    const a = shiftTest(gap, design.days, 0);
    const b = shiftTest(gap, design.days, lags);
    if (Math.abs(a.estimate / a.se) > 1.96) plain++;
    if (Math.abs(b.estimate / b.se) > 1.96) corrected++;
  }
  return { plain: plain / runs, corrected: corrected / runs };
}
