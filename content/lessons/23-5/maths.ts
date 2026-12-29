import { createRng, mixSeed } from "@/lib/quant/rng";

export const S0 = 100;
export const VOL = 0.2;

export interface Path {
  time: Float64Array;
  price: Float64Array;
}

/** One year of a share price with rate 0, on `steps` equal steps. */
export function path(steps: number, seed: number): Path {
  const rng = createRng(seed);
  const s = VOL / Math.sqrt(steps);
  const time = Float64Array.from({ length: steps + 1 }, (_, i) => i / steps);
  const price = new Float64Array(steps + 1).fill(S0);
  for (let i = 1; i <= steps; i++) price[i] = price[i - 1] * Math.exp(s * rng.normal() - (s * s) / 2);
  return { time, price };
}

/** Time average of the price up to each moment, times that moment: the sum of price times time. */
export function area({ time, price }: Path): Float64Array {
  const out = new Float64Array(price.length);
  for (let i = 1; i < price.length; i++) out[i] = out[i - 1] + ((price[i] + price[i - 1]) / 2) * (time[i] - time[i - 1]);
  return out;
}

export interface Derivatives {
  last: Float64Array;
  average: Float64Array;
  largest: Float64Array;
}

/** Change of three quantities per unit of a push that comes in step i. */
export function derivatives(p: Path): Derivatives {
  const n = p.price.length - 1;
  const a = area(p);
  const top = p.price.indexOf(Math.max(...p.price));
  return {
    last: Float64Array.from({ length: n + 1 }, () => VOL * p.price[n]),
    average: Float64Array.from({ length: n + 1 }, (_, i) => VOL * (a[n] - a[i])),
    largest: Float64Array.from({ length: n + 1 }, (_, i) => (i < top ? VOL * p.price[top] : 0)),
  };
}

/** The path with a push of the Brownian motion of size `size` at step i. */
export function pushed(p: Path, i: number, size: number): Float64Array {
  return p.price.map((v, k) => (k > i ? v * Math.exp(VOL * size) : v));
}

export interface Weights {
  steps: number;
  /** Weights of the two methods, one per path, times 100. */
  first: Float64Array;
  whole: Float64Array;
  /** Error of the delta of a bet of 100 on the average, for 40,000 paths. */
  errorFirst: number;
  errorWhole: number;
}

function spread(x: Float64Array): number {
  const m = x.reduce((a, b) => a + b, 0) / x.length;
  return Math.sqrt(x.reduce((a, b) => a + (b - m) ** 2, 0) / x.length);
}

/** Both weights for the delta of a bet on the average price of a year (rate 0). */
export function weights(steps: number, n: number, seed: number): Weights {
  const rng = createRng(mixSeed(seed, steps));
  const s = VOL / Math.sqrt(steps);
  const first = new Float64Array(n);
  const whole = new Float64Array(n);
  const a = new Float64Array(n);
  const b = new Float64Array(n);
  for (let k = 0; k < n; k++) {
    let price = S0;
    let sum = 0;
    let z1 = 0;
    for (let i = 0; i < steps; i++) {
      const z = rng.normal();
      if (i === 0) z1 = z;
      const next = price * Math.exp(s * z - (s * s) / 2);
      sum += (price + next) / 2 / steps;
      price = next;
    }
    first[k] = (100 * z1) / (S0 * s);
    whole[k] = 100 * ((2 * (price - S0)) / sum / (VOL * VOL * S0) + 1 / S0);
    const pays = sum > S0 ? 100 : 0;
    a[k] = (pays * first[k]) / 100;
    b[k] = (pays * whole[k]) / 100;
  }
  return { steps, first, whole, errorFirst: spread(a) / 200, errorWhole: spread(b) / 200 };
}

export type Claim = "average" | "square";

export interface Copy {
  time: Float64Array;
  price: Float64Array;
  /** Value of the copy at each moment. */
  value: Float64Array;
  /** Shares held after each moment. */
  shares: Float64Array;
  /** What the contract pays at the end. */
  pays: number;
}

/** Copy of a contract over 252 days by holding the expected derivative, with a new holding every `every` days. */
export function copy(claim: Claim, every: number, seed: number): Copy {
  const n = 252;
  const p = path(n, seed);
  const value = new Float64Array(n + 1);
  const shares = new Float64Array(n + 1);
  value[0] = claim === "average" ? S0 : S0 * Math.exp(VOL * VOL);
  for (let i = 0; i < n; i++) {
    const end = Math.min(i + every, n);
    if (i % every > 0) shares[i] = shares[i - 1];
    else shares[i] = claim === "average" ? 1 - (i + end) / 2 / n : (2 * p.price[i] * Math.exp(VOL * VOL * (1 - i / n))) / S0;
    value[i + 1] = value[i] + shares[i] * (p.price[i + 1] - p.price[i]);
  }
  shares[n] = shares[n - 1];
  return { ...p, value, shares, pays: claim === "average" ? area(p)[n] : p.price[n] ** 2 / S0 };
}
