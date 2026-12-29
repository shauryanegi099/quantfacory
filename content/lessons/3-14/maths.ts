import { createRng } from "@/lib/quant/rng";

export interface Step {
  /** belief before the reading: mean and variance */
  before: number;
  spread2: number;
  /** share of the surprise that goes into the belief, times h */
  weight: number;
  /** belief after the reading */
  after: number;
  left2: number;
}

/** Kalman filter for x_t = x_{t-1} + w_t, y_t = h_t x_t + v_t with variances q2 and r2.
 *  A fixed weight can be forced, to compare other rules (then left2 is that rule's true error). */
export function kalman(y: ArrayLike<number>, h: (t: number) => number, q2: number, r2: number, m: number, P: number, fixed?: number): Step[] {
  const steps: Step[] = [];
  for (let t = 0; t < y.length; t++) {
    const before = m;
    const spread2 = P + q2;
    const ht = h(t);
    const S = ht * ht * spread2 + r2;
    const K = fixed ?? (ht * spread2) / S;
    m = before + K * (y[t] - ht * before);
    P = (1 - K * ht) ** 2 * spread2 + K * K * r2;
    steps.push({ before, spread2, weight: K * ht, after: m, left2: P });
  }
  return steps;
}

/** The gain on which the filter settles, for a random level. */
export function steadyGain(q2: number, r2: number): number {
  const M = (q2 + Math.sqrt(q2 * q2 + 4 * q2 * r2)) / 2;
  return M / (M + r2);
}

/** Long-run error variance of the rule "always believe the share K". */
export const fixedGainError = (K: number, q2: number, r2: number) => (K * K * r2 + (1 - K) ** 2 * q2) / (K * (2 - K));

export const HAND = [40, 46, 41, 47];
/** The first reading is the first belief. */
export const byHand = () => kalman(HAND.slice(1), () => 1, 1, 12, HAND[0], 12);

/** A level that wanders, and readings with an error. */
export function hive(days: number, q: number, r: number, seed: number): { level: Float64Array; reading: Float64Array } {
  const rng = createRng(seed);
  const level = new Float64Array(days);
  const reading = new Float64Array(days);
  let x = 40;
  for (let t = 0; t < days; t++) {
    if (t) x += q * rng.normal();
    level[t] = x;
    reading[t] = x + r * rng.normal();
  }
  return { level, reading };
}

/** Daily returns in percent of a market and of a share with a changing ratio to it. */
export function pair(days: number, jump: boolean, seed: number): { beta: Float64Array; market: Float64Array; share: Float64Array } {
  const rng = createRng(seed);
  const beta = new Float64Array(days);
  const market = new Float64Array(days);
  const share = new Float64Array(days);
  let b = 1;
  for (let t = 0; t < days; t++) {
    const step = 0.03 * rng.normal();
    if (jump) b = t < days / 2 ? 0.8 : 1.6;
    else if (t) b += step;
    beta[t] = b;
    market[t] = 1.1 * rng.normal();
    share[t] = b * market[t] + 0.4 * rng.normal();
  }
  return { beta, market, share };
}

/** Regression without intercept over the last `window` days, using data before day t only. */
export function rolling(x: ArrayLike<number>, y: ArrayLike<number>, window: number): Float64Array {
  return Float64Array.from({ length: x.length }, (_, t) => {
    let xy = 0;
    let xx = 0;
    for (let i = Math.max(0, t - window); i < t; i++) {
      xy += x[i] * y[i];
      xx += x[i] * x[i];
    }
    return t < window ? NaN : xy / xx;
  });
}
