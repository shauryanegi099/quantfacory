import { normInv, normPdf } from "@/lib/quant/normal";
import { black76, impliedVol76 } from "@/lib/quant/options";

/** Dollars for one euro, and the two interest rates (continuous). */
export const SPOT = 1.1;
export const USD = 0.04;
export const EUR = 0.02;
export const T = 0.25;

export const forward = (years: number) => SPOT * Math.exp((USD - EUR) * years);

/** The strike whose forward delta has this size, for a call (1) or a put (−1). */
export const strikeAt = (delta: number, vol: number, years: number, side: 1 | -1) => forward(years) * Math.exp(-side * normInv(delta) * vol * Math.sqrt(years) + (vol * vol * years) / 2);

export interface Quotes {
  atm: number;
  rr: number;
  bf: number;
}
export const EXAMPLE: Quotes = { atm: 0.08, rr: -0.012, bf: 0.0025 };

export interface Three {
  strikes: [number, number, number];
  vols: [number, number, number];
}

/** Strikes and volatilities of the 25-delta put, the middle and the 25-delta call. */
export function three({ atm, rr, bf }: Quotes, years = T): Three {
  const put = atm + bf - rr / 2;
  const call = atm + bf + rr / 2;
  return { strikes: [strikeAt(0.25, put, years, -1), forward(years) * Math.exp((atm * atm * years) / 2), strikeAt(0.25, call, years, 1)], vols: [put, atm, call] };
}

/** How many of the three options match the vega, vanna and volga of the option with strike k. */
export function amounts(k: number, { strikes, vols }: Three, years = T): [number, number, number] {
  const atm = vols[1];
  const d1 = (x: number) => (Math.log(forward(years) / x) + (atm * atm * years) / 2) / (atm * Math.sqrt(years));
  const [a, b, c] = strikes.map(Math.log);
  const y = Math.log(k);
  const share = [((b - y) * (c - y)) / ((b - a) * (c - a)), ((y - a) * (c - y)) / ((b - a) * (c - b)), ((y - a) * (y - b)) / ((c - a) * (c - b))];
  return share.map((s, i) => (s * normPdf(d1(k))) / normPdf(d1(strikes[i]))) as [number, number, number];
}

/** Vanna-volga price in dollars for one euro. */
export function vannaVolga(k: number, t: Three, kind: "call" | "put", years = T): number {
  const f = forward(years);
  const D = Math.exp(-USD * years);
  const x = amounts(k, t, years);
  let value = black76(f, k, years, t.vols[1], D, kind);
  for (let i = 0; i < 3; i++) value += x[i] * (black76(f, t.strikes[i], years, t.vols[i], D, "call") - black76(f, t.strikes[i], years, t.vols[1], D, "call"));
  return value;
}

export const flat = (k: number, atm: number, kind: "call" | "put", years = T) => black76(forward(years), k, years, atm, Math.exp(-USD * years), kind);

/** The volatility that a vanna-volga price stands for. */
export function volAt(k: number, t: Three, years = T): number {
  const kind = k < forward(years) ? "put" : "call";
  return impliedVol76(vannaVolga(k, t, kind, years), forward(years), k, years, Math.exp(-USD * years), kind);
}

/** The density of the end rate that the prices contain: their bend in the strike (lesson 14.5). */
export function density(k: number, t: Three, years = T): number {
  const h = 0.0005;
  return (Math.exp(USD * years) * (vannaVolga(k - h, t, "call", years) - 2 * vannaVolga(k, t, "call", years) + vannaVolga(k + h, t, "call", years))) / (h * h);
}
