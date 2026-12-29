import { normInv, normPdf } from "@/lib/quant/normal";
import type { createRng } from "@/lib/quant/rng";

/** Average sum of the follower of the last move after n moves of ±1 that continue with chance p. */
export const followSum = (p: number, n: number) => (2 * p - 1) * (n - 1);

/** Chance that the sum of the last w independent normal returns changes its sign from one day to the next. */
export const turnChance = (w: number) => Math.acos(1 - 1 / w) / Math.PI;

/** What a sign rule with window w pays in a year on a random walk, in %, for a cost of c % per unit. */
export const yearlyBill = (w: number, c: number) => 252 * 2 * turnChance(w) * c;

export type World = "own" | "market" | "averages" | "leaders";
const RHO = 0.05;
const COMMON = 0.2;

/** Average gain in a month, in usual moves: every share on its own past, the average share on its own past, the ranking. */
export function exact(world: World, shares: number) {
  const own = world === "leaders" ? 0 : RHO;
  const average = { own: RHO / shares, market: COMMON * 0.25, averages: 0, leaders: COMMON / 4 }[world];
  return { own, average, across: own - average };
}

/** Returns of all shares in one made-up world, month by month, each with a variance of about 1. */
export function makeWorld(world: World, shares: number, months: number, rng: ReturnType<typeof createRng>) {
  const r: Float64Array[] = Array.from({ length: months + 1 }, () => new Float64Array(shares));
  const load = Math.sqrt(COMMON);
  const rest = Math.sqrt(1 - COMMON);
  let mood = rng.normal();
  for (let t = 0; t <= months; t++) {
    const old = mood;
    mood = world === "market" ? 0.25 * old + Math.sqrt(1 - 0.25 ** 2) * rng.normal() : rng.normal();
    for (let i = 0; i < shares; i++) {
      const e = rng.normal();
      if (world === "own") r[t][i] = t ? RHO * r[t - 1][i] + Math.sqrt(1 - RHO * RHO) * e : e;
      else if (world === "market") r[t][i] = load * mood + rest * e;
      else if (world === "leaders") r[t][i] = load * (i < shares / 2 ? mood : old) + rest * e;
      else r[t][i] = (i % 2 ? 1 : -1) * Math.sqrt(RHO) + e;
    }
  }
  return r;
}

/** Beta of the best fifth minus the worst fifth after the market made `fall` (in %), for normal betas and many shares. */
export function netBeta(fall: number, spreadOfBeta: number, own: number, part = 0.2) {
  const pull = spreadOfBeta * fall;
  const link = pull / Math.hypot(pull, own);
  return (2 * link * spreadOfBeta * normPdf(normInv(1 - part))) / part;
}

/** Fading a gap that follows an AR(1): average gain of a day in units of its variance, and the ratio of a day. */
export const gapGain = (phi: number) => 1 - phi;
export const gapRatio = (phi: number) => Math.sqrt((1 - phi) / (3 - phi));

/** Exact ratio of `days` days of fading added up. Gains h days apart have the covariance -2 (1 - phi)^2 phi^(2h - 1). */
export function gapYear(phi: number, days: number) {
  let variance = days * (1 - phi) * (3 - phi);
  for (let h = 1; h < days; h++) variance -= 4 * (days - h) * (1 - phi) ** 2 * phi ** (2 * h - 1);
  return (days * (1 - phi)) / Math.sqrt(variance);
}
