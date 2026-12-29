import { normCdf } from "@/lib/quant/normal";
import { createRng, mixSeed } from "@/lib/quant/rng";

/** Backward equation with a cost rate, on cells with closed ends. Gives the values at equal times, from the end back to the start. */
export function backward(a: (x: number) => number, b: (x: number) => number, c: (x: number) => number, x: Float64Array, end: Float64Array, T: number, frames: number): Float64Array[] {
  const n = x.length;
  const dx = x[1] - x[0];
  const up = x.map((v, i) => (i < n - 1 ? Math.max(0, b(v) ** 2 / (2 * dx * dx) + a(v) / (2 * dx)) : 0));
  const down = x.map((v, i) => (i ? Math.max(0, b(v) ** 2 / (2 * dx * dx) - a(v) / (2 * dx)) : 0));
  const cost = x.map(c);
  let fastest = 0;
  for (let i = 0; i < n; i++) fastest = Math.max(fastest, up[i] + down[i] + Math.abs(cost[i]));
  const inner = Math.ceil((1.1 * T * fastest) / frames);
  const h = T / frames / inner;
  let v = end.slice();
  let w = new Float64Array(n);
  const out = [v.slice()];
  for (let f = 0; f < frames; f++) {
    for (let k = 0; k < inner; k++) {
      for (let i = 0; i < n; i++) w[i] = v[i] + h * ((i < n - 1 ? up[i] * (v[i + 1] - v[i]) : 0) + (i ? down[i] * (v[i - 1] - v[i]) : 0) - cost[i] * v[i]);
      [v, w] = [w, v];
    }
    out.push(v.slice());
  }
  return out;
}

export const cells = (from: number, to: number, n: number) => Float64Array.from({ length: n }, (_, i) => from + ((i + 0.5) * (to - from)) / n);
export function between(x: Float64Array, y: Float64Array, at: number) {
  const f = (at - x[0]) / (x[1] - x[0]);
  const i = Math.min(Math.max(Math.floor(f), 0), x.length - 2);
  return y[i] + (f - i) * (y[i + 1] - y[i]);
}

/** The contract: it pays what the price is above 100 after a year. */
export const [STRIKE, RATE, VOL] = [100, 0.05, 0.2];
export const PRICES = [60, 70, 80, 90, 100, 110, 120, 130, 140];
export const TIMES = [0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.9];
export const SHOWN = 50;
export const STEPS = 40;
const DRAWS = 3000;

export const ROWS = 20;
/** Values from the equation, in the logarithm of the price: one row for each of the times 0, 1/20, … 1. */
export function surface(rate = RATE, vol = VOL): number[][] {
  const x = cells(Math.log(20), Math.log(500), 300);
  // average payoff of a cell, so that the corner of the payoff does not depend on where the cells lie
  const half = (x[1] - x[0]) / 2;
  const end = x.map((v) => {
    let s = 0;
    for (let i = 0; i < 20; i++) s += Math.max(Math.exp(v - half + ((i + 0.5) * half) / 10) - STRIKE, 0) / 20;
    return s;
  });
  const rows = backward(() => rate - 0.5 * vol * vol, () => vol, () => rate, x, end, 1, ROWS);
  return Array.from({ length: ROWS + 1 }, (_, i) => PRICES.map((s) => (i === ROWS ? Math.max(s - STRIKE, 0) : between(x, rows[ROWS - i], Math.log(s)))));
}

export interface Flight {
  row: number;
  col: number;
  paths: Float64Array[];
  average: number;
}

/** One flight for every point: a few paths to look at, and the average over many. */
export function flights(rate: number, vol: number, seed: number): Flight[] {
  const first = [
    [0, 4],
    [3, 6],
    [2, 2],
  ];
  const rest = TIMES.flatMap((_, row) => PRICES.map((_, col) => [row, col])).filter(([r, c]) => !first.some(([p, q]) => p === r && q === c));
  return [...first, ...rest].map(([row, col], k) => {
    const rng = createRng(mixSeed(seed, k));
    const T = 1 - TIMES[row];
    const [drift, luck] = [rate - 0.5 * vol * vol, vol];
    const h = T / STEPS;
    let sum = 0;
    const paths = Array.from({ length: SHOWN }, () => {
      const p = new Float64Array(STEPS + 1);
      p[0] = PRICES[col];
      for (let i = 1; i <= STEPS; i++) p[i] = p[i - 1] * Math.exp(drift * h + luck * Math.sqrt(h) * rng.normal());
      sum += Math.max(p[STEPS] - STRIKE, 0);
      return p;
    });
    for (let i = SHOWN; i < DRAWS; i++) sum += Math.max(PRICES[col] * Math.exp(drift * T + luck * Math.sqrt(T) * rng.normal()) - STRIKE, 0);
    return { row, col, paths, average: (Math.exp(-rate * T) * sum) / DRAWS };
  });
}

/** The market: sun above 0, shade below. */
export const HOURS = 2;
export const TICKS = 200;
export const COURIERS = 1000;

export interface Couriers {
  paths: Float64Array[];
  /** hours in the sun so far */
  sun: Float64Array[];
  /** the sun a courier can stand before the thief comes, at a rate of 1 per hour in the sun */
  patience: Float64Array;
}

export function couriers(seed: number, count = COURIERS): Couriers {
  const rng = createRng(seed);
  const h = HOURS / TICKS;
  const paths: Float64Array[] = [];
  const sun: Float64Array[] = [];
  const patience = new Float64Array(count);
  for (let k = 0; k < count; k++) {
    const x = new Float64Array(TICKS + 1);
    const s = new Float64Array(TICKS + 1);
    for (let i = 1; i <= TICKS; i++) {
      x[i] = x[i - 1] + Math.sqrt(h) * rng.normal();
      const [p, q] = [Math.max(x[i - 1], 0), Math.max(x[i], 0)];
      const all = Math.abs(x[i - 1]) + Math.abs(x[i]);
      s[i] = s[i - 1] + (h * (p + q)) / all;
    }
    paths.push(x);
    sun.push(s);
    patience[k] = -Math.log(rng.uniform());
  }
  return { paths, sun, patience };
}

/** Modified Bessel function I0, by its series. */
export function bessel0(x: number) {
  let [term, sum] = [1, 1];
  for (let k = 1; k < 60; k++) {
    term *= (x / 2 / k) ** 2;
    sum += term;
  }
  return sum;
}
/** Average of exp(−rate × time above zero) for a Brownian motion from zero, from the arcsine law. */
export const arrives = (rate: number, t: number) => Math.exp((-rate * t) / 2) * bessel0((rate * t) / 2);

/** dX = X² dB: the average of X after a time t from the start x, and the wrong solution x. */
export const leaky = (t: number, x: number) => (t > 0 && x > 0 ? x * (2 * normCdf(1 / (x * Math.sqrt(t))) - 1) : x);
/** Exact draws: X is 1 over the distance of a Brownian motion in space from the origin. */
export function leakyDraws(seed: number, count: number) {
  const rng = createRng(seed);
  const z = Float64Array.from({ length: 3 * count }, () => rng.normal());
  return (t: number, x: number) => {
    const root = Math.sqrt(t);
    let s = 0;
    for (let i = 0; i < count; i++) s += 1 / Math.hypot(1 / x + root * z[3 * i], root * z[3 * i + 1], root * z[3 * i + 2]);
    return s / count;
  };
}

/** Bond with a mean-reverting rate. */
export function bond(r: number, pull: number, level: number, luck: number, T: number) {
  const beta = (1 - Math.exp(-pull * T)) / pull;
  return Math.exp((level - (luck * luck) / (2 * pull * pull)) * (beta - T) - (luck * luck * beta * beta) / (4 * pull) - beta * r);
}
