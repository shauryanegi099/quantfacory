import { createRng } from "@/lib/quant/rng";
import { dot, MEAN, solve, TABLE, times, total, volatility } from "../18-2/maths";

/** Excess averages of the four funds of 18.2, in % a year. Their best ratio is 0.403. */
export const TRUE_EXCESS = MEAN.map((m) => m - 2);
export const RATIO2 = dot(TRUE_EXCESS, solve(TABLE, TRUE_EXCESS));
/** The market of 18.3: weights, aversion, and the averages above cash that fit them. */
export const MARKET = [0.45, 0.35, 0.15, 0.05];
export const GAMMA = 4;
export const FAIR = times(TABLE, MARKET).map((v) => (GAMMA * v) / 100);
export const holdings = (excess: number[], gamma = GAMMA) => solve(TABLE, excess).map((x) => (100 * x) / gamma);

/** River: forecast error variances upstream and downstream, their covariance, and the report. */
export const RIVER = { forecast: [200, 150], error: [[100, 60], [60, 64]], report: 225, doubt: 25 };
export function river(doubt = RIVER.doubt) {
  const w = RIVER.error[0][0] / (RIVER.error[0][0] + doubt);
  const gap = RIVER.report - RIVER.forecast[0];
  return { weight: w, up: RIVER.forecast[0] + w * gap, down: RIVER.forecast[1] + (RIVER.error[1][0] / RIVER.error[0][0]) * w * gap };
}

/** One opinion q about the portfolio p, believed with a weight between 0 and 1. */
export function oneView(p: number[], q: number, trust: number) {
  const s = times(TABLE, p);
  const gap = q - dot(p, FAIR);
  const excess = FAIR.map((v, i) => v + (trust * s[i] * gap) / dot(p, s));
  return { excess, w: holdings(excess), gap };
}

export interface Draw {
  /** best ratio that the measured averages promise */
  promised: number;
  /** ratio that the same mix really has */
  real: number;
  /** worth above cash in % a year, for a scale of 1: linear and quadratic part */
  gain: number;
  cost: number;
}
/** Histories of n assets with a best ratio S: the averages have an error with variance Σ/years.
 *  Turned to uncorrelated assets with volatility 1, which changes neither ratio. */
export function histories(count: number, n: number, years: number, S: number, seed: number): Draw[] {
  const rng = createRng(seed);
  const mu = Array.from({ length: n }, () => S / Math.sqrt(n));
  return Array.from({ length: count }, () => {
    const seen = mu.map((m) => m + rng.normal() / Math.sqrt(years));
    const size = dot(seen, seen);
    const hit = dot(seen, mu);
    return { promised: Math.sqrt(size), real: hit / Math.sqrt(size), gain: hit, cost: size };
  });
}
/** Average worth in % a year, for holdings c times those of the formula. */
export const averageWorth = (c: number, S2: number, n: number, years: number, gamma = GAMMA) => (100 * (c * S2 - (c * c * (S2 + n / years)) / 2)) / gamma;
export const bestScale = (S2: number, n: number, years: number) => S2 / (S2 + n / years);

export { dot, solve, TABLE, times, total, volatility };
