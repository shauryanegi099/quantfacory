import { normCdf, normPdf } from "@/lib/quant/normal";
import { bachelier } from "@/lib/quant/options";
import { createRng } from "@/lib/quant/rng";

/** Five train trips. Each ticket costs 40 on average, with a spread of 10, and you may pay 40. */
export const TRIPS = 5;
export const FARE = 40;
export const SPREAD = 10;
export const SEASONS = 2000;
/** The picture on the left changes every STEP seasons. */
export const SHOWN = 80;

export function seasons(rho: number, seed: number) {
  const rng = createRng(seed);
  const prices = Array.from({ length: SEASONS }, () => {
    const all = rng.normal();
    return Array.from({ length: TRIPS }, () => FARE + SPREAD * (Math.sqrt(rho) * all + Math.sqrt(1 - rho) * rng.normal()));
  });
  const coupons = new Float64Array(SEASONS);
  const pass = new Float64Array(SEASONS);
  let a = 0;
  let b = 0;
  prices.forEach((p, i) => {
    a += p.reduce((s, x) => s + Math.max(x - FARE, 0), 0);
    b += Math.max(p.reduce((s, x) => s + x - FARE, 0), 0);
    coupons[i] = a / (i + 1);
    pass[i] = b / (i + 1);
  });
  return { prices, coupons, pass };
}
/** What both save on average, exactly. */
export const saved = (rho: number) => ({
  coupons: TRIPS * SPREAD * normPdf(0),
  pass: SPREAD * Math.sqrt(TRIPS + TRIPS * (TRIPS - 1) * rho) * normPdf(0),
});

/** Five yearly rates for the years 3 to 7, on a loan of ten million. */
export const LOAN = 10_000_000;
export const FIXED = [2, 3, 4, 5, 6];
export const MEAN = 0.0354;
export function market(steep: number) {
  const forward = [-0.0054, -0.0024, 0.0006, 0.0026, 0.0046].map((d) => MEAN + d * steep);
  let D = 0.94;
  const bonds = forward.map((F) => (D /= 1 + F));
  const annuity = bonds.reduce((s, x) => s + x, 0);
  return { forward, bonds, annuity, swapRate: forward.reduce((s, F, i) => s + F * bonds[i], 0) / annuity };
}
export type Market = ReturnType<typeof market>;
/** Prices of the five caplets and floorlets with moves in points. */
export function strip({ forward, bonds }: Market, K: number, move: number) {
  const price = (kind: "call" | "put") => forward.map((F, i) => LOAN * bachelier(F, K, FIXED[i], move, bonds[i], kind));
  const caplets = price("call");
  const floorlets = price("put");
  const sum = (x: number[]) => x.reduce((s, v) => s + v, 0);
  return { caplets, floorlets, cap: sum(caplets), floor: sum(floorlets) };
}

/** A floor at 0% for one year of interest on 100 million, known in two years. */
export const SIZE = 100_000_000;
export const WAIT = 2;
export const BOND = 0.95;
export const HIGH = 0.03;
export const LOW = -0.005;
export const level = (t: number) => HIGH + (LOW - HIGH) * t;
export const below = (F: number, move: number) => normCdf(-F / (move * Math.sqrt(WAIT)));
export const floorPoints = (F: number, move: number) => SIZE * bachelier(F, 0, WAIT, move, BOND, "put");
/** Rate plus shift is lognormal. The volatility makes a move near today's level as large as `move`. */
export function floorShifted(F: number, move: number, shift: number) {
  const f = F + shift;
  const s = (move / f) * Math.sqrt(WAIT);
  const d1 = Math.log(f / shift) / s + s / 2;
  return SIZE * BOND * (shift * normCdf(s - d1) - f * normCdf(-d1));
}
/** Densities of the rate in two years. */
export const bellAt = (x: number, F: number, move: number) => normPdf((x - F) / (move * Math.sqrt(WAIT))) / (move * Math.sqrt(WAIT));
export function percentAt(x: number, F: number, move: number, shift: number) {
  const f = F + shift;
  const y = x + shift;
  if (y <= 0 || f <= 0) return 0;
  const s = (move / f) * Math.sqrt(WAIT);
  return normPdf(Math.log(y / f) / s + s / 2) / (y * s);
}
