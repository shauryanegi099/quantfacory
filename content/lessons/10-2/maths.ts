import { call, copyOf, discount, MARKET, put, type Claim, type Market } from "../10-1/maths";

export { call, copyOf, discount, MARKET, put };
export type { Claim, Market };

/** The chance of a rise in the real world of this lesson, under P. */
export const REAL = 0.65;

/** The weight on a rise, under Q, that makes the share grow like the bank on average. */
export const riskNeutral = (m: Market = MARKET) => (m.S0 / discount(m) - m.down) / (m.up - m.down);

/** Average of a claim at the end, if a rise has the weight w. */
export const average = (claim: Claim, w: number, m: Market = MARKET) => w * claim(m.up) + (1 - w) * claim(m.down);

/** What 100 invested in the claim become on average, if a rise has the weight w. */
export const grows = (claim: Claim, w: number, m: Market = MARKET) => (100 * average(claim, w, m)) / copyOf(claim, m).price;

/** Weights that turn averages under P into averages under Q. */
export const weights = (p: number, q: number) => ({ rise: q / p, fall: (1 - q) / (1 - p) });
