import { createRng } from "@/lib/quant/rng";

export const COINS = 100;
export const MONEY = 200_000;
export const START = MONEY / COINS;
/** Payments between the two sides of a perpetual, per year. */
export const PAYMENTS = 3 * 365;

export interface PerpetualYear {
  coin: Float64Array;
  paid: Float64Array;
  /** Gain of the long side as a share of the first size, after payments. */
  result: Float64Array;
  /** The step at which the exchange closed the position. */
  closed?: number;
}

/** A year of a long perpetual. `own` is the money put in, as a share of the size. */
export function perpetualYear(vol: number, funding: number, own: number, seed: number): PerpetualYear {
  const rng = createRng(seed);
  const coin = new Float64Array(PAYMENTS + 1).fill(START);
  const paid = new Float64Array(PAYMENTS + 1);
  const result = new Float64Array(PAYMENTS + 1);
  const step = vol / Math.sqrt(PAYMENTS);
  let closed: number | undefined;
  for (let i = 1; i <= PAYMENTS; i++) {
    coin[i] = coin[i - 1] * Math.exp(step * rng.normal() - (step * step) / 2);
    if (closed !== undefined) {
      paid[i] = paid[i - 1];
      result[i] = result[i - 1];
      continue;
    }
    paid[i] = paid[i - 1] + funding * (coin[i - 1] / START);
    result[i] = coin[i] / START - 1 - paid[i];
    if (result[i] <= -(own - 0.005)) {
      closed = i;
      result[i] = -own;
    }
  }
  return { coin, paid, result, closed };
}

/** What a pool pays for `q` coins. A negative `q` buys coins and gives a negative amount: what you pay. */
export const poolPays = (q: number, coins = COINS, money = MONEY) => money - (coins * money) / (coins + q);

/** Value of a pool less the value of the same coins and money left alone, as a share of the latter. */
export const againstHolding = (g: number) => (2 * Math.sqrt(g)) / (1 + g) - 1;

export interface PoolYear {
  price: Float64Array;
  lost: Float64Array;
  fees: Float64Array;
}

const PER_DAY = 288;
export const DAYS = 365;

/** A year of a pool of value 1, five-minute prices, sampled daily. `back` pins the last price to the first one. `daily` is what customers trade, as a share of the pool. */
export function poolYear(vol: number, daily: number, seed: number, { fee = 0.003, back = true, days = DAYS } = {}): PoolYear {
  const rng = createRng(seed);
  const n = days * PER_DAY;
  const dt = 1 / DAYS / PER_DAY;
  const log = new Float64Array(n + 1);
  for (let i = 1; i <= n; i++) log[i] = log[i - 1] + vol * Math.sqrt(dt) * rng.normal() - (vol * vol * dt) / 2;
  const pull = back ? log[n] / n : 0;
  const out: PoolYear = { price: new Float64Array(days + 1).fill(1), lost: new Float64Array(days + 1), fees: new Float64Array(days + 1) };
  let [x, y, p, moved, fees] = [0.5, 0.5, 1, 0, 0];
  for (let i = 1; i <= n; i++) {
    const next = Math.exp(log[i] - i * pull);
    moved += x * (next - p);
    p = next;
    const here = y / x;
    const to = Math.min(Math.max(here, p * (1 - fee)), p / (1 - fee));
    if (to !== here) {
      const k = x * y;
      const nx = Math.sqrt(k / to);
      const ny = Math.sqrt(k * to);
      fees += ((Math.max(ny - y, 0) + Math.max(nx - x, 0) * p) * fee) / (1 - fee);
      x = nx;
      y = ny;
    }
    const value = x * p + y;
    fees += (daily * fee * value) / PER_DAY;
    if (i % PER_DAY === 0) {
      const d = i / PER_DAY;
      out.price[d] = p;
      out.lost[d] = moved - (value - 1);
      out.fees[d] = fees;
    }
  }
  return out;
}
