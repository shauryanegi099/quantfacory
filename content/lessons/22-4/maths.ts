import { createRng } from "@/lib/quant/rng";

/** What is still owed after each month on a loan of 1 with equal payments. */
export function balances(rate: number, months = 360): Float64Array {
  const g = rate / 12;
  const all = 1 - (1 + g) ** -months;
  return Float64Array.from({ length: months + 1 }, (_, k) => (1 - (1 + g) ** -(months - k)) / all);
}

/** The monthly payment on a loan of 1. */
export const payment = (rate: number, months = 360) => rate / 12 / (1 - (1 + rate / 12) ** -months);

export const OWN = 6;
export const FEE = 0.5;

/** Share of the borrowers that leave in a year, if a new loan saves `gain` points. */
export const yearlySpeed = (gain: number, top = 0.45, hurdle = 1) => 0.05 + top / (1 + Math.exp(-(gain - hurdle) / 0.3));

const planned = balances(OWN / 100);

/** Value of 100 owed at 6%, if the rate for new loans is `market` percent for ever. */
export function poolPrice(market: number, speed: number, part: "all" | "interest" = "all"): number {
  const y = (market - FEE) / 1200;
  const i = (OWN - FEE) / 1200;
  const keep = (1 - speed) ** (1 / 12);
  let d = 1;
  let stay = 1;
  let value = 0;
  for (let k = 0; k < 360; k++) {
    d /= 1 + y;
    const before = planned[k] * stay;
    stay *= keep;
    value += d * (part === "all" ? before * (1 + i) - planned[k + 1] * stay : before * i);
  }
  return 100 * value;
}

/** Percent change of the price for a fall of the rate by one point. */
export function durationOf(price: (m: number) => number, m: number): number {
  const h = 0.05;
  return (-(price(m + h) - price(m - h)) / (2 * h) / price(m)) * 100;
}

export interface Borrowers {
  hurdle: Float64Array;
  left: Float64Array;
  gain: Float64Array;
  speed: Float64Array;
}
export const WAVE = 24;
export const PEOPLE = 6000;

/** A pool of borrowers over three waves of low rates. Month in which each one leaves, or Infinity. */
export function borrowers(depth: number, never: number, seed: number, months = 3 * WAVE): Borrowers {
  const rng = createRng(seed);
  const hurdle = Float64Array.from({ length: PEOPLE }, () => (rng.uniform() < never ? 99 : 1.1 + 0.4 * rng.normal()));
  const left = new Float64Array(PEOPLE).fill(Infinity);
  const gain = Float64Array.from({ length: months }, (_, m) => 0.2 + (depth - 0.2) * Math.sin((Math.PI * m) / WAVE) ** 2);
  const speed = new Float64Array(months);
  let here = PEOPLE;
  for (let m = 0; m < months; m++) {
    let gone = 0;
    for (let i = 0; i < PEOPLE; i++) {
      if (left[i] < Infinity) continue;
      const u = rng.uniform();
      if (u < 0.004 || (gain[m] > hurdle[i] && u < 0.124)) {
        left[i] = m;
        gone++;
      }
    }
    speed[m] = here ? 1 - (1 - gone / here) ** 12 : 0;
    here -= gone;
  }
  return { hurdle, left, gain, speed };
}
