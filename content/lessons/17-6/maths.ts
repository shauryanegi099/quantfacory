import { createRng } from "@/lib/quant/rng";

/* ---------- The caterer who is paid later ---------- */

export const MONTHS = 12;
export const DELAY = 3;
export const FOOD = 10_000;
/** Money spent and not yet back after each month, just after the payments of that month. */
export const stuck = (month: number, delay = DELAY) => FOOD * Math.min(month, delay);
/** Interest paid up to the end of a month, for yearly rate `rate`. Food is bought at the start of each month. */
export function interest(month: number, rate: number, delay = DELAY): number {
  let sum = 0;
  for (let m = 1; m <= month; m++) sum += (stuck(m, delay) * rate) / 12;
  return sum;
}

/* ---------- One year, one sure payment ---------- */

export const SURE = 102;
export const SAFE = 0.02;
export const BACK = 0.4;
export interface Gains {
  owners: number;
  creditors: number;
  together: number;
  rate: number;
}
/** The bank borrows `paid` at a fair rate and buys a claim on a sure 102 in a year. It fails with chance q. Values today. */
export function gains(paid: number, q: number): Gains {
  const gross = (1 + SAFE) / (1 - q + q * BACK);
  const debt = paid * gross;
  const owners = ((1 - q) * (SURE - debt)) / (1 + SAFE);
  const creditors = (q * (SURE - BACK * debt)) / (1 + SAFE);
  return { owners, creditors, together: owners + creditors, rate: gross - 1 };
}
export const breakEven = (q: number) => (SURE * (1 - q + q * BACK)) / (1 + SAFE);

/* ---------- The swap of lesson 17.5 ---------- */

const R0 = 0.03;
const PULL = 0.1;
const VOL = 0.01;
export const STEP = 0.5;
export const DATES = 20;
const B = (t: number) => (1 - Math.exp(-PULL * t)) / PULL;
export function bond(r: number, t: number): number {
  const b = B(t);
  return Math.exp((0.03 - (VOL * VOL) / (2 * PULL * PULL)) * (b - t) - (VOL * VOL * b * b) / (4 * PULL) - r * b);
}
export function fairRate(): number {
  let sum = 0;
  for (let k = 1; k <= DATES; k++) sum += bond(R0, k * STEP);
  return (1 - bond(R0, DATES * STEP)) / (STEP * sum);
}
/** Pay fixed, receive floating on 100, just after payment k. */
export function swapValue(r: number, k: number, rate: number): number {
  if (k >= DATES) return 0;
  let sum = 0;
  let last = 1;
  for (let j = k + 1; j <= DATES; j++) {
    last = bond(r, (j - k) * STEP);
    sum += last;
  }
  return 100 * (1 - last - rate * STEP * sum);
}
/** Average in today's money of max(V, 0) and max(-V, 0) on each date. Under the forward measure of the date the rate is normal. */
export function exposures(rate: number): { get: Float64Array; owe: Float64Array } {
  const get = new Float64Array(DATES + 1);
  const owe = new Float64Array(DATES + 1);
  for (let k = 0; k <= DATES; k++) {
    const t = k * STEP;
    const e = 1 - Math.exp(-PULL * t);
    const mean = R0 + (0.03 - R0) * e - ((VOL * VOL) / (2 * PULL * PULL)) * e * e;
    const sd = VOL * Math.sqrt((1 - Math.exp(-2 * PULL * t)) / (2 * PULL));
    let up = 0;
    let down = 0;
    let all = 0;
    for (let i = -60; i <= 60; i++) {
      const z = i / 12;
      const w = Math.exp((-z * z) / 2);
      const v = swapValue(mean + sd * z, k, rate);
      all += w;
      if (v > 0) up += w * v;
      else down -= w * v;
    }
    const p = bond(R0, t);
    get[k] = (p * up) / all;
    owe[k] = (p * down) / all;
  }
  return { get, owe };
}
/** Yearly rate times an amount, added up over the dates with the average of both ends. */
export function carry(amount: Float64Array, rate: number): Float64Array {
  const out = new Float64Array(DATES + 1);
  for (let k = 1; k <= DATES; k++) out[k] = out[k - 1] + (rate * STEP * (amount[k - 1] + amount[k])) / 2;
  return out;
}
/** Some futures of the swap value, for the picture. */
export function futures(count: number, rate: number, seed: number): Float64Array[] {
  const rng = createRng(seed);
  const e = Math.exp(-PULL * STEP);
  const sd = VOL * Math.sqrt((1 - e * e) / (2 * PULL));
  return Array.from({ length: count }, () => {
    const out = new Float64Array(DATES + 1);
    let r = R0;
    for (let k = 0; k <= DATES; k++) {
      if (k > 0) r = 0.03 + (r - 0.03) * e + sd * rng.normal();
      out[k] = swapValue(r, k, rate);
    }
    return out;
  });
}
