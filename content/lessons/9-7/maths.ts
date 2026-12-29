import { blackScholes, impliedVol76, type Kind } from "@/lib/quant/options";

/** The share and the options of this lesson: 100, one year, 5% interest, 20% volatility, no dividend. */
export const BASE = { S: 100, T: 1, r: 0.05, sigma: 0.2 };
export const discount = (T = BASE.T, r = BASE.r) => Math.exp(-r * T);
export const fair = (kind: Kind, K: number, change: Partial<typeof BASE> = {}) => blackScholes({ ...BASE, ...change, K, kind });

/** The coin shop: a coin for 500, a return certificate for 20, savings at 5%. */
export const COIN = { S: 500, K: 500, T: 1, r: 0.05, back: 20 };
/** The volatility at which 20 is a fair price for the return certificate. It drives the animation. */
export const coinVol = impliedVol76(COIN.back, COIN.S / discount(), COIN.K, COIN.T, discount(), "put");
export const lockPrice = COIN.S + COIN.back - COIN.K * discount();

/** Sell the call for `quote`, buy the put and the share, borrow the strike. What is left today. */
export const lockedIn = (quote: number, half = 0) => quote - half - (fair("put", 100) + half) - (100 + half) + 100 * discount();

export const DIVIDEND = 3;
/** Fair prices when the share pays 3 just before expiry: the options see the share without that payment. */
export const withDividend = (kind: Kind, K = 100) => fair(kind, K, { S: 100 - DIVIDEND * discount() });
/** What the trader who forgot the dividend believes to have found today. */
export const believed = 100 - 100 * discount() - (withDividend("call") - withDividend("put"));
