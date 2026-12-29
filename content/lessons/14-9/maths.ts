import { merton76 } from "@/lib/quant/jumps";
import { normCdf } from "@/lib/quant/normal";
import { black76, impliedVol76 } from "@/lib/quant/options";
import { createRng } from "@/lib/quant/rng";

export interface Jumping {
  /** volatility between jumps */
  sigma: number;
  /** jumps a year */
  rate: number;
  /** average log jump */
  m: number;
  /** spread of the log jumps */
  sd: number;
}
/** The jumping share of lesson 8.8. */
export const SHARE: Jumping = { sigma: 0.2, rate: 0.5, m: -0.1, sd: 0.15 };
export const relative = ({ m, sd }: Pick<Jumping, "m" | "sd">) => Math.exp(m + sd ** 2 / 2) - 1;
/** Volatility of a share without jumps whose log price has the same variance per year. */
export const calmVol = ({ sigma, rate, m, sd }: Jumping) => Math.sqrt(sigma ** 2 + rate * (m ** 2 + sd ** 2));

const library = ({ sigma, rate, m, sd }: Jumping) => ({ sigma, jumpRate: rate, jumpMean: m, jumpStd: sd });
/** Option on a forward price of 100, before discounting: out of the money, a put below and a call above. */
export const far = (K: number, T: number, share: Jumping = SHARE) => merton76(100, K, T, 1, K < 100 ? "put" : "call", library(share));
export const farCalm = (K: number, T: number, share: Jumping = SHARE) => black76(100, K, T, calmVol(share), 1, K < 100 ? "put" : "call");
export const vol = (K: number, T: number, share: Jumping = SHARE) => (share.rate === 0 ? share.sigma : impliedVol76(far(K, T, share), 100, K, T, 1, K < 100 ? "put" : "call"));

/** Average payoff of a put on 100 after one single jump: times the rate, this is the limit of price / time. */
export function oneJump(K: number, { m, sd }: Pick<Jumping, "m" | "sd"> = SHARE) {
  const d = (Math.log(K / 100) - m) / sd;
  return K * normCdf(d) - 100 * Math.exp(m + sd ** 2 / 2) * normCdf(d - sd);
}

/** Slope of log(price / T) against log T. */
export function fadeSlope(price: (T: number) => number, T: number) {
  const h = 1.001;
  return (Math.log(price(T * h) / (T * h)) - Math.log(price(T / h) / (T / h))) / (2 * Math.log(h));
}

export const CLOUD = 2000;
/** Everything that two thousand shares need to be placed at any time to expiry: one draw for the small moves, and the times and sizes of the jumps. */
export function cloud(seed: number, share: Jumping, years: number) {
  const rng = createRng(seed);
  return Array.from({ length: CLOUD }, (_, i) => {
    const jumps: { at: number; size: number }[] = [];
    const small = rng.normal();
    if (share.rate > 0) for (let at = -Math.log(1 - rng.uniform()) / share.rate; at < years; at -= Math.log(1 - rng.uniform()) / share.rate) jumps.push({ at, size: share.m + share.sd * rng.normal() });
    return { row: (i + 0.5) / CLOUD, small, jumps };
  });
}
export type Dot = ReturnType<typeof cloud>[number];
/** Price of one share after T years, from a forward price of 100, and whether it has jumped by then. */
export function place(dot: Dot, T: number, share: Jumping) {
  let sum = (-share.rate * relative(share) - share.sigma ** 2 / 2) * T + share.sigma * Math.sqrt(T) * dot.small;
  let jumped = false;
  for (const { at, size } of dot.jumps) if (at <= T) [sum, jumped] = [sum + size, true];
  return { price: 100 * Math.exp(sum), jumped };
}
