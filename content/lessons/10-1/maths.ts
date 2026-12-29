/** The market of this lesson: a share at 100 that ends at 120 or at 90 after one year, and savings at 5%. */
export const MARKET = { S0: 100, up: 120, down: 90, r: 0.05, T: 1 };
export type Market = typeof MARKET;
export const discount = (m: Market = MARKET) => Math.exp(-m.r * m.T);

export type Claim = (S: number) => number;
export const call: Claim = (S) => Math.max(S - 100, 0);
export const put: Claim = (S) => Math.max(100 - S, 0);
/** An agreement to buy the share for 100: a payoff without a corner. */
export const agreement: Claim = (S) => S - 100;

/** Shares and money in the bank that end exactly like the claim in both outcomes, and what they cost today. */
export function copy(vUp: number, vDown: number, m: Market = MARKET) {
  const shares = (vUp - vDown) / (m.up - m.down);
  const cash = discount(m) * (vUp - shares * m.up);
  return { shares, cash, price: shares * m.S0 + cash };
}
export const copyOf = (claim: Claim, m: Market = MARKET) => copy(claim(m.up), claim(m.down), m);

/**
 * With a third outcome in the middle: the lowest and highest price without arbitrage for a claim that bends upwards.
 * Highest: the line through the two outer points. Lowest: the line through the two points around the forward price.
 */
export function priceRange(middle: number, claim: Claim, m: Market = MARKET) {
  const at = m.S0 / discount(m);
  const line = (a: number, b: number) => ({ a, b, slope: b > a ? (claim(b) - claim(a)) / (b - a) : 0 });
  const value = (l: { a: number; slope: number }) => discount(m) * (claim(l.a) + l.slope * (at - l.a));
  const upper = line(m.down, m.up);
  const lower = middle <= m.down || middle >= m.up ? upper : middle < at ? line(middle, m.up) : line(m.down, middle);
  return { low: value(lower), high: value(upper), lower, upper };
}
