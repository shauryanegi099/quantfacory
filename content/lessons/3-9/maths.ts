/** Numbers for lesson 3.9, used by the animations and by facts.ts. */
import type { Rng } from "@/lib/quant/rng";

/** The pond of the lesson: usual level and spread, in cm. */
export const USUAL = 100;
export const SPREAD = 5;

/** Exact variance of the average of n days that keep the share phi, divided by that of independent days. */
export const inflation = (phi: number, n: number) => (1 + phi) / (1 - phi) - (2 * phi * (1 - phi ** n)) / (n * (1 - phi) ** 2);
/** How many independent days n linked ones are worth. */
export const worth = (phi: number, n: number) => n / inflation(phi, n);
/** Days until half of a distance is gone. */
export const halfLife = (phi: number) => Math.log(2) / -Math.log(phi);
/** Standard deviation of the forecast error after some days, for shocks of size sigma. */
export const forecastError = (phi: number, sigma: number, days: number) => (phi === 1 ? sigma * Math.sqrt(days) : sigma * Math.sqrt((1 - phi ** (2 * days)) / (1 - phi * phi)));

export type Kind = "keeps" | "sum" | "fresh";
/** Exact autocorrelation of the three series of the second animation. */
export const memory = (kind: Kind, distance: number) => (distance === 0 ? 1 : kind === "keeps" ? 0.8 ** distance : kind === "sum" && distance === 1 ? 0.5 : 0);

/** A series with average 0 and spread 1 in which each day keeps the share phi of the day before. */
export function keeps(rng: Rng, n: number, phi: number): Float64Array {
  const x = new Float64Array(n);
  const fresh = Math.sqrt(1 - phi * phi);
  x[0] = rng.normal();
  for (let i = 1; i < n; i++) x[i] = phi * x[i - 1] + fresh * rng.normal();
  return x;
}
/** Correlation of a series with itself, some days apart. */
export function measured(x: Float64Array, distance: number): number {
  const n = x.length - distance;
  let [a, b, aa, bb, ab] = [0, 0, 0, 0, 0];
  for (let i = 0; i < n; i++) {
    const [u, v] = [x[i], x[i + distance]];
    a += u;
    b += v;
    aa += u * u;
    bb += v * v;
    ab += u * v;
  }
  return (ab - (a * b) / n) / Math.sqrt((aa - (a * a) / n) * (bb - (b * b) / n));
}
