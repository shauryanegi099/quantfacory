/** The hedging game: one sold call, one decision a day. The rate is zero, so money today and at expiry count the same. */
import { blackScholes, greeks } from "./options";
import { createRng } from "./rng";

export const GAME = { start: 100, strike: 100, days: 20, year: 252, implied: 0.2, shares: 100, cost: 0.0005 };
/** What the share's real volatility can turn out to be. The player learns it at the end. */
export const REAL = [0.1, 0.15, 0.2, 0.27, 0.36];

export interface Game {
  prices: number[];
  sigma: number;
}

const contract = (S: number, day: number) => ({ S, K: GAME.strike, T: (GAME.days - day) / GAME.year, r: 0, sigma: GAME.implied });
export const premium = GAME.shares * blackScholes(contract(GAME.start, 0));

/** A new month. The share has no drift, so nobody can win by guessing the direction. */
export function deal(seed: number): Game {
  const rng = createRng(seed);
  const sigma = REAL[Math.floor(rng.uniform() * REAL.length)];
  const step = sigma / Math.sqrt(GAME.year);
  const prices = [GAME.start];
  for (let i = 0; i < GAME.days; i++) prices.push(prices[i] * Math.exp(-step * step / 2 + step * rng.normal()));
  return { prices, sigma };
}

/** Shares the model would hold against the call at the volatility it was sold for. */
export const modelShares = (S: number, day: number) => Math.round(GAME.shares * greeks(contract(S, day)).delta);
/** Value of the call that was sold: by the model before expiry, by its payoff at expiry. */
export const owed = (S: number, day: number) => GAME.shares * (day < GAME.days ? blackScholes(contract(S, day)) : Math.max(S - GAME.strike, 0));

/** Profit up to a day. held[i] is the number of shares held from day i to day i + 1. At expiry the shares are sold, or handed over, at the last price. */
export function profit(prices: number[], held: number[], day: number, cost = GAME.cost): { total: number; costs: number } {
  let [shares, gain, costs] = [0, 0, 0];
  for (let i = 0; i < day; i++) {
    costs += cost * Math.abs(held[i] - shares) * prices[i];
    shares = held[i];
    gain += shares * (prices[i + 1] - prices[i]);
  }
  if (day === GAME.days) costs += cost * shares * prices[day];
  return { total: premium + gain - costs - owed(prices[day], day), costs };
}
