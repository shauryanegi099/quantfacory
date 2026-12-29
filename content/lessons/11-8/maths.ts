import { impliedVol76, blackScholes, black76, greeks, type Contract } from "@/lib/quant/options";
import { merton76 } from "@/lib/quant/jumps";
import { createRng } from "@/lib/quant/rng";
import { CALL, CRASH, QUIET } from "../11-1/maths";

export { CALL, CRASH, QUIET };

/** Standard air (Wikipedia, Barometric formula): 1013.25 hPa and 288.15 K at the sea, 6.5 K colder per km. */
const STANDARD = { sea: 1013.25, warm: 288.15 };
const LAPSE = 0.0065;
const POWER = 5.25588;
export interface Air {
  /** pressure at the sea, hPa */
  sea: number;
  /** temperature at the sea, K */
  warm: number;
}
/** Pressure at a height, and the height of a pressure, in air that cools steadily on the way up. */
export const pressureAt = (h: number, { sea, warm }: Air) => sea * (1 - (LAPSE * h) / warm) ** POWER;
export const heightOf = (p: number, { sea, warm }: Air) => (warm / LAPSE) * (1 - (p / sea) ** (1 / POWER));
/** Where a plane really is when its instrument, set for standard air, shows `shown` metres. */
export const realHeight = (shown: number, air: Air) => heightOf(pressureAt(shown, STANDARD), air);
/** Air along the route: standard at the start, cold and low at the end. `x` runs from 0 to 1. */
export const airAt = (x: number, seaTemperature: number): Air => ({ sea: 1013.25 - 23.25 * x, warm: 288.15 + (seaTemperature - 15) * x });
export const PEAK = { at: 0.86, height: 2700, wide: 0.12 };
export const ground = (x: number) => Math.max(1100, 1300 + 150 * Math.sin(5 * x + 1), PEAK.height - (Math.abs(x - PEAK.at) / PEAK.wide) * 1500);

export type Fault = "one" | "volatility" | "interest" | "all";
const DAYS = 252;
export const JUMP_DAY = 126;
/** Calm and wild times inside one year. Their long-run average variance is 0.04. */
export const TIMES = { calm: 0.7 * 0.2, wild: 1.5 * 0.2, toWild: 1 / 100, toCalm: 1 / 41 };

export interface Ledger {
  price: Float64Array;
  wild: boolean[];
  jumps: { day: number; from: number; to: number }[];
  /** the seller's account less the model value of the option, in today's money */
  account: Float64Array;
  /** the lines of the ledger, each added up from the first day */
  volatility: Float64Array;
  jump: Float64Array;
  interest: Float64Array;
}

/** What a jump from `a` to `b` costs somebody who has sold the option and holds its delta. */
export function jumpGap(a: number, b: number, left: number): number {
  const at = (S: number) => blackScholes({ ...CALL, S, T: left });
  return at(b) - at(a) - greeks({ ...CALL, S: a, T: left }).delta * (b - a);
}

/** One seller of the call of module 11, who holds the delta of the formula and adjusts it once a day. */
export function oneYear(fault: Fault, seed: number): Ledger {
  const rng = createRng(seed);
  const dt = 1 / DAYS;
  const { K, r } = CALL;
  const sigma = CALL.sigma;
  const all = fault === "all";
  const lines = () => new Float64Array(DAYS + 1);
  const out: Ledger = { price: lines(), wild: [], jumps: [], account: lines(), volatility: lines(), jump: lines(), interest: lines() };
  let s = CALL.S;
  let bank = 1;
  let rate = r;
  let wild = false;
  let cash = blackScholes(CALL);
  let held = 0;
  const push = all ? CRASH.rate * (Math.exp(CRASH.mean + CRASH.sd ** 2 / 2) - 1) : 0;
  out.price[0] = s;
  for (let day = 0; day < DAYS; day++) {
    const c: Contract = { ...CALL, S: s, T: 1 - day * dt };
    const g = greeks(c);
    cash -= (g.delta - held) * s;
    held = g.delta;
    // The draws do not depend on the fault, so that one seed gives the same luck in every world.
    const [z, turn, hit, size, tilt] = [rng.normal(), rng.uniform(), rng.uniform(), rng.normal(), rng.normal()];
    let real: number = sigma;
    if (fault === "volatility" || all) {
      real = (wild ? TIMES.wild : TIMES.calm) * (all ? QUIET / 0.2 : 1);
      out.wild.push(wild);
      if (turn < (wild ? TIMES.toCalm : TIMES.toWild)) wild = !wild;
    } else out.wild.push(false);
    out.volatility[day + 1] = out.volatility[day] + (0.5 * s * s * g.gamma * (sigma ** 2 - real ** 2) * dt) / bank;
    out.interest[day + 1] = out.interest[day] + ((rate - r) * (blackScholes(c) - s * g.delta) * dt) / bank;
    out.jump[day + 1] = out.jump[day];
    s *= Math.exp((0.08 - push - real ** 2 / 2) * dt + real * Math.sqrt(dt) * z);
    cash *= Math.exp(rate * dt);
    bank *= Math.exp(rate * dt);
    const left = 1 - (day + 1) * dt;
    const jump = fault === "one" ? (day + 1 === JUMP_DAY ? Math.log(1.1) : 0) : all && hit < CRASH.rate * dt && left > 0 ? CRASH.mean + CRASH.sd * size : 0;
    if (jump) {
      const to = s * Math.exp(jump);
      out.jump[day + 1] -= jumpGap(s, to, left) / bank;
      out.jumps.push({ day: day + 1, from: s, to });
      s = to;
    }
    if (fault === "interest" || all) rate += 0.01 * Math.sqrt(dt) * tilt;
    out.price[day + 1] = s;
    const owed = left > 1e-9 ? blackScholes({ ...CALL, S: s, T: left }) : Math.max(s - K, 0);
    out.account[day + 1] = (cash + held * s - owed) / bank;
  }
  return out;
}

/** One month of options in a market with the crashes of lesson 11.1. The formula knows one volatility. */
export const MONTH = 1 / 12;
export const STRIKES = [82, 85, 88, 90, 92, 94, 96, 98, 100, 102, 104, 106, 108];
const F = CALL.S * Math.exp(CALL.r * MONTH);
const D = Math.exp(-CALL.r * MONTH);
const side = (K: number) => (K < F ? "put" : "call");
export const marketPrice = (K: number) => merton76(F, K, MONTH, D, side(K), { sigma: QUIET, jumpRate: CRASH.rate, jumpMean: CRASH.mean, jumpStd: CRASH.sd });
export const formulaPrice = (K: number, sigma: number) => black76(F, K, MONTH, sigma, D, side(K));
export const quoteOf = (K: number) => impliedVol76(marketPrice(K), F, K, MONTH, D, side(K));

/** A price on Monday and one on Thursday, and the volatility that each contains. Three months, strike 100. */
export const threeMonths = (S: number, sigma: number, days: number) => blackScholes({ S, K: 100, T: 0.25 - days / 365, r: 0.05, sigma });
