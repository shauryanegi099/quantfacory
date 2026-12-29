import { createRng } from "@/lib/quant/rng";

export const RATE = 0.03;
/** Premiums are paid four times a year, and each quarter is cut into this many pieces. */
const PIECES = 30;

/** A hazard rate that is constant between the ends. The last value goes on for ever. */
export function hazardAt(hz: readonly number[], ends: readonly number[], t: number): number {
  const k = ends.findIndex((e) => t <= e);
  return hz[k < 0 ? hz.length - 1 : k];
}
export function areaTo(hz: readonly number[], ends: readonly number[], t: number): number {
  let sum = 0;
  let from = 0;
  for (let k = 0; k < hz.length; k++) {
    const to = k === hz.length - 1 ? Infinity : ends[k];
    if (t <= from) break;
    sum += hz[k] * (Math.min(t, to) - from);
    from = to;
  }
  return sum;
}

export interface Legs {
  /** value today of 1 a year in premiums, with the part owed at a default */
  annuity: number;
  protection: number;
}

/** Both legs, added up from 0 to each of the quarters up to T. */
export function legsBy(hz: readonly number[], ends: readonly number[], T: number, R: number, r = RATE): Legs[] {
  const out: Legs[] = [{ annuity: 0, protection: 0 }];
  let annuity = 0;
  let protection = 0;
  const h = 0.25 / PIECES;
  let alive = 1;
  for (let q = 0; q < Math.round(T * 4); q++) {
    for (let i = 0; i < PIECES; i++) {
      const since = (i + 0.5) * h;
      const next = Math.exp(-areaTo(hz, ends, q / 4 + (i + 1) * h));
      const d = Math.exp(-r * (q / 4 + since)) * (alive - next);
      protection += (1 - R) * d;
      annuity += since * d;
      alive = next;
    }
    annuity += 0.25 * Math.exp(-r * (q + 1) * 0.25) * alive;
    out.push({ annuity, protection });
  }
  return out;
}
export function legs(hz: readonly number[], ends: readonly number[], T: number, R: number, r = RATE): Legs {
  const all = legsBy(hz, ends, T, R, r);
  return all[all.length - 1];
}
export const parSpread = (hz: readonly number[], ends: readonly number[], T: number, R: number, r = RATE) => {
  const { annuity, protection } = legs(hz, ends, T, R, r);
  return protection / annuity;
};

export const ENDS = [1, 3, 5, 7];
export const QUOTES = [0.006, 0.01, 0.014, 0.0155];

/** One hazard rate after the other, each from the next quote. */
export function hazardFromQuotes(quotes: readonly number[], R: number, r = RATE, ends: readonly number[] = ENDS): number[] {
  const hz: number[] = [];
  quotes.forEach((s, k) => {
    const gap = (h: number) => {
      const { annuity, protection } = legs([...hz, h], ends, ends[k], R, r);
      return protection - s * annuity;
    };
    let old = 0;
    let now = s / (1 - R);
    for (let i = 0; i < 6; i++) {
      const g = gap(now);
      const next = now - (g * (now - old)) / (g - gap(old));
      old = now;
      now = next;
      if (Math.abs(now - old) < 1e-12) break;
    }
    hz.push(now);
  });
  return hz;
}

/** One thousand bikes, five years. */
export const BIKES = 1000;
export const PRICE = 3000;
export const FIVE = 5;
export type Theft = "steady" | "rising";
/** Both reach the area 0.5 after five years. */
export const theftRate = (kind: Theft, t: number) => (kind === "steady" ? 0.1 : 0.04 * t);
export const theftArea = (kind: Theft, t: number) => (kind === "steady" ? 0.1 * t : 0.02 * t * t);
const whenStolen = (kind: Theft, e: number) => (kind === "steady" ? e / 0.1 : Math.sqrt(e / 0.02));

/** The times at which the bikes are stolen. */
export function thefts(kind: Theft, seed: number): Float64Array {
  const rng = createRng(seed);
  return Float64Array.from({ length: BIKES }, () => whenStolen(kind, -Math.log(rng.uniform())));
}

/** Average number of years that a bike is there, up to t. */
export function bikeYears(kind: Theft, t: number): number {
  if (kind === "steady") return (1 - Math.exp(-0.1 * t)) / 0.1;
  const n = 400;
  let sum = 0;
  for (let i = 0; i < n; i++) sum += Math.exp(-theftArea(kind, ((i + 0.5) * t) / n));
  return (sum * t) / n;
}
export const fairFee = (kind: Theft) => (1 - Math.exp(-theftArea(kind, FIVE))) / bikeYears(kind, FIVE);
