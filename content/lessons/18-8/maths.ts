import { createRng } from "@/lib/quant/rng";

/** Goods at sea double in a good season and lose a quarter in a bad one, each with a chance of one half. */
export const DOUBLE = 1;
export const LOST = 0.25;
export const VOYAGES = 10;

/** One coin after a season with the share x at sea is as good as this sure sum. */
export function season(x: number, gamma: number): number {
  const [good, bad] = [1 + DOUBLE * x, 1 - LOST * x];
  if (Math.abs(gamma - 1) < 1e-9) return Math.sqrt(good * bad);
  return (0.5 * good ** (1 - gamma) + 0.5 * bad ** (1 - gamma)) ** (1 / (1 - gamma));
}
export function bestAtSea(gamma: number): number {
  const k = (LOST / DOUBLE) ** (1 / gamma);
  return (1 - k) / (LOST + k * DOUBLE);
}

/** The fund of lesson 8.2: cash 3%, 5% above cash, volatility 20%. */
export const CASH = 0.03;
export const MU = 0.05;
export const VOL = 0.2;
export const GAMMA = 2.5;
export const best = (gamma: number, mu = MU, vol = VOL) => mu / (gamma * vol * vol);
/** What a constant share is worth: a sure rate a year above cash. */
export const above = (x: number, gamma = GAMMA) => x * MU - (gamma * x * x * VOL * VOL) / 2;
/** The same on average, if the best share is computed from T years of returns and multiplied by k. */
export const estimated = (years: number, k = 1, gamma = GAMMA) => {
  const s2 = (MU / VOL) ** 2;
  return (k * s2 - (k * k * (s2 + 1 / years)) / 2) / gamma;
};
export const keep = (years: number) => (MU / VOL) ** 2 / ((MU / VOL) ** 2 + 1 / years);

export const QUARTERS = 80;
export interface Life {
  /** price of the fund, and its return above cash in each quarter */
  price: Float64Array;
  move: Float64Array;
  /** wealth of someone who comes back to the share x every quarter */
  wealth: Float64Array;
  /** share in the fund of someone who started with x and never trades */
  drifted: Float64Array;
  /** bought in each quarter, as a part of wealth */
  trade: Float64Array;
}
export function life(x: number, seed: number): Life {
  const rng = createRng(seed);
  const h = 0.25;
  const cash = Math.exp(CASH * h);
  const [price, wealth, drifted] = [0, 1, 2].map(() => new Float64Array(QUARTERS + 1));
  const [move, trade] = [0, 1].map(() => new Float64Array(QUARTERS + 1));
  price[0] = wealth[0] = 100;
  drifted[0] = x;
  for (let i = 1; i <= QUARTERS; i++) {
    const f = Math.exp((CASH + MU - (VOL * VOL) / 2) * h + VOL * Math.sqrt(h) * rng.normal());
    price[i] = price[i - 1] * f;
    move[i] = f - cash;
    const growth = x * f + (1 - x) * cash;
    wealth[i] = wealth[i - 1] * growth;
    trade[i] = (-x * (1 - x) * (f - cash)) / growth;
    const [fund, money] = [(x * price[i]) / 100, (1 - x) * cash ** i];
    drifted[i] = fund / (fund + money);
  }
  return { price, move, wealth, drifted, trade };
}

/** Shares that many investors compute, each from other T years of the same fund. */
export function guesses(years: number, k: number, seed: number, n = 400): Float64Array {
  const rng = createRng(seed);
  return Float64Array.from({ length: n }, () => (k * (MU + (VOL / Math.sqrt(years)) * rng.normal())) / (GAMMA * VOL * VOL));
}
