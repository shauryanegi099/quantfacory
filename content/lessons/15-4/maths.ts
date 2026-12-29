import { normCdf, normPdf } from "@/lib/quant/normal";
import { blackScholes, greeks } from "@/lib/quant/options";
import type { createRng } from "@/lib/quant/rng";

export const BASE = { S: 100, K: 100, r: 0.05, sigma: 0.2, T: 1 };
const { S, K, r, sigma } = BASE;
export const D = Math.exp(-r);
export const PAYS = 10;
export type Kind = "call" | "bet";

/** Price at the end of the year, for a start at s and the normal number z. */
export const last = (z: number, s = S) => s * Math.exp(r - (sigma * sigma) / 2 + sigma * z);
export const pay = (kind: Kind, p: number) => D * (kind === "call" ? Math.max(p - K, 0) : p > K ? PAYS : 0);
/** The normal number at which a share that starts at s ends at the strike. */
export const reach = (s: number) => (Math.log(K / s) - r + (sigma * sigma) / 2) / sigma;
export const price = (kind: Kind, s: number) => (kind === "call" ? blackScholes({ ...BASE, S: s }) : D * PAYS * normCdf(-reach(s)));
export const DELTA: Record<Kind, number> = { call: greeks(BASE).delta, bet: (D * PAYS * normPdf(reach(S))) / (S * sigma) };
export const GAMMA = greeks(BASE).gamma;

/** Average of f over the normal numbers above k (Simpson on a fine grid). */
function above(k: number, f: (z: number) => number, n = 2000) {
  const h = (9 - k) / n;
  let sum = 0;
  for (let i = 0; i <= n; i++) sum += f(k + i * h) * normPdf(k + i * h) * (i === 0 || i === n ? 1 : i % 2 ? 4 : 2);
  return (sum * h) / 3;
}
export function spreadOf(k: number, f: (z: number) => number) {
  const m = above(k, f);
  return { mean: m, sd: Math.sqrt(above(k, (z) => f(z) ** 2) - m * m) };
}
const k0 = reach(S);
/** One path's contribution to delta or gamma, for the paths that end above the strike. */
export const SAYS = {
  callPath: (z: number) => (D * last(z)) / S,
  callWeight: (z: number) => (pay("call", last(z)) * z) / (S * sigma),
  betWeight: (z: number) => (D * PAYS * z) / (S * sigma),
  gammaTwo: (z: number) => pay("call", last(z)) * ((z * z - 1) / (S * sigma) ** 2 - z / (S * S * sigma)),
  gammaOne: (z: number) => (D * K * z) / (S * S * sigma),
};
export const SPREADS = Object.fromEntries(Object.entries(SAYS).map(([name, f]) => [name, spreadOf(k0, f).sd])) as Record<keyof typeof SAYS, number>;

/** Typical error of a delta from a bump of h up and down, with n paths for each price. */
export function bumpError(kind: Kind, h: number, n: number, common: boolean) {
  const [up, down] = [price(kind, S + h), price(kind, S - h)];
  const bias = (up - down) / (2 * h) - DELTA[kind];
  let variance: number;
  if (!common) {
    const one = (s: number) => spreadOf(reach(s), (z) => pay(kind, last(z, s))).sd ** 2;
    variance = (one(S + h) + one(S - h)) / (4 * h * h);
  } else if (kind === "bet") {
    const q = normCdf(reach(S - h)) - normCdf(reach(S + h));
    variance = ((D * PAYS) / (2 * h)) ** 2 * q * (1 - q);
  } else {
    // Between the two strikes only the upper path pays; above both, both do
    const [a, b] = [reach(S + h), reach(S - h)];
    const both = above(b, (z) => ((D * last(z)) / S) ** 2);
    const m = 200;
    const w = (b - a) / m;
    let part = 0;
    for (let i = 0; i <= m; i++) part += (pay("call", last(a + i * w, S + h)) / (2 * h)) ** 2 * normPdf(a + i * w) * (i === 0 || i === m ? 0.5 : 1) * w;
    variance = both + part - ((up - down) / (2 * h)) ** 2;
  }
  return { bias, luck: Math.sqrt(variance / n), all: Math.hypot(bias, Math.sqrt(variance / n)) };
}

/** Seconds between two cable cars, and the wait on each day. */
export const GAP = 1800;
export const waits = (rng: ReturnType<typeof createRng>, days: number) => Float64Array.from({ length: days }, () => GAP * rng.uniform());
/** How much later you arrive if you reach the station `late` seconds later. */
export const delay = (wait: number, late: number) => (wait < late ? GAP : 0);
