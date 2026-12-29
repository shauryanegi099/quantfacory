/** Calculations shared by the animations and the facts of lesson 5.6. */
import { normCdf } from "@/lib/quant/normal";
import { blackScholes } from "@/lib/quant/options";

/** Two hospitals with 200 patients each: number of simple and hard cases, and how many of each were healed. */
export const HOSPITALS = {
  A: { simple: 160, simpleHealed: 152, hard: 40, hardHealed: 24 },
  B: { simple: 60, simpleHealed: 54, hard: 140, hardHealed: 105 },
};
export type Name = keyof typeof HOSPITALS;

/** Weight of a simple and of a hard case that turns the hospital's mix into one with this share of hard cases. */
export function weights(name: Name, hardShare: number) {
  const h = HOSPITALS[name];
  const n = h.simple + h.hard;
  return { simple: (1 - hardShare) / (h.simple / n), hard: hardShare / (h.hard / n) };
}
/** Share of healed patients if each kind counts with its weight, a part f of the way from 1. */
export function healed(name: Name, hardShare: number, f = 1): number {
  const h = HOSPITALS[name];
  const w = weights(name, hardShare);
  const [s, d] = [1 + f * (w.simple - 1), 1 + f * (w.hard - 1)];
  return (s * h.simpleHealed + d * h.hardHealed) / (s * h.simple + d * h.hard);
}

/** Weight of a draw z that moves the centre of the bell from 0 to theta. */
export const tilt = (z: number, theta: number) => Math.exp(theta * z - (theta * theta) / 2);

/** Weight of a draw z from the bell around `shift` that takes the shift back, so that averages are those of the bell around 0. */
export const shiftBack = (z: number, shift: number) => Math.exp(-shift * z + (shift * shift) / 2);

/** The cover of this lesson: pays the fall of a portfolio below 85% of its value, one month from now, for a portfolio of 1 million. */
export const COVER = { K: 85, T: 1 / 12, r: 0.05, sigma: 0.2, book: 10_000 };
export const coverPrice = () => COVER.book * blackScholes({ S: 100, K: COVER.K, T: COVER.T, r: COVER.r, sigma: COVER.sigma, q: 0, kind: "put" });
export const endPrice = (z: number) => 100 * Math.exp((COVER.r - COVER.sigma ** 2 / 2) * COVER.T + COVER.sigma * Math.sqrt(COVER.T) * z);
/** The draw at which the price ends exactly at the strike. */
export const edge = (Math.log(COVER.K / 100) - (COVER.r - COVER.sigma ** 2 / 2) * COVER.T) / (COVER.sigma * Math.sqrt(COVER.T));
export const coverChance = () => normCdf(edge);
