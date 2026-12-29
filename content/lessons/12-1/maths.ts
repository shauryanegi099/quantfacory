import { normCdf } from "@/lib/quant/normal";
import { blackScholes, greeks, type Contract } from "@/lib/quant/options";
import { createRng } from "@/lib/quant/rng";

/** The call of module 11. */
export const CALL: Contract = { S: 100, K: 100, T: 1, r: 0.05, sigma: 0.2 };

/** A made-up tax: nothing on the first 50,000 of a year, 40% on everything above. Money in thousands. */
export const LINE = 50;
const RATE = 40;
/** Spread of the income that is still open when the whole year lies ahead. It shrinks with the root of the time left. */
export const OPEN = 12;
export const MONTHS = 12;
/** What to put aside from the next 100 earned, if the forecast for the year is `forecast` and some months are left. */
export const putAside = (forecast: number, months: number) =>
  months > 1e-9 ? RATE * normCdf((forecast - LINE) / (OPEN * Math.sqrt(months / MONTHS))) : forecast > LINE ? RATE : forecast < LINE ? 0 : RATE / 2;

export const DAYS = 360;
/** One year of a forecast that is right on average: every day brings news of the same typical size. */
export function forecasts(start: number, seed: number): Float64Array {
  const rng = createRng(seed);
  const out = new Float64Array(DAYS + 1);
  out[0] = start;
  for (let i = 0; i < DAYS; i++) out[i + 1] = out[i] + (OPEN / Math.sqrt(DAYS)) * rng.normal();
  return out;
}

export const SHORTEST = 1 / 52;
export const deltaAt = (S: number, T: number, sigma: number, kind: "call" | "put" = "call") => greeks({ ...CALL, S, T, sigma, kind }).delta;
export const gammaAt = (S: number, T: number, sigma: number) => greeks({ ...CALL, S, T, sigma }).gamma;
export const priceAt = (S: number, T: number, sigma = 0.2, K = 100) => blackScholes({ ...CALL, S, K, T, sigma });

/** Two hedgers follow one share for a quarter of a year. */
export const NIGHTS = 63;
export const LOTS = 1000;
export interface Hedger {
  /** shares held after each evening's trade, the first one on day 0 */
  held: Float64Array;
  /** shares bought and sold so far, without the first purchase */
  traded: Float64Array;
}
const LIVES = { short: NIGHTS / 252, long: 1 };
export function twoHedgers(end: number, seed: number) {
  const rng = createRng(seed);
  const step = 0.2 / Math.sqrt(252);
  const walk = new Float64Array(NIGHTS + 1);
  for (let i = 0; i < NIGHTS; i++) walk[i + 1] = walk[i] + step * rng.normal();
  // Bend the path so that it ends where the reader wants it.
  const miss = Math.log(end / 100) - walk[NIGHTS];
  const S = walk.map((x, i) => 100 * Math.exp(x + (miss * i) / NIGHTS));
  const follow = (life: number): Hedger => {
    const held = new Float64Array(NIGHTS + 1);
    const traded = new Float64Array(NIGHTS + 1);
    for (let i = 0; i <= NIGHTS; i++) {
      const left = life - i / 252;
      held[i] = left > 1e-9 ? LOTS * deltaAt(S[i], left, 0.2) : held[i - 1];
      traded[i] = i ? traded[i - 1] + Math.abs(held[i] - held[i - 1]) : 0;
    }
    return { held, traded };
  };
  return { S, short: follow(LIVES.short), long: follow(LIVES.long) };
}
