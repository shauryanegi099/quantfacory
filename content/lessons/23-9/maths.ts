import { createRng } from "@/lib/quant/rng";
import { normCdf } from "@/lib/quant/normal";
import { blackScholes } from "@/lib/quant/options";

/** Smallest c·x with A x = b (b ≥ 0) and x ≥ 0: simplex method in two phases. */
export function smallest(c: Float64Array, A: Float64Array[], b: Float64Array): Float64Array {
  const m = A.length;
  const n = c.length;
  const width = n + m + 1;
  const T = A.map((row, i) => {
    const out = new Float64Array(width);
    out.set(row);
    out[n + i] = 1;
    out[width - 1] = b[i];
    return out;
  });
  const basis = Array.from({ length: m }, (_, i) => n + i);
  const run = (cost: Float64Array, usable: number) => {
    const z = new Float64Array(width);
    z.set(cost);
    basis.forEach((j, i) => {
      const f = z[j];
      if (f !== 0) for (let k = 0; k < width; k++) z[k] -= f * T[i][k];
    });
    for (let round = 0; round < 6000; round++) {
      let enter = -1;
      let best = -1e-9;
      // after many rounds take the first possible column, which cannot go round in circles
      for (let k = 0; k < usable; k++) {
        if (z[k] < best) {
          enter = k;
          if (round > 1500) break;
          best = z[k];
        }
      }
      if (enter < 0) return;
      let leave = -1;
      let least = Infinity;
      for (let i = 0; i < m; i++) {
        if (T[i][enter] <= 1e-9) continue;
        const q = T[i][width - 1] / T[i][enter];
        if (q < least - 1e-12 || (q < least + 1e-12 && leave >= 0 && basis[i] < basis[leave])) {
          least = q;
          leave = i;
        }
      }
      if (leave < 0) return;
      const pivot = T[leave][enter];
      for (let k = 0; k < width; k++) T[leave][k] /= pivot;
      for (let i = 0; i < m; i++) {
        const f = T[i][enter];
        if (i !== leave && f !== 0) for (let k = 0; k < width; k++) T[i][k] -= f * T[leave][k];
      }
      const f = z[enter];
      for (let k = 0; k < width; k++) z[k] -= f * T[leave][k];
      basis[leave] = enter;
    }
  };
  const first = new Float64Array(width);
  first.fill(1, n, n + m);
  run(first, n);
  const second = new Float64Array(width);
  second.set(c);
  run(second, n);
  const x = new Float64Array(n);
  basis.forEach((j, i) => {
    if (j < n) x[j] = Math.max(0, T[i][width - 1]);
  });
  return x;
}

/** Prices after three and after six months. */
export const SOON = Float64Array.from({ length: 13 }, (_, i) => 70 + 5 * i);
export const LATER = Float64Array.from({ length: 19 }, (_, i) => 60 + 5 * i);

/** Probabilities on a grid that agree with the call prices for volatility 20%. */
export function chances(years: number, grid: Float64Array): Float64Array {
  const c = grid.map((K) => blackScholes({ S: 100, K, T: years, r: 0, sigma: 0.2, kind: "call" }));
  c[0] = 100 - grid[0];
  c[grid.length - 1] = 0;
  const slope = Float64Array.from({ length: grid.length - 1 }, (_, i) => (c[i + 1] - c[i]) / (grid[i + 1] - grid[i]));
  return grid.map((_, i) => (i === 0 ? 1 + slope[0] : i === grid.length - 1 ? -slope[i - 1] : slope[i] - slope[i - 1]));
}

export type Contract = "move" | "average" | "both" | "square";
export const PAYS: Record<Contract, (x: number, y: number) => number> = {
  move: (x, y) => Math.abs(y - x),
  average: (x, y) => Math.max((x + y) / 2 - 100, 0),
  both: (x, y) => (x > 105 && y > 105 ? 100 : 0),
  square: (x, y) => (y - x) ** 2,
};
/** What two independent steps with volatility 20% give, from the Python part. */
export const USUAL: Record<Contract, number> = { move: 200 * (2 * normCdf(0.05) - 1), average: 4.46, both: 20.5, square: 1e4 * (Math.exp(0.02) - Math.exp(0.01)) };

export interface Joined {
  low: Float64Array;
  high: Float64Array;
  lowest: number;
  highest: number;
}

const kept = new Map<string, Joined>();

/** The cheapest and the most expensive way to join the two dates; fair = no free money in between. */
export function join(contract: Contract, fair: boolean): Joined {
  const key = `${contract} ${fair}`;
  const old = kept.get(key);
  if (old) return old;
  const n = SOON.length;
  const m = LATER.length;
  const cell = (f: (i: number, j: number) => number) => Float64Array.from({ length: n * m }, (_, k) => f(Math.floor(k / m), k % m));
  const p = chances(0.25, SOON);
  const q = chances(0.5, LATER);
  const rows = [...Array.from(SOON, (_, a) => cell((i) => (i === a ? 1 : 0))), ...Array.from(LATER, (_, a) => cell((_i, j) => (j === a ? 1 : 0)))];
  const sums = [...p, ...q];
  if (fair) {
    SOON.forEach((x, a) => {
      rows.push(cell((i, j) => (i === a ? (LATER[j] - x) / 10 : 0)));
      sums.push(0);
    });
  }
  const pay = cell((i, j) => PAYS[contract](SOON[i], LATER[j]));
  const total = (P: Float64Array) => P.reduce((s, v, k) => s + v * pay[k], 0);
  const low = smallest(pay, rows, Float64Array.from(sums));
  const high = smallest(pay.map((v) => -v), rows, Float64Array.from(sums));
  const out = { low, high, lowest: total(low), highest: total(high) };
  kept.set(key, out);
  return out;
}

/** Two rows of points and their partners; every state after the first has one crossing fewer. */
export function uncross(count: number, seed: number) {
  const rng = createRng(seed);
  const place = (centre: number, wide: number) => Float64Array.from({ length: count }, () => centre + wide * rng.normal()).sort();
  const top = place(0, 1);
  const bottom = place(0.6, 1.7);
  const partner = Array.from({ length: count }, (_, i) => i);
  for (let i = count - 1; i > 0; i--) {
    const j = Math.floor(rng.uniform() * (i + 1));
    [partner[i], partner[j]] = [partner[j], partner[i]];
  }
  const states = [partner.slice()];
  for (let moved = true; moved; ) {
    moved = false;
    for (let i = 0; i + 1 < count; i++) {
      if (partner[i] > partner[i + 1]) {
        [partner[i], partner[i + 1]] = [partner[i + 1], partner[i]];
        states.push(partner.slice());
        moved = true;
      }
    }
  }
  return { top, bottom, states, cost: states.map((s) => s.reduce((a, j, i) => a + Math.abs(top[i] - bottom[j]), 0) / count) };
}

export type Shape = "shift" | "wider" | "crash";
const cdf: Record<Shape | "start", (x: number) => number> = {
  start: (x) => normCdf(x),
  shift: (x) => normCdf(x - 1),
  wider: (x) => normCdf(x / 2),
  crash: (x) => 0.9 * normCdf(x - 0.4) + 0.1 * normCdf(x + 4),
};

/** Value below which the part u of the distribution lies. */
export function quantile(shape: Shape | "start", u: number): number {
  let low = -12;
  let high = 12;
  for (let k = 0; k < 40; k++) {
    const mid = (low + high) / 2;
    if (cdf[shape](mid) < u) low = mid;
    else high = mid;
  }
  return (low + high) / 2;
}

export const PARTS = 600;
export function carry(shape: Shape) {
  const u = Float64Array.from({ length: PARTS }, (_, i) => (i + 0.5) / PARTS);
  const from = u.map((v) => quantile("start", v));
  const to = u.map((v) => quantile(shape, v));
  return { from, to, distance: from.reduce((s, v, i) => s + Math.abs(to[i] - v), 0) / PARTS };
}
