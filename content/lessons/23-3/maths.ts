import { createRng, type Rng } from "@/lib/quant/rng";
import { normCdf } from "@/lib/quant/normal";
import { impliedVol76 } from "@/lib/quant/options";

/** A gamma number with the given shape and scale 1 (Marsaglia and Tsang). */
export function gamma(shape: number, rng: Rng): number {
  if (shape < 1) return gamma(shape + 1, rng) * rng.uniform() ** (1 / shape);
  const d = shape - 1 / 3;
  const c = 1 / Math.sqrt(9 * d);
  for (;;) {
    const z = rng.normal();
    const v = (1 + c * z) ** 3;
    if (v > 0 && Math.log(rng.uniform()) < 0.5 * z * z + d - d * v + d * Math.log(v)) return d * v;
  }
}

export interface Days {
  /** How far the clock ran on each day. */
  clock: Float64Array;
  /** Return of each day in %. */
  moves: Float64Array;
}

/** Days with a spread of 1% on average. `nu` is the variance of the clock per day; 0 means an ordinary clock. */
export function clockDays(n: number, nu: number, seed: number): Days {
  const rng = createRng(seed);
  const out: Days = { clock: new Float64Array(n).fill(1), moves: new Float64Array(n) };
  for (let i = 0; i < n; i++) {
    if (nu > 0) out.clock[i] = nu * gamma(1 / nu, rng);
    out.moves[i] = Math.sqrt(out.clock[i]) * rng.normal();
  }
  return out;
}

/** Chance of a move of more than x spreads on one day. `nu` is the variance of the clock per day. */
export function beyond(x: number, nu: number): number {
  if (nu === 0) return 2 * (1 - normCdf(x));
  const { g, weight } = clockLaw(1 / nu, nu, 2000);
  let sum = 0;
  for (let i = 0; i < g.length; i++) sum += weight[i] * 2 * normCdf(-x / Math.sqrt(g[i]));
  return sum;
}

/** The same chance if the clock has variance 1 per day: Laplace's curve. */
export const laplaceBeyond = (x: number) => Math.exp(-Math.SQRT2 * x);

/** Exponential integral E1 for x > 0. */
export function e1(x: number): number {
  if (x < 1) {
    let sum = -0.5772156649015329 - Math.log(x);
    let term = 1;
    for (let k = 1; k < 30; k++) {
      term *= -x / k;
      sum -= term / k;
    }
    return sum;
  }
  let f = 0;
  for (let k = 60; k > 0; k--) f = k / (1 + k / (x + f));
  return Math.exp(-x) / (x + f);
}

/** Expected number of jumps larger than `size` % per day, up and down together. */
export const jumpsAbove = (size: number, nu: number) => (2 / nu) * e1(Math.sqrt(2 / nu) * size);

/** Share of the variance that comes from jumps smaller than `size`. */
export function smallShare(size: number, nu: number): number {
  const a = Math.sqrt(2 / nu) * size;
  return 1 - (1 + a) * Math.exp(-a);
}

export interface Jump {
  time: number;
  size: number;
}

/** The jumps over some days, from the largest to the smallest, down to `least` %. */
export function jumps(days: number, nu: number, least: number, seed: number): Jump[] {
  const rng = createRng(seed);
  const out: Jump[] = [];
  let level = 0;
  for (;;) {
    level -= Math.log(rng.uniform());
    const time = days * rng.uniform();
    const sign = rng.uniform() < 0.5 ? -1 : 1;
    const wanted = level / days;
    if (wanted > jumpsAbove(least, nu)) return out;
    let [lo, hi] = [Math.log(least), Math.log(60 * Math.sqrt(nu))];
    for (let i = 0; i < 40; i++) {
      const mid = (lo + hi) / 2;
      if (jumpsAbove(Math.exp(mid), nu) > wanted) lo = mid;
      else hi = mid;
    }
    out.push({ time, size: sign * Math.exp((lo + hi) / 2) });
  }
}

export interface ClockLaw {
  g: Float64Array;
  weight: Float64Array;
}

/** Times and weights that stand for a gamma clock with the given shape and scale. The weights add up to 1. */
export function clockLaw(shape: number, scale: number, n = 500): ClockLaw {
  const g = new Float64Array(n);
  const log = new Float64Array(n);
  if (shape <= 1) {
    // the density has a spike at 0, which is flat in w = g^shape
    const top = (45 * scale) ** shape;
    for (let i = 0; i < n; i++) {
      g[i] = (((i + 0.5) / n) * top) ** (1 / shape);
      log[i] = -g[i] / scale;
    }
  } else {
    const [mean, sd] = [shape * scale, Math.sqrt(shape) * scale];
    const low = Math.max(0, mean - 9 * sd);
    const high = mean + 14 * sd + 10 * scale;
    for (let i = 0; i < n; i++) {
      g[i] = low + ((i + 0.5) / n) * (high - low);
      log[i] = (shape - 1) * Math.log(g[i]) - g[i] / scale;
    }
  }
  const most = Math.max(...log);
  const weight = log.map((v) => Math.exp(v - most));
  const total = weight.reduce((a, b) => a + b, 0);
  return { g, weight: weight.map((v) => v / total) };
}

/** Call price for S = 100, rate 0, on a random clock: the average over how far the clock runs. Yearly units; `total` is the variance per year. */
export function clockCall(K: number, T: number, nu: number, theta: number, total = 0.04): number {
  const s2 = total - nu * theta * theta;
  const { g, weight } = clockLaw(T / nu, nu);
  const grow = g.map((v) => Math.exp(theta * v + (s2 * v) / 2));
  const mean = grow.reduce((a, v, i) => a + v * weight[i], 0);
  let price = 0;
  for (let i = 0; i < g.length; i++) {
    const F = (100 * grow[i]) / mean;
    const s = Math.sqrt(s2 * g[i]) + 1e-12;
    const d = Math.log(F / K) / s + s / 2;
    price += weight[i] * (F * normCdf(d) - K * normCdf(d - s));
  }
  return price;
}

/** Implied volatility of the price on a random clock, in %. */
export function clockVol(K: number, T: number, nu: number, theta: number): number {
  const call = clockCall(K, T, nu, theta);
  const kind = K < 100 ? "put" : "call";
  const price = kind === "put" ? call - 100 + K : call;
  return price > 1e-7 ? 100 * impliedVol76(price, 100, K, T, 1, kind) : NaN;
}

/** Excess kurtosis of the log return over T years. */
export function heavy(T: number, nu: number, theta: number, total = 0.04): number {
  const s2 = total - nu * theta * theta;
  return (3 * nu * s2 * s2 + 12 * nu * nu * s2 * theta * theta + 6 * nu ** 3 * theta ** 4) / (total * total) / T;
}
