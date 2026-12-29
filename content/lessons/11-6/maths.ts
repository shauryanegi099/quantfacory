import { normCdf, normInv } from "@/lib/quant/normal";
import { bachelier, black76, type Kind } from "@/lib/quant/options";
import { createRng } from "@/lib/quant/rng";

/** Price for delivery at T of something that costs S today, earns its holder q a year, and is financed at r. */
export const forward = (S: number, r: number, q: number, T: number) => S * Math.exp((r - q) * T);
/** The same for a share that pays known amounts of cash on known days. */
export const forwardCash = (S: number, r: number, T: number, paid: { amount: number; at: number }[]) => (S - paid.reduce((a, { amount, at }) => a + amount * Math.exp(-r * at), 0)) * Math.exp(r * T);

/** An option on anything whose forward price is F. */
export const option = (F: number, K: number, T: number, sigma: number, r: number, kind: Kind = "call") => black76(F, K, T, sigma, Math.exp(-r * T), kind);

/** Half a year, strike 105, dividend yield 3%, volatility 25%: the hedges of one call sold. */
export function threeHedges() {
  const { S, K, T, r, q, sigma } = { S: 100, K: 105, T: 0.5, r: 0.05, q: 0.03, sigma: 0.25 };
  const F = forward(S, r, q, T);
  const chance = normCdf(Math.log(F / K) / (sigma * Math.sqrt(T)) + (sigma * Math.sqrt(T)) / 2);
  return { F, shares: Math.exp(-q * T) * chance, futures: Math.exp(-r * T) * chance, forwards: chance, price: option(F, K, T, sigma, r), put: option(F, K, T, sigma, r, "put") };
}

/** The index of lesson 9.4: 2,000 points, 6.5% interest, 1.3% dividends, a quarter to go. The volatility is 15%. */
export const INDEX = { S: 2000, r: 0.065, q: 0.013, T: 0.25, sigma: 0.15, K: 2050 };
export const indexOption = (F: number, kind: Kind = "call", over: Partial<typeof INDEX> = {}) => {
  const { K, T, sigma, r } = { ...INDEX, ...over };
  return option(F, K, T, sigma, r, kind);
};

export const TWO_DAYS = [0.25, 0.75];
export const PATH_STEPS = 252;
/**
 * A share that pays `paid` in cash after three and after nine months. Its forward price for the end of the year
 * moves in percent and has no drift. Gives one path of both, and the share price at the end of 4,000 paths.
 */
export function payingShare(paid: number, r: number, sigma: number, seed: number) {
  const rng = createRng(seed);
  const F0 = forwardCash(100, r, 1, TWO_DAYS.map((at) => ({ amount: paid, at })));
  const dt = 1 / PATH_STEPS;
  const time = Float64Array.from({ length: PATH_STEPS + 1 }, (_, i) => i * dt);
  const fwd = new Float64Array(PATH_STEPS + 1).fill(F0);
  for (let i = 1; i <= PATH_STEPS; i++) fwd[i] = fwd[i - 1] * Math.exp((-(sigma ** 2) / 2) * dt + sigma * Math.sqrt(dt) * rng.normal());
  const share = fwd.map((F, i) => F * Math.exp(-r * (1 - time[i])) + TWO_DAYS.reduce((a, at) => a + (at > time[i] + 1e-9 ? paid * Math.exp(-r * (at - time[i])) : 0), 0));
  // Each surprise is used with both signs, for a calmer average.
  const half = Float64Array.from({ length: 2000 }, () => rng.normal());
  const ends = Float64Array.from({ length: 4000 }, (_, i) => F0 * Math.exp(-(sigma ** 2) / 2 + sigma * (i < 2000 ? half[i] : -half[i - 2000])));
  return { F0, time, fwd, share, ends, average: ends.reduce((a, b) => a + b, 0) / ends.length };
}

/** The percentage volatility that gives a call at the forward the same price as `move` points a year. */
export const sameAtForward = (F: number, move: number, T = 1) => (2 / Math.sqrt(T)) * normInv((1 + (move * Math.sqrt(T)) / (F * Math.sqrt(2 * Math.PI))) / 2);

export const DIFF_STEPS = 60;
export const DIFF_PATHS = 2000;
/** Two thousand paths over a year, moving in points or in percent. Rows are times, so that a histogram at one time is one row. */
export function differences(F: number, move: number, model: string, seed: number) {
  const rng = createRng(seed);
  const dt = 1 / DIFF_STEPS;
  const sigma = sameAtForward(F, move);
  const rows = Array.from({ length: DIFF_STEPS + 1 }, () => new Float64Array(DIFF_PATHS));
  rows[0].fill(F);
  for (let k = 0; k < DIFF_PATHS; k++)
    for (let i = 1; i <= DIFF_STEPS; i++) {
      const z = rng.normal() * Math.sqrt(dt);
      rows[i][k] = model === "points" ? rows[i - 1][k] + move * z : rows[i - 1][k] * Math.exp((-(sigma ** 2) / 2) * dt + sigma * z);
    }
  return { rows, sigma };
}
export const belowZero = (F: number, move: number, T = 1) => normCdf(-F / (move * Math.sqrt(T)));
export const inPoints = (F: number, K: number, move: number, r = 0.05, kind: Kind = "call", T = 1) => bachelier(F, K, T, move, Math.exp(-r * T), kind);

/** Three markets with the same price today, 100. A call with strike 100 runs for a year. */
export const MARKETS = { r: 0.05, sigma: 0.2, K: 100 };
