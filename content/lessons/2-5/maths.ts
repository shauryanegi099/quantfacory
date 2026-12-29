/** Exact numbers for lesson 2.5, used by the animations and by facts.ts. */

/** Probabilities of 0, 1, ..., top arrivals when `mean` are expected. */
export function poisson(mean: number, top: number): Float64Array {
  const out = new Float64Array(top + 1);
  out[0] = Math.exp(-mean);
  for (let k = 1; k <= top; k++) out[k] = (out[k - 1] * mean) / k;
  return out;
}
/** Chance of more than k arrivals. */
export const moreThan = (mean: number, k: number) => 1 - poisson(mean, k).reduce((s, v) => s + v, 0);

/** Chance that the first success comes on try k, when each try works with chance p. */
export const geometric = (p: number, k: number) => p * (1 - p) ** (k - 1);

export const MINUTES = 390;
/** Orders a minute on average in minute m. In a busy day the first and last half hour run at three times the average. */
export function rateAt(m: number, mean: number, busy: boolean): number {
  if (!busy) return mean;
  const peak = 60;
  return m < peak / 2 || m >= MINUTES - peak / 2 ? 3 * mean : (mean * (MINUTES - 3 * peak)) / (MINUTES - peak);
}
/** Expected number of minutes in a day with more orders than the system can take. */
export function overloaded(mean: number, capacity: number, busy: boolean): number {
  let sum = 0;
  for (let m = 0; m < MINUTES; m++) sum += moreThan(rateAt(m, mean, busy), capacity);
  return sum;
}
