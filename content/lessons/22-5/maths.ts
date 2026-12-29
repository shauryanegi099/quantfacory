import { createRng, mixSeed } from "@/lib/quant/rng";

export const RATE = 0.04;
export const FACE = 100;
export const BACK = 0.4;
export const YEARS = 5;
export const SHARE = 80;

const NODES = 241;
const LOW = Math.log(2);
const STEP = (Math.log(1200) - LOW) / (NODES - 1);
export const grid = Float64Array.from({ length: NODES }, (_, i) => Math.exp(LOW + i * STEP));

export interface Terms {
  vol: number;
  /** Defaults per year with the share at 80. */
  hazard: number;
  /** The default rate is hazard · (80 / S)^link. */
  link?: number;
  exchange?: boolean;
  call?: number;
  callFrom?: number;
}

export const hazardAt = (s: number, { hazard, link = 0 }: Terms) => Math.min(hazard * (SHARE / s) ** link, 3);

/** Values on the grid for `slices` + 1 equally spaced times, today first. Implicit steps, one share for one bond. */
export function convertible(terms: Terms, slices = 50, every = 4): Float64Array[] {
  const { vol, exchange = true, call, callFrom = 3 } = terms;
  const steps = slices * every;
  const dt = YEARS / steps;
  const h = grid.map((s) => hazardAt(s, terms));
  const a = (vol * vol) / 2 / (STEP * STEP);
  let v = grid.map((s) => (exchange ? Math.max(FACE, s) : FACE));
  const out: Float64Array[] = [];
  out[slices] = v;
  const c = new Float64Array(NODES);
  const d = new Float64Array(NODES);
  for (let k = 1; k <= steps; k++) {
    const left = k * dt;
    const total = RATE + h[0];
    const fade = Math.exp(-total * left);
    c[0] = 0;
    d[0] = FACE * fade + ((h[0] * BACK * FACE) / total) * (1 - fade);
    for (let i = 1; i < NODES - 1; i++) {
      const b = (RATE + h[i] - (vol * vol) / 2) / (2 * STEP);
      const low = -dt * (a - b);
      const mid = 1 + dt * (2 * a + RATE + h[i]);
      const up = -dt * (a + b);
      const m = mid - low * c[i - 1];
      c[i] = up / m;
      d[i] = (v[i] + dt * h[i] * BACK * FACE - low * d[i - 1]) / m;
    }
    const next = new Float64Array(NODES);
    const last = NODES - 1;
    next[last] = exchange ? grid[last] : v[last] + dt * (h[last] * BACK * FACE - (RATE + h[last]) * v[last]);
    for (let i = last - 1; i >= 0; i--) next[i] = d[i] - c[i] * next[i + 1];
    for (let i = 0; i < NODES; i++) {
      if (call !== undefined && YEARS - left >= callFrom - 1e-9) next[i] = Math.min(next[i], Math.max(call, grid[i]));
      if (exchange) next[i] = Math.max(next[i], grid[i]);
    }
    v = next;
    if (k % every === 0) out[slices - k / every] = v;
  }
  return out;
}

export function valueAt(v: Float64Array, s: number): number {
  const x = Math.min(Math.max((Math.log(s) - LOW) / STEP, 0), NODES - 1.000001);
  const i = Math.floor(x);
  return v[i] + (x - i) * (v[i + 1] - v[i]);
}

export const deltaAt = (v: Float64Array, s: number) => (valueAt(v, s * 1.02) - valueAt(v, s / 1.02)) / (s * 1.02 - s / 1.02);

export interface Holder {
  share: Float64Array;
  result: Float64Array;
}

/** One year of holding the convertible and selling delta shares, daily. The firm fails in the step `fails`, if given. */
export function hedgedYear(slices: Float64Array[], realised: number, seed: number, steps: number, fails?: number): Holder {
  const rng = createRng(seed);
  const dt = 1 / steps;
  const share = new Float64Array(steps + 1);
  const result = new Float64Array(steps + 1);
  const perYear = (slices.length - 1) / YEARS;
  const value = (t: number, s: number) => {
    const x = t * perYear;
    const i = Math.min(Math.floor(x), slices.length - 2);
    return valueAt(slices[i], s) * (1 - x + i) + valueAt(slices[i + 1], s) * (x - i);
  };
  share[0] = SHARE;
  let v = value(0, SHARE);
  for (let i = 1; i <= steps; i++) {
    if (fails !== undefined && i > fails) {
      share[i] = 0;
      result[i] = result[i - 1];
      continue;
    }
    const s = share[i - 1];
    const d = deltaAt(slices[Math.round((i - 1) * dt * perYear)], s);
    const gone = i === fails;
    share[i] = gone ? 0 : s * Math.exp(realised * Math.sqrt(dt) * rng.normal() - (realised * realised * dt) / 2);
    const next = gone ? BACK * FACE : value(i * dt, share[i]);
    result[i] = result[i - 1] + (next - v) - d * (share[i] - s) - RATE * dt * (v - d * s);
    v = next;
  }
  return { share, result };
}

export const hedgedYears = (n: number, slices: Float64Array[], realised: number, seed: number, steps: number, fails?: number) => Array.from({ length: n }, (_, i) => hedgedYear(slices, realised, mixSeed(seed, i), steps, fails));
