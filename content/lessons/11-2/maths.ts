import { blackScholes, greeks, type Contract } from "@/lib/quant/options";
import { createRng } from "@/lib/quant/rng";
import { CALL } from "../11-1/maths";

/** Two kinds of power plant. Income in millions a year, r in units of 100 mm of rain above the normal year. */
export const PLANTS = { hydro: 1.4, hydroRain: 0.3, gas: 0.2, gasRain: -0.1, gasPrice: 3, bank: 0.05 };
export const RAIN_YEARS = 20;
export function rain(seed: number, shift: number): Float64Array {
  const rng = createRng(seed);
  return Float64Array.from({ length: RAIN_YEARS }, () => shift + 1.6 * rng.normal());
}
export const income = (rainfall: number, plants: number) => PLANTS.hydro + plants * PLANTS.gas + (PLANTS.hydroRain + plants * PLANTS.gasRain) * rainfall;

const still = (c: Contract, S: number, left: number) => (left > 1e-9 ? blackScholes({ ...c, S, T: left }) : Math.max(S - c.K, 0));

export interface Day {
  /** price at the start and the relative move */
  S: number;
  move: number;
  /** gamma at the start */
  gamma: number;
  /** what the move adds, and what the passing of time costs, for a buyer who is hedged for this step */
  bend: number;
  clock: number;
}

/**
 * Buyer of the call who is short delta shares, adjusted `steps` times in the year. The price is that of a 20% volatility,
 * the share really moves with `real`. Every step is split into what happens if the price stands still and what its move adds.
 */
export function hedgedBuyer(steps: number, real: number, seed: number): Day[] {
  const rng = createRng(seed);
  const dt = CALL.T / steps;
  // The same normal draws, cut finer: draw the finest path once and add up.
  const finest = 1008;
  const each = finest / steps;
  let S = CALL.S;
  return Array.from({ length: steps }, (_, i) => {
    let z = 0;
    for (let k = 0; k < each; k++) z += rng.normal();
    const left = CALL.T - i * dt;
    const g = greeks({ ...CALL, S, T: left });
    const v = blackScholes({ ...CALL, S, T: left });
    const next = S * Math.exp((CALL.r - real ** 2 / 2) * dt + real * Math.sqrt(1 / finest) * z);
    const same = still(CALL, S, left - dt);
    const day = {
      S,
      move: next / S - 1,
      gamma: g.gamma,
      bend: still(CALL, next, left - dt) - same - g.delta * (next - S),
      clock: v - same - (g.delta * S - v) * (Math.exp(CALL.r * dt) - 1),
    };
    S = next;
    return day;
  });
}

/** What all swaps together need from outside: the price of the shares bought, less what the bank account pays. */
export const fromOutside = (rows: ReturnType<typeof runCopy>["rows"]) =>
  rows.reduce((sum, { S, before, after }) => sum + (after.shares - before.shares) * S + (after.bank - before.bank), 0);

/** A year in which the seller of the call runs the copy and adjusts it `steps` times. */
export function runCopy(steps: number, seed: number) {
  const rng = createRng(seed);
  const finest = 252;
  const each = finest / steps;
  const fine = new Float64Array(finest + 1);
  fine[0] = CALL.S;
  for (let i = 0; i < finest; i++) fine[i + 1] = fine[i] * Math.exp((0.08 - CALL.sigma ** 2 / 2) / finest + (CALL.sigma / Math.sqrt(finest)) * rng.normal());
  const dt = CALL.T / steps;
  let bank = blackScholes(CALL);
  let shares = 0;
  const rows = Array.from({ length: steps + 1 }, (_, i) => {
    const S = fine[i * each];
    if (i) bank *= Math.exp(CALL.r * dt);
    const before = { shares, bank };
    if (i < steps) {
      const next = greeks({ ...CALL, S, T: CALL.T - i * dt }).delta;
      bank -= (next - shares) * S;
      shares = next;
    }
    return { S, before, after: { shares, bank } };
  });
  const option = Float64Array.from(fine, (S, i) => still(CALL, S, CALL.T - i / finest));
  const copy = Float64Array.from(fine, (S, i) => {
    const k = Math.min(Math.floor(i / each), steps - 1);
    const { shares: held, bank: owed } = rows[k].after;
    return held * S + owed * Math.exp(CALL.r * (i / finest - k * dt));
  });
  return { fine, rows, option, copy };
}
