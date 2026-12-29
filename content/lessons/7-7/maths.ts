import { normCdf } from "@/lib/quant/normal";
import type { Rng } from "@/lib/quant/rng";

/** Average at a later time of dX = sigma X^2 dB, X = 1 at the start, with sd = sigma * sqrt(time). */
export const keeps = (sd: number) => (sd <= 0 ? 1 : 2 * normCdf(1 / sd) - 1);
/** The part of the average that is held by paths frozen at the cap. */
export const heldAtCap = (cap: number, sd: number) => (sd <= 0 ? 0 : 2 * normCdf(-(1 - 1 / cap) / sd));
/** Chance that a path reaches the cap. */
export const reachesCap = (cap: number, sd: number) => heldAtCap(cap, sd) / cap;

/** One exact step of the distance R from 0 of a three-dimensional Brownian motion. X is 1 / R. */
export function distanceStep(rng: Rng, R: number, h: number): number {
  const along = R + Math.sqrt(h) * rng.normal();
  return Math.sqrt(along * along - 2 * h * Math.log(1 - rng.uniform()));
}

/** Chance that R was at or below a somewhere inside a step from R to R2 of length h, given both ends. */
export function touchedInside(R: number, R2: number, a: number, h: number): number {
  if (R <= a || R2 <= a) return 1;
  return 1 - (1 - Math.exp((-2 * (R - a) * (R2 - a)) / h)) / (1 - Math.exp((-2 * R * R2) / h));
}

export type Rule = "half" | "flip" | "ahead" | "fold";

/** The path X that a rule makes out of the moves of a Brownian path. */
export function transform(rule: Rule, moves: ArrayLike<number>, out: Float64Array): Float64Array {
  let B = 0;
  let X = 0;
  out[0] = 0;
  for (let i = 0; i < moves.length; i++) {
    const d = moves[i];
    if (rule === "half") X += B > 0 ? Math.SQRT2 * d : 0;
    else if (rule === "flip") X += B >= 0 ? d : -d;
    else if (rule === "ahead") X += X > 0 ? -d : d;
    B += d;
    if (rule === "fold") X = Math.abs(B);
    out[i + 1] = X;
  }
  return out;
}

/** The quiz show: how many of the players of a pair game are left after each round. */
export const PLAYERS = 1024;
export const STAKE = 100;
export const minuteOfRound = (k: number) => 60 * (1 - 2 ** -k);
