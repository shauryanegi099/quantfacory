import { normCdf } from "@/lib/quant/normal";
import { createRng } from "@/lib/quant/rng";

/** 100,000 shares at 100. Time in days, money in units of the price. */
export const SHARES = 100000;
export const DEADLINE = 5;
export const SIGMA = 2;
export const ETA = 3e-6;
export const PUSH = 2e-6;
export const FIXED = 0.025;

/** Part of the position that is left at time t. kappa is the hurry, per day. */
export const left = (t: number, kappa: number, T = DEADLINE) =>
  t >= T ? 0 : kappa * T < 1e-4 ? 1 - t / T : Math.sinh(kappa * (T - t)) / Math.sinh(kappa * T);

/** Average bill and its standard deviation for the best plan with this hurry. */
export function bill(kappa: number, shares = SHARES, T = DEADLINE, sigma = SIGMA): { average: number; risk: number } {
  const fixed = FIXED * shares + (PUSH * shares ** 2) / 2;
  if (kappa * T < 1e-3) return { average: fixed + (ETA * shares ** 2) / T, risk: sigma * shares * Math.sqrt(T / 3) };
  const [s, c] = [Math.sinh(kappa * T) ** 2, Math.sinh(2 * kappa * T) / (4 * kappa)];
  return { average: fixed + (ETA * (kappa * shares) ** 2 * (c + T / 2)) / s, risk: (sigma * shares * Math.sqrt(c - T / 2)) / Math.sqrt(s) };
}
export const riskAversion = (kappa: number, sigma = SIGMA) => (ETA * kappa ** 2) / sigma ** 2;

/** Bills of many weeks for two plans on the same prices: evenly in one day, evenly in five days. */
export function weeks(sigma: number, count: number, seed: number): { fast: Float64Array; slow: Float64Array } {
  const rng = createRng(seed);
  const steps = 50;
  const dt = DEADLINE / steps;
  const fast = new Float64Array(count).fill(bill(0, SHARES, 1).average);
  const slow = new Float64Array(count).fill(bill(0).average);
  for (let w = 0; w < count; w++)
    for (let k = 0; k < steps; k++) {
      const t = (k + 0.5) * dt;
      const move = sigma * Math.sqrt(dt) * rng.normal() * SHARES;
      fast[w] -= left(t, 0, 1) * move;
      slow[w] -= left(t, 0) * move;
    }
  return { fast, slow };
}
/** Chance that the slow plan has the smaller bill. The two bills differ by a normal number. */
export function slowWins(sigma: number): number {
  const saved = (ETA * SHARES ** 2 * 4) / 5;
  return normCdf(saved / (sigma * SHARES * Math.sqrt(0.64 / 3 + (5 * 0.8 ** 3) / 3)));
}

/** Two rules for the cost per share, equal for an order of 1% of the day's volume. In parts of the price. */
export const VOLUME = 1e6;
export const rootCost = (part: number) => (2 / 3) * 0.02 * Math.sqrt(part);
export const lineCost = (part: number) => (rootCost(0.01) * part) / 0.01;
/** Best plans without a deadline, risk aversion one in a million: part left after t days. */
const LAMBDA = 1e-6;
const perShare = 100 * rootCost(0.01);
const lineSpeed = Math.sqrt((LAMBDA * SIGMA ** 2 * 0.01 * VOLUME) / perShare);
const rootSpeed = ((2 * LAMBDA * SIGMA ** 2 * Math.sqrt(0.01 * VOLUME)) / perShare) ** (2 / 3);
export const leftLine = (t: number) => Math.exp(-lineSpeed * t);
export const leftRoot = (t: number, part: number) => (1 + (rootSpeed * Math.cbrt(part * VOLUME) * t) / 3) ** -3;
export const halfLine = Math.LN2 / lineSpeed;
export const halfRoot = (part: number) => (3 * (Math.cbrt(2) - 1)) / (rootSpeed * Math.cbrt(part * VOLUME));
