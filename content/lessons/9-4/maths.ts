/** Forwards, a margin account and the gap between a future and its index, for lesson 9.4. Used by the animations and by facts.ts. */
import { createRng } from "@/lib/quant/rng";

/** Cost of carry: buy now with borrowed money, collect the income, deliver later. */
export const forward = (S: number, r: number, q: number, T: number) => S * Math.exp((r - q) * T);

export const DRIFT = Math.log(1.12);
const VOL = 0.2;
export interface Carry {
  time: Float64Array;
  prices: Float64Array[];
  /** for the first path: the share and its loan, the forward that was sold, and both together */
  held: Float64Array;
  sold: Float64Array;
  both: Float64Array;
}
/** One year. Somebody has sold a unit forward at `agreed`, and holds e^(-qT) units bought with a loan. */
export function carry(agreed: number, r: number, q: number, seed: number, paths = 40, n = 120): Carry {
  const rng = createRng(seed);
  const time = Float64Array.from({ length: n + 1 }, (_, i) => i / n);
  const prices = Array.from({ length: paths }, () => {
    const p = new Float64Array(n + 1);
    p[0] = 100;
    for (let i = 1; i <= n; i++) p[i] = p[i - 1] * Math.exp((DRIFT - q - 0.5 * VOL * VOL) / n + (VOL * rng.normal()) / Math.sqrt(n));
    return p;
  });
  const held = time.map((t, i) => prices[0][i] * Math.exp(-q * (1 - t)) - 100 * Math.exp(-q + r * t));
  const sold = time.map((t, i) => agreed * Math.exp(-r * (1 - t)) - prices[0][i] * Math.exp(-q * (1 - t)));
  return { time, prices, held, sold, both: time.map((_, i) => held[i] + sold[i]) };
}

export const DAYS = 60;
export const SIZE = 50;
export const LEVEL = 2000;
export interface Account {
  price: Float64Array;
  /** money in the account at the end of each day, after any payment */
  balance: Float64Array;
  /** paid in after each day */
  calls: Float64Array;
  /** the day on which the position was closed, or -1 */
  closed: number;
  deposit: number;
  minimum: number;
}
/** A long position of one contract, settled every day. Below three quarters of the deposit, the broker calls. */
export function account(part: number, topUp: boolean, seed: number): Account {
  const rng = createRng(seed);
  const deposit = part * SIZE * LEVEL;
  const minimum = 0.75 * deposit;
  const price = new Float64Array(DAYS + 1);
  const balance = new Float64Array(DAYS + 1);
  const calls = new Float64Array(DAYS + 1);
  price[0] = LEVEL;
  balance[0] = deposit;
  let closed = -1;
  for (let i = 1; i <= DAYS; i++) {
    // futures move in small fixed steps, here a tenth of a point
    price[i] = Math.round(10 * price[i - 1] * Math.exp(0.0002 + 0.0125 * rng.normal())) / 10;
    balance[i] = balance[i - 1] + (closed < 0 ? SIZE * (price[i] - price[i - 1]) : 0);
    if (closed < 0 && balance[i] < minimum) {
      if (topUp) {
        calls[i] = deposit - balance[i];
        balance[i] = deposit;
      } else closed = i;
    }
  }
  return { price, balance, calls, closed, deposit, minimum };
}

export const TERM = 0.25;
export const DIVIDENDS = [
  { time: 0.08, points: 36 },
  { time: 0.15, points: 10 },
  { time: 0.19, points: 14 },
];
export interface Gap {
  time: Float64Array;
  index: Float64Array;
  future: Float64Array;
}
/** A three-month future and its index. The dividends are known from the start. */
export function gap(rate: number, scale: number, seed: number, n = 180): Gap {
  const rng = createRng(seed);
  const paid = DIVIDENDS.map((d) => ({ time: d.time, points: scale * d.points }));
  const after = (t: number) => paid.reduce((s, d) => s + (d.time > t ? d.points * Math.exp(rate * (TERM - d.time)) : 0), 0);
  const time: number[] = [];
  const index: number[] = [];
  const future: number[] = [];
  let F = LEVEL * Math.exp(rate * TERM) - after(0);
  const put = (t: number, still: number) => {
    time.push(t);
    future.push(F);
    index.push((F + still) * Math.exp(-rate * (TERM - t)));
  };
  put(0, after(0));
  for (let i = 1; i <= n; i++) {
    const t = (TERM * i) / n;
    const before = (TERM * (i - 1)) / n;
    F *= Math.exp(0.11 * Math.sqrt(TERM / n) * rng.normal());
    for (const d of paid)
      if (d.time > before && d.time <= t) {
        put(d.time, after(before));
        put(d.time, after(d.time));
      }
    put(t, after(t));
  }
  return { time: Float64Array.from(time), index: Float64Array.from(index), future: Float64Array.from(future) };
}
