/** Payoffs, values before expiry and the distance of a strike, for lesson 9.5. Used by the animations and by facts.ts. */
import { blackScholes, type Kind } from "@/lib/quant/options";
import { createRng } from "@/lib/quant/rng";

export const S0 = 100;
export const RATE = 0.05;
export const payoff = (kind: Kind, S: number, K: number) => Math.max(kind === "call" ? S - K : K - S, 0);
/** What the duty pays: to buy at K for a call, to sell at K for a put. */
export const duty = (kind: Kind, S: number, K: number) => (kind === "call" ? S - K : K - S);

export interface Rain {
  ends: Float64Array;
  /** running averages, in today's money */
  right: Float64Array;
  must: Float64Array;
  exact: { right: number; must: number };
}
/** Final prices after one year under Q, drawn one after another. Pairs z, -z keep the averages calm. */
export function rain(kind: Kind, K: number, vol: number, seed: number, n = 1200): Rain {
  const rng = createRng(seed);
  const D = Math.exp(-RATE);
  const ends = new Float64Array(n);
  const right = new Float64Array(n);
  const must = new Float64Array(n);
  let a = 0;
  let b = 0;
  let z = 0;
  for (let i = 0; i < n; i++) {
    z = i % 2 ? -z : rng.normal();
    ends[i] = S0 * Math.exp(RATE - 0.5 * vol * vol + vol * z);
    a += D * payoff(kind, ends[i], K);
    b += D * duty(kind, ends[i], K);
    right[i] = a / (i + 1);
    must[i] = b / (i + 1);
  }
  const forwardGap = S0 - K * D;
  return { ends, right, must, exact: { right: blackScholes({ S: S0, K, T: 1, r: RATE, sigma: vol, kind }), must: kind === "call" ? forwardGap : -forwardGap } };
}

export type Style = "european" | "american";
export const SPOTS = Float64Array.from({ length: 201 }, (_, i) => 50 + 0.5 * i);
export const FRAMES = 60;
/** Value of a one-year put or call against the price, on FRAMES + 1 dates. The American one comes from a lattice worked backwards. */
export function melt(kind: Kind, style: Style, vol: number, r: number, K = 100): Float64Array[] {
  const left = (f: number) => 1 - f / FRAMES;
  if (style === "european" || (kind === "call" && r >= 0))
    return Array.from({ length: FRAMES + 1 }, (_, f) => SPOTS.map((S) => (f === FRAMES ? payoff(kind, S, K) : blackScholes({ S, K, T: left(f), r, sigma: vol, kind }))));
  const steps = FRAMES * 20;
  const dt = 1 / steps;
  const dx = vol * Math.sqrt(3 * dt);
  const lo = Math.log(12);
  const m = Math.ceil((Math.log(700) - lo) / dx);
  const now = Float64Array.from({ length: m + 1 }, (_, j) => payoff(kind, Math.exp(lo + j * dx), K));
  const exercise = now.slice();
  const nu = r - 0.5 * vol * vol;
  const lift = (nu * dt) / (2 * dx);
  const up = 1 / 6 + lift;
  const down = 1 / 6 - lift;
  const keep = Math.exp(-r * dt);
  const read = () =>
    SPOTS.map((S) => {
      const at = (Math.log(S) - lo) / dx;
      const j = Math.floor(at);
      return Math.max(now[j] + (at - j) * (now[j + 1] - now[j]), payoff(kind, S, K));
    });
  const out: Float64Array[] = [];
  out[FRAMES] = SPOTS.map((S) => payoff(kind, S, K));
  let old = now.slice();
  for (let i = steps - 1; i >= 0; i--) {
    for (let j = 1; j < m; j++) now[j] = Math.max(keep * (up * old[j + 1] + (2 / 3) * old[j] + down * old[j - 1]), exercise[j]);
    old = now.slice();
    if (i % 20 === 0) out[i / 20] = read();
  }
  return out;
}

/** How many typical moves a strike is away from the forward price. */
export const distance = (part: number, vol: number, T: number) => Math.log(part) / (vol * Math.sqrt(T));
/** From one year down to one week, in equal ratios. */
export const timeLeft = (t: number) => (1 / 52) ** t;
