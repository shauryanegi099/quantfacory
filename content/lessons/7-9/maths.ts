import { normCdf, normPdf } from "@/lib/quant/normal";

/** Chance of winning a race with `a` wins still needed against `b`, every game even. */
export function chance(a: number, b: number): number {
  if (a <= 0) return 1;
  if (b <= 0) return 0;
  return (chance(a - 1, b) + chance(a, b - 1)) / 2;
}
/** What the promise (+100 for a won series, -100 for a lost one) is worth at a score. */
export const worth = (need: number, won: number, lost: number) => 200 * chance(need - won, need - lost) - 100;
/** The bet on the next game that copies the promise. */
export const bet = (need: number, won: number, lost: number) => (worth(need, won + 1, lost) - worth(need, won, lost + 1)) / 2;

export type Payoff = "highest" | "square" | "above" | "cube";
/** Average and standard deviation of the payoffs at time 1. */
export const AVERAGE: Record<Payoff, number> = { highest: Math.sqrt(2 / Math.PI), square: 1, above: 0.5, cube: 0 };
export const SPREAD: Record<Payoff, number> = { highest: Math.sqrt(1 - 2 / Math.PI), square: Math.SQRT2, above: 0.5, cube: Math.sqrt(15) };

/** The holding that copies a payoff: b is the path now, m its highest point so far, tau the time left. */
export function holding(payoff: Payoff, b: number, m: number, tau: number): number {
  if (payoff === "highest") return 2 * normCdf(-(m - b) / Math.sqrt(tau));
  if (payoff === "square") return 2 * b;
  if (payoff === "above") return normPdf(b / Math.sqrt(tau)) / Math.sqrt(tau);
  return 3 * b * b + 3 * tau;
}

/** Average squared holding at time t. The holdings of these three payoffs are martingales. */
const squared: Record<Exclude<Payoff, "highest">, (t: number) => number> = {
  square: (t) => 4 * t,
  above: (t) => 1 / (2 * Math.PI * Math.sqrt(1 - t * t)),
  cube: (t) => 9 * (2 * t * t + 1),
};
/** Share of the spread that n evenly spaced trades leave, for the three payoffs with a formula. */
export function left(payoff: Exclude<Payoff, "highest">, n: number): number {
  let copied = 0;
  for (let i = 0; i < n; i++) copied += squared[payoff](i / n) / n;
  return Math.sqrt(1 - copied / SPREAD[payoff] ** 2);
}
/** The same for the highest point and 250 trades, integrated numerically over the distance below the highest point. facts.ts simulates it again. */
export const LEFT_HIGHEST = 0.06928;

/** What one asset leaves of a payoff made from another path, with n trades: share of the spread. */
export const leftByNoise = (rho: number, n = Infinity) => Math.sqrt(1 - rho * rho + (rho * rho) / n);
/** Squared end of a path with `rate` jumps of +-size per unit of time (total variance 1), n trades. */
export const leftByJumps = (rate: number, size: number, n = Infinity) => Math.sqrt((rate * size ** 4 + 2 / n) / (2 + rate * size ** 4));
