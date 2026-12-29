import { normCdf, normPdf } from "@/lib/quant/normal";
import { black76, blackScholes, digital, downAndOutCall, type Kind } from "@/lib/quant/options";
import { createRng } from "@/lib/quant/rng";

export const BASE = { S: 100, K: 100, T: 1, r: 0.05, sigma: 0.2 };
export const H = 90;

/** The call of the lesson that dies when the share touches the barrier below it. */
export const out = (barrier = H, change: Partial<typeof BASE> = {}) => downAndOutCall({ ...BASE, ...change, H: barrier });
export const plain = (change: Partial<typeof BASE> = {}) => blackScholes({ ...BASE, ...change });

/** Weight of the mirror image: (S/H)^(1 - 2r/sigma^2). */
export const mirrorWeight = (S = BASE.S, barrier = H, r = BASE.r, sigma = BASE.sigma) => (S / barrier) ** (1 - (2 * r) / sigma ** 2);

/** Under Q, the chance to be below the barrier at T, and the chance to have touched it and come back. */
export function touch(barrier = H, { S, T, r, sigma }: { S: number; T: number; r: number; sigma: number } = BASE) {
  const m = Math.log(barrier / S);
  const nu = r - sigma ** 2 / 2;
  const s = sigma * Math.sqrt(T);
  const below = normCdf((m - nu * T) / s);
  const back = mirrorWeight(S, barrier, r, sigma) * normCdf((m + nu * T) / s);
  return { below, back, all: below + back };
}

/** Under Q, the chance to touch the barrier and end above K, for K at or above the barrier. */
export const touchAndPay = (barrier = H, K = BASE.K) => mirrorWeight(BASE.S, barrier) * Math.exp(BASE.r) * digital({ ...BASE, S: barrier ** 2 / BASE.S, K });

/** A call that dies at a barrier ABOVE the share. Its payoff is cut to nothing from the barrier on. */
export function upAndOut(S: number, barrier: number, T = 1, sigma = BASE.sigma, r = BASE.r, K = BASE.K) {
  if (S >= barrier) return 0;
  if (T <= 0) return Math.max(S - K, 0);
  const cut = (s: number) => {
    const c = { S: s, T, r, sigma };
    return blackScholes({ ...c, K }) - blackScholes({ ...c, K: barrier }) - (barrier - K) * digital({ ...c, K: barrier });
  };
  return cut(S) - (S / barrier) ** (1 - (2 * r) / sigma ** 2) * cut(barrier ** 2 / S);
}

/** Density of the log price x = log(S_t/S) at time t: of all paths, of those that touched m before (for x above m), and of the rest. */
export function densities(x: number, t: number, m: number, nu: number, sigma: number, weight = Math.exp((2 * nu * m) / sigma ** 2)) {
  const s = sigma * Math.sqrt(t);
  const all = normPdf((x - nu * t) / s) / s;
  const mirror = (weight * normPdf((x - 2 * m - nu * t) / s)) / s;
  return { all, mirror, alive: all - mirror };
}

export const STEPS = 150;
export interface Runs {
  /** log prices, row by row */
  x: Float64Array;
  /** step at which each path has touched the barrier. STEPS + 1: never */
  hit: Int32Array;
}
/** Log prices from 0 under Q, watched all the time: a touch between two steps is drawn from its exact chance (lesson 6.6). */
export function runs(seed: number, paths: number, m: number, r: number, sigma = BASE.sigma, T = BASE.T): Runs {
  const rng = createRng(seed);
  const dt = T / STEPS;
  const nu = (r - sigma ** 2 / 2) * dt;
  const s = sigma * Math.sqrt(dt);
  const x = new Float64Array(paths * (STEPS + 1));
  const hit = new Int32Array(paths).fill(STEPS + 1);
  for (let p = 0; p < paths; p++) {
    const row = p * (STEPS + 1);
    let now = 0;
    for (let k = 1; k <= STEPS; k++) {
      const next = now + nu + s * rng.normal();
      if (hit[p] > STEPS) {
        const chance = next <= m ? 1 : (-2 * (now - m) * (next - m)) / (s * s);
        if (chance === 1 || (chance > -20 && rng.uniform() < Math.exp(chance))) hit[p] = k;
      }
      x[row + k] = next;
      now = next;
    }
  }
  return { x, hit };
}

/** Options on a futures price, which has no trend under Q. The put has its own volatility if there is a skew. */
export const D = (T: number) => Math.exp(-BASE.r * T);
export const onFuture = (F: number, K: number, T: number, kind: Kind, sigma = BASE.sigma) => (T > 1e-9 ? black76(F, K, T, sigma, D(T), kind) : Math.max(kind === "call" ? F - K : K - F, 0));
/** The two legs of the hedge: one call with strike K, and K/H puts with strike H^2/K. */
export const legs = (F: number, T: number, extra = 0) => ({ call: onFuture(F, BASE.K, T, "call"), puts: (BASE.K / H) * onFuture(F, H ** 2 / BASE.K, T, "put", BASE.sigma + extra) });

/** Price of a call that is looked at n times, evenly spaced, the last time at expiry. Carries the value back from look to look on a grid that starts at the barrier. */
export function watched(looks: number, barrier = H, side: 1 | -1 = 1, sigma = BASE.sigma) {
  const dt = BASE.T / looks;
  const nu = (BASE.r - sigma ** 2 / 2) * dt;
  const s = sigma * Math.sqrt(dt);
  const dx = Math.min(s / 5, 0.005);
  const h = Math.log(barrier / BASE.S);
  const size = Math.ceil((7 * sigma + Math.abs(h)) / dx);
  const grid = Float64Array.from({ length: size }, (_, i) => h + side * i * dx);
  let v = grid.map((x) => Math.max(BASE.S * Math.exp(x) - BASE.K, 0));
  const reach = Math.ceil((8 * s + Math.abs(nu)) / dx);
  const disc = Math.exp(-BASE.r * dt);
  const back = (x: number, near: number) => {
    let sum = 0;
    for (let j = Math.max(0, near - reach); j <= Math.min(size - 1, near + reach); j++) sum += (j ? 1 : 0.5) * v[j] * normPdf((grid[j] - x - nu) / s);
    return (disc * sum * dx) / s;
  };
  for (let k = 1; k < looks; k++) v = grid.map((x, i) => back(x, i));
  return back(0, Math.round(Math.abs(h) / dx));
}
