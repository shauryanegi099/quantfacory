import { blackScholes, type Kind } from "@/lib/quant/options";
import { createRng } from "@/lib/quant/rng";
import { american } from "@/lib/quant/trees";

export const BASE = { S: 100, K: 100, T: 1, r: 0.05, sigma: 0.2 };
export type Input = { S?: number; K?: number; T?: number; r?: number; sigma?: number; q?: number; kind?: Kind };

/** American and European price with a steady dividend yield q. */
export const early = (x: Input = {}) => american({ ...BASE, kind: "put", ...x });
export const late = (x: Input = {}) => blackScholes({ ...BASE, kind: "put", ...x });

/* A cable over a hill ---------------------------------------------------- */

export const REACH = 50;
export const hill = (x: number) => Math.max(9 - 0.01 * x * x, 0);
/** Height at x of a straight cable that leaves the hill at a and ends on the ground at 50. */
export const straight = (x: number, a: number) => (hill(a) * (REACH - x)) / (REACH - a);

const CELLS = 200;
export const PLACES = Float64Array.from({ length: CELLS + 1 }, (_, i) => -REACH + (2 * REACH * i) / CELLS);
/**
 * A slack cable that is pulled tight: it sinks where it bends downwards, at the speed of its bend, and the hill
 * stops it. Frames at evenly spaced t; the last ones are at rest.
 */
export function tighten(frames: number): Float64Array[] {
  const ground = PLACES.map(hill);
  const mid = CELLS / 2;
  let u = PLACES.map((x) => 16 * Math.cos((Math.PI * x) / (2 * REACH)) ** 0.8 || 0);
  u[0] = u[CELLS] = 0;
  const out = [u.slice()];
  // The time runs faster and faster, so that the last part of the way is not endless.
  const lambda = 0.45;
  for (let f = 1; f < frames; f++) {
    const steps = Math.round(4 + (170 * f) / frames);
    for (let s = 0; s < steps; s++) {
      const next = u.slice();
      for (let i = 1; i <= mid; i++) next[i] = next[CELLS - i] = Math.max(ground[i], u[i] + lambda * (u[i + 1] - 2 * u[i] + u[i - 1]));
      u = next;
    }
    out.push(u.slice());
  }
  return out;
}
/** How far from the top the cable still lies on the hill. */
export function contact(u: Float64Array): number {
  let far = 0;
  PLACES.forEach((x, i) => {
    if (x >= 0 && x < 30 && u[i] - hill(x) < 1e-4) far = x;
  });
  return far;
}

/* The line ---------------------------------------------------------------- */

export interface Cut {
  /** value less payoff */
  over: Float64Array;
  /** payoff less the value of waiting, per year of waiting */
  cost: Float64Array;
}
/**
 * Exercise line of a put (or call) with yield q at times 0, dt, ..., T, from a lattice around the strike.
 * With `cuts`, also the two sides of the problem at so many evenly spaced times, the first one just before the end.
 */
export function line({ r = BASE.r, sigma = BASE.sigma, T = BASE.T, q = 0, n = 400, kind = "put" as Kind, cuts = 0 } = {}) {
  const dt = T / n;
  const step = sigma * Math.sqrt(dt);
  const up = Math.exp(step);
  const p = (Math.exp((r - q) * dt) - 1 / up) / (up - 1 / up);
  const D = Math.exp(-r * dt);
  const J = Math.ceil((4 * sigma * Math.sqrt(T) + 0.5) / step);
  const put = kind === "put";
  const S = Float64Array.from({ length: 2 * J + 1 }, (_, i) => BASE.K * up ** (i - J));
  const now = S.map((s) => (put ? BASE.K - s : s - BASE.K));
  let v = now.map((g) => Math.max(g, 0));
  const level = new Float64Array(n + 1);
  const end = put ? Math.min(BASE.K, q > 0 ? (r * BASE.K) / q : BASE.K) : Math.max(BASE.K, q > 0 ? (r * BASE.K) / q : Infinity);
  level[n] = end;
  const seen: Cut[] = [];
  for (let k = n - 1; k >= 0; k--) {
    const next = now.map((g) => Math.max(g, 0));
    let first = -1;
    const wants = cuts > 0 && seen.length < cuts && n - k >= 1 + ((n - 1) * seen.length) / (cuts - 1);
    const cost = wants ? new Float64Array(S.length) : null;
    for (let j = 1; j < 2 * J; j++) {
      const i = put ? j : 2 * J - j;
      const wait = D * (p * v[i + 1] + (1 - p) * v[i - 1]);
      if (wait > next[i] + 1e-10) {
        next[i] = wait;
        if (first < 0) first = i;
      } else if (cost && now[i] > 0) cost[i] = (now[i] - wait) / dt;
    }
    v = next;
    if (cost) seen.push({ over: v.map((x, i) => x - Math.max(now[i], 0)), cost });
    if (first < 0) {
      level[k] = NaN;
      continue;
    }
    // The gain from waiting starts like a square at the line, so its root meets zero there.
    const s = put ? 1 : -1;
    const [i, j] = [first + s, first + 3 * s];
    const [a, b] = [i, j].map((c) => Math.sqrt(Math.max(v[c] - now[c], 0)));
    const guess = S[i] - (a * (S[j] - S[i])) / (b - a);
    const [low, high] = [S[first - s], S[first]].sort((x, y) => x - y);
    level[k] = b > a ? Math.min(Math.max(guess, low), high) : S[first - s];
  }
  // Even and odd steps see different nodes. The average of neighbours takes the teeth off.
  const smooth = level.map((x, k) => (k === 0 || k === n ? x : (level[k - 1] + 2 * x + level[k + 1]) / 4));
  return { S, value: v, level: smooth, cuts: seen };
}

export const SHOWN = 40;
/** The interest that a European put loses below the line: paths under Q, and the running average. */
export function interest(seed: number, paths: number, { q = 0, r = BASE.r, sigma = BASE.sigma, steps = 200 } = {}) {
  const rng = createRng(seed);
  const { level } = line({ q, r, sigma, n: 1200 });
  const at = Float64Array.from({ length: steps + 1 }, (_, k) => level[Math.round((1200 * k) / steps)]);
  const dt = BASE.T / steps;
  const lost = new Float64Array(paths);
  const share: Float64Array[] = [];
  const mean = new Float64Array(paths + 1);
  let below = 0;
  for (let i = 0; i < paths; i++) {
    const S = new Float64Array(steps + 1).fill(BASE.S);
    for (let k = 0; k <= steps; k++) {
      if (k) S[k] = S[k - 1] * Math.exp((r - q - sigma ** 2 / 2) * dt + sigma * Math.sqrt(dt) * rng.normal());
      const w = k === 0 || k === steps ? 0.5 : 1;
      if (S[k] < at[k]) {
        lost[i] += w * Math.exp(-r * k * dt) * (r * BASE.K - q * S[k]) * dt;
        below += (w * dt) / paths;
      }
    }
    if (i < SHOWN) share.push(S);
    mean[i + 1] = mean[i] + (lost[i] - mean[i]) / (i + 1);
  }
  return { share, lost, mean, at, below };
}

/* One dividend ------------------------------------------------------------ */

/** European call, D paid just before `left` years remain. */
export const callAfter = (S: number, left: number) => blackScholes({ ...BASE, S, T: left });
/** What waiting through the dividend adds to using the call just before it. Negative: use it. */
export const gainFromWaiting = (S: number, D: number, left: number) => callAfter(S - D, left) - (S - BASE.K);
/** The lowest share price at which a call is used just before the share pays D. */
export function calledFrom(D: number, left: number): number {
  let [low, high] = [BASE.K, 20 * BASE.K];
  if (gainFromWaiting(high, D, left) > 0) return Infinity;
  for (let i = 0; i < 60; i++) {
    const mid = (low + high) / 2;
    if (gainFromWaiting(mid, D, left) > 0) low = mid;
    else high = mid;
  }
  return high;
}
