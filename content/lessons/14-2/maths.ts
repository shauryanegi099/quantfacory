import { normPdf } from "@/lib/quant/normal";
import { black76, impliedVol76, type Kind } from "@/lib/quant/options";

export const F = 25_000;
export const TICK = 0.05;
export const VOL = 0.13;
const RATE = 0.065;
export const discount = (days: number) => Math.exp((-RATE * days) / 365);

/** Fair price of the put a share `below` under the forward (0.06 is 6%). */
export const putPrice = (below: number, days: number, vol: number) => black76(F, F * (1 - below), days / 365, vol, discount(days), "put");

/** Change of the price for one point of volatility: D F sqrt(T) phi(d1) / 100. */
export function perPoint(below: number, days: number, vol: number): number {
  const s = vol * Math.sqrt(days / 365);
  return (discount(days) * F * Math.sqrt(days / 365) * normPdf(-Math.log(1 - below) / s + s / 2)) / 100;
}

/** The quote on the screen, and all volatilities whose price would be shown as this quote. */
export function fits(below: number, days: number, vol: number) {
  const fair = putPrice(below, days, vol);
  const quote = Math.round(fair / TICK) * TICK;
  const at = (p: number) => impliedVol76(p, F, F * (1 - below), days / 365, discount(days), "put");
  return { fair, quote, low: quote < TICK / 2 ? 0 : at(quote - TICK / 2), high: at(quote + TICK / 2) };
}

/** Volatility read from a price with a forward that is off by `error`, in percent. NaN if there is none. */
export function withWrongForward(kind: Kind, below: number, days: number, error: number): number {
  const K = F * (1 - below);
  const T = days / 365;
  return 100 * impliedVol76(black76(F, K, T, VOL, discount(days), kind), F + error, K, T, discount(days), kind);
}

/** One year, forward 100, discount factor 0.95: a sheet of five call quotes. */
export const SHEET = { F: 100, D: 0.95 };
export const QUOTES = [
  { K: 60, price: 97.5, name: "60" },
  { K: 80, price: 24, name: "80" },
  { K: 90, price: 6.5, name: "90" },
  { K: 105, price: 9, name: "105" },
  { K: 130, price: 2.5, name: "130" },
];
export const floor = (K: number) => SHEET.D * Math.max(SHEET.F - K, 0);
export const CAP = SHEET.D * SHEET.F;
export const sheetVol = (K: number, price: number, T: number) => impliedVol76(price, SHEET.F, K, T, SHEET.D, "call");

export type Outcome = "found" | "thrown out" | "creeping";
/** Follow the slope from a fixed start, with nothing to stop it. The number of steps it needed, and how it ended. */
export function chase(k: number, days: number, start: number, limit = 30): { outcome: Outcome; steps: number; trail: number[] } {
  const root = Math.sqrt(days / 365);
  const kind = k < 0 ? "put" : "call";
  const value = (vol: number) => black76(F, F * Math.exp(k), days / 365, vol, 1, kind);
  const target = value(VOL);
  const trail = [start];
  let x = start;
  for (let i = 1; i <= limit; i++) {
    const slope = F * root * normPdf(-k / (x * root) + (x * root) / 2);
    x -= (value(x) - target) / slope;
    trail.push(Number.isFinite(x) ? Math.max(Math.min(x, 10), -10) : 10);
    if (!(x > 0 && x < 10)) return { outcome: "thrown out", steps: i, trail };
    if (Math.abs(x - VOL) < 1e-4) return { outcome: "found", steps: i, trail };
  }
  return { outcome: "creeping", steps: limit, trail };
}
