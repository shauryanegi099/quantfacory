import { blackScholes, downAndOutCall } from "@/lib/quant/options";
import { createRng } from "@/lib/quant/rng";

/** The share of module 11: price 100, strike 100, 5%, volatility 20%, one year. */
export const BASE = { S: 100, K: 100, r: 0.05, sigma: 0.2, T: 1 };
const { S, K, r, sigma, T } = BASE;
export const CALL = blackScholes(BASE);
/** Call on the average of twelve month ends: a long simulation with the method of lesson 15.2, error below 0.0002. */
export const AVERAGE_CALL = 6.1561;
export const SPREAD = { average: 8.52, final: 14.72 };

export const H = 90;
export const WATCHED = downAndOutCall({ ...BASE, H });
/** Price of the barrier call if the path is seen only 1, 2, 4, … 1,024 times. The numbers are computed again in facts.ts. */
const SEEN = [10.4506, 10.24, 9.9648, 9.7079, 9.4838, 9.2887, 9.1292, 9.0053, 8.9119, 8.8428, 8.7923];
export const PAY_SPREAD = 14.7;
export const MOST = 10;
/** How much too high the price is with 2^x looks: a smooth curve through the computed points on log axes. */
export function tooHigh(x: number) {
  const i = Math.max(0, Math.min(Math.floor(x), MOST - 1));
  const at = (k: number): number => (k < 0 ? 2 * at(0) - at(1) : k > MOST ? 2 * at(MOST) - at(MOST - 1) : Math.log(SEEN[k] - WATCHED));
  const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
  const u = x - i;
  return Math.exp(b + (u / 2) * (c - a + u * (2 * a - 5 * b + 4 * c - d + u * (3 * (b - c) + d - a))));
}
/** One standard error, if `work` random numbers are cut into paths of 2^x steps. */
export const noise = (x: number, work: number) => PAY_SPREAD * Math.sqrt(2 ** x / work);
/** The same with one step per path and the formula for the gap. A path then counts with its chance to be alive, and spreads a little less. */
export const FILLED_SPREAD = 13.5;
export const oneStep = (work: number) => FILLED_SPREAD / Math.sqrt(work);
export const total = (x: number, work: number) => Math.hypot(tooHigh(x), noise(x, work));
/** The best number of looks for a given amount of work. */
export function best(work: number) {
  let [at, low] = [0, Infinity];
  for (let x = 0; x <= MOST; x += 0.01) {
    const e = total(x, work);
    if (e < low) [at, low] = [x, e];
  }
  return { x: at, looks: 2 ** at, error: low };
}

/** Price of the call that is checked for the barrier on m dates, by stepping back on a grid of log prices. */
export function seenAt(m: number) {
  const dt = T / m;
  const sd = sigma * Math.sqrt(dt);
  const low = Math.log(H);
  const h = Math.min(0.001, sd / 8);
  const N = Math.ceil((Math.log(S) + 1.5 - low) / h);
  const half = Math.ceil((7 * sd) / h);
  const shift = (r - (sigma * sigma) / 2) * dt;
  const weight = Float64Array.from({ length: 2 * half + 1 }, (_, i) => (h * Math.exp(-(((i - half) * h - shift) ** 2) / (2 * sd * sd))) / (sd * Math.sqrt(2 * Math.PI)));
  let v = Float64Array.from({ length: N + 1 }, (_, i) => Math.max(Math.exp(low + i * h) - K, 0));
  for (let k = 0; k < m; k++) {
    const old = v;
    v = new Float64Array(N + 1);
    for (let i = 0; i <= N; i++) {
      let sum = 0;
      for (let j = Math.max(0, i - half); j <= Math.min(N, i + half); j++) sum += (j ? 1 : 0.5) * old[j] * weight[j - i + half];
      v[i] = sum;
    }
  }
  const at = (Math.log(S) - low) / h;
  const i = Math.floor(at);
  return Math.exp(-r * T) * (v[i] + (at - i) * (v[i + 1] - v[i]));
}

/** Month ends of one path, and what the two calls pay on it, in today's money. */
export function twelve(rng: ReturnType<typeof createRng>) {
  const price = new Float64Array(13);
  let x = Math.log(S);
  let sum = 0;
  price[0] = S;
  for (let k = 1; k <= 12; k++) {
    x += (r - (sigma * sigma) / 2) / 12 + (sigma / Math.sqrt(12)) * rng.normal();
    price[k] = Math.exp(x);
    sum += price[k];
  }
  const D = Math.exp(-r * T);
  return { price, mean: sum / 12, average: D * Math.max(sum / 12 - K, 0), final: D * Math.max(price[12] - K, 0) };
}

/** Visitors in a made-up museum, minute by minute from 9 to 17 o'clock. */
export const OPEN = 480;
const [PULL, SWING] = [0.0042, 5.5];
export function museumDay(rng: ReturnType<typeof createRng>) {
  const inside = new Float64Array(OPEN + 1);
  let x = 0;
  for (let k = 1; k <= OPEN; k++) {
    x += -PULL * x + SWING * rng.normal();
    inside[k] = Math.max(0, 330 * Math.sin((Math.PI * k) / OPEN) + x);
  }
  return inside;
}
/** Highest value among the minutes 0, every, 2 every, … */
export function highest(inside: Float64Array, every: number) {
  let top = 0;
  for (let k = 0; k < inside.length; k += every) top = Math.max(top, inside[k]);
  return top;
}
