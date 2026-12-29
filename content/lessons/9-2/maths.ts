/** Discounting, bonds and wandering rates for lesson 9.2, used by the animations and by facts.ts. Rates are continuously compounded. */
import { createRng } from "@/lib/quant/rng";
import { std } from "@/lib/quant/stats";

export interface Payment {
  /** in years from today */
  time: number;
  amount: number;
}
export type Kind = "one" | "rent" | "bond";
export const COUPON = 5;

export function payments(kind: Kind, years: number): Payment[] {
  if (kind === "one") return [{ time: years, amount: 1000 }];
  if (kind === "rent") return Array.from({ length: 12 }, (_, k) => ({ time: k / 12, amount: 1000 }));
  return Array.from({ length: years }, (_, k) => ({ time: k + 1, amount: COUPON + (k + 1 === years ? 100 : 0) }));
}
export const worth = (list: Payment[], rate: number) => list.reduce((s, p) => s + p.amount * Math.exp(-rate * p.time), 0);

/** The coupon for which a bond costs 100 at this rate, whatever its life. */
export const parCoupon = (rate: number) => 100 * (Math.exp(rate) - 1);
/** Price of a bond that pays `coupon` in years 1 to n and 100 at the end, `into` years after the last coupon date. */
export function bondPrice(rate: number, coupon: number, n: number, into = 0): number {
  const sum = Math.abs(rate) < 1e-9 ? n : (1 - Math.exp(-rate * n)) / (Math.exp(rate) - 1);
  return Math.exp(rate * into) * (coupon * sum + 100 * Math.exp(-rate * n));
}
/** Average time to the payments, weighted with what each is worth today. */
export function duration(rate: number, coupon: number, n: number): number {
  let sum = 0;
  for (let k = 1; k <= n; k++) sum += k * (coupon + (k === n ? 100 : 0)) * Math.exp(-rate * k);
  return sum / bondPrice(rate, coupon, n);
}

export const START = 0.04;
const PATHS = 300;
export interface Wander {
  /** in years. A coupon date appears twice: just before and just after the payment */
  time: Float64Array;
  prices: Float64Array[];
  spread: Float64Array;
}
/** Rates take a random step every month. The price of one bond is worked out on every path. */
export function wander(years: number, swing: number, seed: number): Wander {
  const rng = createRng(seed);
  const coupon = parCoupon(START);
  const per = years > 12 ? 4 : 12;
  const step = swing * Math.sqrt(1 / per);
  const time: number[] = [0];
  for (let k = 0; k < years; k++) for (let j = 1; j <= per; j++) time.push(...(j === per && k + 1 < years ? [k + 1, k + 1] : [k + j / per]));
  const prices = Array.from({ length: PATHS }, () => {
    let rate = START;
    const out = new Float64Array(time.length);
    out[0] = bondPrice(rate, coupon, years);
    for (let i = 1; i < time.length; i++) {
      const after = time[i] === time[i - 1];
      if (!after) rate += step * rng.normal();
      const whole = after ? time[i] : Math.ceil(time[i] - 1e-9) - 1;
      out[i] = bondPrice(rate, coupon, years - whole, time[i] - whole);
    }
    return out;
  });
  const spread = Float64Array.from(time, (_, i) => (i ? std(prices.map((p) => p[i])) : 0));
  return { time: Float64Array.from(time), prices, spread };
}
/** The path with the lowest price at a given time, among those that are drawn. */
export function worst({ time, prices }: Wander, at: number, among: number): { path: number; price: number; index: number } {
  let index = 0;
  while (index + 1 < time.length && time[index + 1] <= at + 1e-9) index++;
  let path = 0;
  for (let k = 0; k < among; k++) if (prices[k][index] < prices[path][index]) path = k;
  return { path, price: prices[path][index], index };
}
