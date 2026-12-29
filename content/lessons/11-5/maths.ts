import { normCdf, normInv } from "@/lib/quant/normal";
import { blackScholes } from "@/lib/quant/options";
import { createRng } from "@/lib/quant/rng";
import { CALL } from "../11-1/maths";

/** A made-up harbour: small ships carry 10 thousand tonnes, and 4 of 10 ships are large. */
export const HARBOUR = { ships: 30, large: 12, small: 10 };

/** Ships in the order in which they arrive. True means large. */
export function harbour(seed: number): boolean[] {
  const rng = createRng(seed);
  const all = Array.from({ length: HARBOUR.ships }, (_, i) => i < HARBOUR.large);
  for (let i = all.length - 1; i > 0; i--) {
    const j = Math.floor(rng.uniform() * (i + 1));
    [all[i], all[j]] = [all[j], all[i]];
  }
  return all;
}
export const byCargo = (big: number) => (HARBOUR.large * big) / (HARBOUR.large * big + (HARBOUR.ships - HARBOUR.large) * HARBOUR.small);

/** How far, in spreads of the log price, the share stands above the strike if it grows at `growth`. */
const distance = (K: number, T: number, growth: number, sigma: number) => (Math.log(CALL.S / K) + (growth - sigma ** 2 / 2) * T) / (sigma * Math.sqrt(T));
/** Probability that the share ends above K if it grows at `growth` on average. */
export const above = (K: number, T: number, growth: number, sigma: number) => normCdf(distance(K, T, growth, sigma));
/** The same probability, with each future counted by its share price: the growth rises by σ². */
export const aboveByValue = (K: number, T: number, growth: number, sigma: number) => above(K, T, growth + sigma ** 2, sigma);

export function reading(K: number, sigma: number, T = 1) {
  const chance = above(K, T, CALL.r, sigma);
  const value = aboveByValue(K, T, CALL.r, sigma);
  return {
    chance,
    value,
    received: CALL.S * value,
    paid: K * Math.exp(-CALL.r * T) * chance,
    price: blackScholes({ ...CALL, K, sigma, T }),
    /** average share price in the futures in which the call pays */
    average: (CALL.S * Math.exp(CALL.r * T) * value) / chance,
  };
}

export const FUTURES = 100;
/** One hundred equally likely futures under Q, in order. Each stands for 1% of the bell and has the average price of its slice. */
export function hundred(sigma: number): Float64Array {
  const forward = CALL.S * Math.exp(CALL.r);
  const edge = (i: number) => (i <= 0 ? -Infinity : i >= FUTURES ? Infinity : normInv(i / FUTURES));
  const area = (z: number) => (z === -Infinity ? 0 : z === Infinity ? 1 : normCdf(z - sigma));
  return Float64Array.from({ length: FUTURES }, (_, i) => forward * FUTURES * (area(edge(i + 1)) - area(edge(i))));
}
