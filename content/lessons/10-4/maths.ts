import { copyOf, discount, MARKET, priceRange } from "../10-1/maths";
import { blackScholes } from "@/lib/quant/options";

/** The market of lesson 10.1 with a third outcome: a share at 100 that ends at 90, 105 or 120, and a bank at 5%. */
export const OUTCOMES = [90, 105, 120] as const;
export const D = discount();
/** What 100 grow to in the bank: the average of the share under every Q. */
export const FORWARD = MARKET.S0 / D;
export const call = (S: number, K = 100) => Math.max(S - K, 0);

export type Weights = [number, number, number];
/** The weights that price share and bank, one set for each weight of the middle outcome. */
export function weights(middle: number): Weights {
  const up = (FORWARD - OUTCOMES[0] - middle * (OUTCOMES[1] - OUTCOMES[0])) / (OUTCOMES[2] - OUTCOMES[0]);
  return [1 - middle - up, middle, up];
}
/** The largest weight of the middle outcome that leaves the other two above zero. */
export const LARGEST = Math.min((FORWARD - 90) / 15, (120 - FORWARD) / 15);
export const price = (w: readonly number[], K = 100) => D * OUTCOMES.reduce((sum, S, i) => sum + w[i] * call(S, K), 0);
/** The weight of the middle outcome if the call with strike 110 trades at this price. It may be negative or too large. */
export function middleFrom(quote: number) {
  const up = quote / (10 * D);
  return (FORWARD - 90 - 30 * up) / 15;
}
export const threeRange = (claim = (S: number) => call(S)) => priceRange(OUTCOMES[1], claim);
export { copyOf, MARKET };

/** A wider market: the share ends at 50, 60, ..., 200. Calls get a price one after the other. */
export const LOW = 50;
export const HIGH = 200;
export const ORDER = [150, 70, 120, 80, 110, 90];
const quoteOf = (K: number) => Math.round(100 * blackScholes({ S: 100, K, r: 0.05, sigma: 0.2, T: 1, kind: "call" })) / 100;
export const QUOTES: Record<number, number> = Object.fromEntries([60, 70, 80, 90, 100, 110, 120, 130, 140, 150, 160].map((K) => [K, quoteOf(K)]));

/**
 * Lowest and highest price of the call with strike K, if the first `known` calls of the list are traded.
 * Call prices are convex in the strike. So the highest price is on the line between the two nearest known strikes,
 * and the lowest on the higher of the two lines that go on from the pairs to the left and to the right.
 * Below the lowest outcome a call is a share and a loan, and above the highest it is worth nothing.
 */
export function callRange(K: number, known: number): { low: number; high: number } {
  const points: [number, number][] = [
    [LOW - 10, 100 - (LOW - 10) * D],
    [LOW, 100 - LOW * D],
    ...ORDER.slice(0, known).map((k): [number, number] => [k, QUOTES[k]]),
    [HIGH, 0],
    [HIGH + 10, 0],
  ];
  points.sort((a, b) => a[0] - b[0]);
  const at = points.find(([k]) => k === K);
  if (at) return { low: at[1], high: at[1] };
  const right = points.findIndex(([k]) => k > K);
  const line = (a: [number, number], b: [number, number]) => a[1] + ((b[1] - a[1]) / (b[0] - a[0])) * (K - a[0]);
  return {
    low: Math.max(line(points[right - 2], points[right - 1]), line(points[right], points[right + 1])),
    high: line(points[right - 1], points[right]),
  };
}
