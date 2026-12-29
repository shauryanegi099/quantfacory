import { createRng } from "@/lib/quant/rng";

/** Cost per share of selling evenly for a day. */
export const EVEN = 0.1;
export const N = 200;
export const TIME = Float64Array.from({ length: N + 1 }, (_, i) => i / N);
const mean = (v: Float64Array) => v.reduce((a, b) => a + b, 0) / v.length;

/** The cheapest plan against a crowd that sells at the speed mu; one unit in one day. */
export function bestAnswer(mu: Float64Array, fall: number, even = EVEN): Float64Array {
  const v = new Float64Array(N);
  let left = 0;
  for (let i = N - 1; i >= 0; i--) {
    v[i] = ((fall / (2 * even)) * (left + mu[i] / 2)) / N;
    left += mu[i];
  }
  const shift = 1 - mean(v);
  return v.map((x) => x + shift);
}

/** What is left after each step of the plan v. */
export function holdings(v: Float64Array): Float64Array {
  const x = new Float64Array(N + 1).fill(1);
  for (let i = 0; i < N; i++) x[i + 1] = x[i] - v[i] / N;
  return x;
}

export function cost(v: Float64Array, mu: Float64Array, fall: number, even = EVEN): number {
  const x = holdings(v);
  let sum = 0;
  for (let i = 0; i < N; i++) sum += even * v[i] ** 2 + (fall * mu[i] * (x[i] + x[i + 1])) / 2;
  return sum / N;
}

export const EVENLY = new Float64Array(N).fill(1);

export interface Round {
  crowd: Float64Array;
  best: Float64Array;
  pays: number;
  bestPays: number;
}

/** In each round half of the crowd switches to the best answer. */
export function play(fall: number, rounds: number): Round[] {
  let mu = EVENLY;
  return Array.from({ length: rounds + 1 }, () => {
    const v = bestAnswer(mu, fall);
    const out = { crowd: holdings(mu), best: holdings(v), pays: cost(mu, mu, fall), bestPays: cost(v, mu, fall) };
    mu = mu.map((m, i) => (m + v[i]) / 2);
    return out;
  });
}

/** Holdings if n equal funds each do the best for themselves; n may be Infinity. */
export function withFunds(n: number, fall: number, even = EVEN): Float64Array {
  const k = ((fall / (2 * even)) * (Number.isFinite(n) ? n - 1 : 1)) / (Number.isFinite(n) ? n : 1);
  return k < 1e-9 ? TIME.map((t) => 1 - t) : TIME.map((t) => (Math.exp(-k * t) - Math.exp(-k)) / (1 - Math.exp(-k)));
}

export function costWithFunds(n: number, fall: number, even = EVEN): number {
  const k = ((fall / (2 * even)) * (Number.isFinite(n) ? n - 1 : 1)) / (Number.isFinite(n) ? n : 1);
  return (k < 1e-9 ? even : (even * k) / 2 / Math.tanh(k / 2)) + fall / 2;
}

/** Orders of different size, one on average. */
export function sizes(count: number, seed: number): Float64Array {
  const rng = createRng(seed);
  const s = Float64Array.from({ length: count }, () => Math.exp(0.35 * rng.normal()));
  const m = mean(s);
  return s.map((x) => x / m);
}
