import { normCdf, normPdf } from "@/lib/quant/normal";
import { blackScholes, digital, greeks } from "@/lib/quant/options";
import { createRng } from "@/lib/quant/rng";

export const FIRM = 100;
export const DEBT = 70;
export const VOL = 0.25;
export const YEARS = 5;
export const RATE = 0.03;

export interface Split {
  equity: number;
  debt: number;
  /** chance under Q that the firm is worth less than its debt at T */
  fails: number;
  spread: number;
  /** slope of the equity in the value of the firm */
  delta: number;
  /** volatility of the shares */
  equityVol: number;
}

/** A firm worth V owes F at T. Its value moves with a constant volatility. */
export function split(V: number, F = DEBT, T = YEARS, vol = VOL, r = RATE): Split {
  const call = { S: V, K: F, T, r, sigma: vol };
  const equity = blackScholes(call);
  const debt = V - equity;
  const { delta } = greeks(call);
  const fails = digital({ ...call, kind: "put" }) * Math.exp(r * T);
  return { equity, debt, fails, spread: -Math.log(debt / F) / T - r, delta, equityVol: ((V * delta) / equity) * vol };
}

/** Chance that the value of the firm is at or below F at some time up to T. */
export function touched(V: number, F = DEBT, T = YEARS, vol = VOL, r = RATE): number {
  if (V <= F) return 1;
  const drift = r - (vol * vol) / 2;
  const gap = Math.log(V / F);
  const root = vol * Math.sqrt(T);
  return normCdf((-gap - drift * T) / root) + Math.exp((-2 * drift * gap) / (vol * vol)) * normCdf((-gap + drift * T) / root);
}

/** The chance p to fail by T, written as a rate per year. */
export const perYear = (p: number, T: number) => -Math.log(1 - p) / T;

/** Density of the firm's value at T. */
export function density(x: number, V: number, T: number, vol = VOL, r = RATE): number {
  if (x <= 0) return 0;
  const root = vol * Math.sqrt(T);
  return normPdf((Math.log(x / V) - (r - (vol * vol) / 2) * T) / root) / (x * root);
}

/** The boat costs 50 thousand. Values after one year, with no growth on average. */
export const BOAT = 50;
export const LOAN = 40;
export const BOATS = 300;
export function boatPrices(vol: number, seed: number): Float64Array {
  const rng = createRng(seed);
  return Float64Array.from({ length: BOATS }, () => BOAT * Math.exp(vol * rng.normal() - (vol * vol) / 2));
}
export const boatSplit = (loan: number, vol: number) => split(BOAT, loan, 1, vol, 0);

/** The value of the firm on 750 days, about three years. */
export const DAYS = 750;
export function firmPath(seed: number, vol = VOL): Float64Array {
  const rng = createRng(seed);
  const out = new Float64Array(DAYS + 1);
  out[0] = FIRM;
  const dt = 1 / 252;
  for (let i = 1; i <= DAYS; i++) out[i] = out[i - 1] * Math.exp((0.05 - (vol * vol) / 2) * dt + vol * Math.sqrt(dt) * rng.normal());
  return out;
}
