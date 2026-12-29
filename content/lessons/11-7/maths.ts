import { exchangeOption } from "@/lib/quant/options";
import { createRng } from "@/lib/quant/rng";

/** Volatilities of A and B, their correlation, the interest rate. Both start at 100. */
export const [VA, VB, RHO, RATE] = [0.2, 0.3, 0.5, 0.05];
export const ratioVol = (rho: number, va = VA, vb = VB) => Math.sqrt(Math.max(va * va + vb * vb - 2 * rho * va * vb, 0));
export const swap = (rho: number, T = 1, va = VA, vb = VB) => exchangeOption(100, 100, T, va, vb, Math.min(rho, 0.99999));

export const [YEARS, TICKS] = [3, 60];
export type Unit = "money" | "B";
export type Weights = "money" | "B";

export interface Game {
  /** worth of A in the chosen unit, start 1: value[future][tick] */
  value: Float64Array[];
  /** weight of each future at the end, average about 1 */
  weight: Float64Array;
  /** weighted average at every tick */
  average: Float64Array;
}
/** Growth per year of the average of A in a unit, under the weights of a unit. */
export function trend(unit: Unit, weights: Weights, rho: number) {
  if (unit === "money") return weights === "money" ? 0 : rho * VA * VB;
  return weights === "money" ? VB * VB - rho * VA * VB : 0;
}
export function game(unit: Unit, weights: Weights, rho: number, seed: number, futures = 4000): Game {
  const rng = createRng(seed);
  const h = YEARS / TICKS;
  const [root, other] = [Math.sqrt(h), Math.sqrt(1 - rho * rho)];
  const average = new Float64Array(TICKS + 1);
  const weight = new Float64Array(futures);
  const value = Array.from({ length: futures }, (_, p) => {
    const path = new Float64Array(TICKS + 1).fill(1);
    let [a, b] = [0, 0];
    average[0] += 1 / futures;
    for (let i = 1; i <= TICKS; i++) {
      const z = rng.normal();
      // logs of A and B, discounted at the bank rate, under Q
      a += VA * root * z - 0.5 * VA * VA * h;
      b += VB * root * (rho * z + other * rng.normal()) - 0.5 * VB * VB * h;
      path[i] = Math.exp(unit === "money" ? a : a - b);
      average[i] += (path[i] * (weights === "money" ? 1 : Math.exp(b))) / futures;
    }
    weight[p] = weights === "money" ? 1 : Math.exp(b);
    return path;
  });
  return { value, weight, average };
}

export const SHOWN = 1000;
/** Payments of the right to swap in many futures, counted in money and in shares of B. */
export function count(r: number, rho: number, seed: number) {
  const rng = createRng(seed);
  const other = Math.sqrt(1 - rho * rho);
  const ends = (unit: Unit) => {
    const [ga, gb] = unit === "money" ? [r, r] : [r + rho * VA * VB, r + VB * VB];
    const [A, B, running] = [new Float64Array(SHOWN), new Float64Array(SHOWN), new Float64Array(SHOWN)];
    let sum = 0;
    for (let i = 0; i < SHOWN; i++) {
      const z = rng.normal();
      A[i] = 100 * Math.exp(ga - 0.5 * VA * VA + VA * z);
      B[i] = 100 * Math.exp(gb - 0.5 * VB * VB + VB * (rho * z + other * rng.normal()));
      const pays = Math.max(A[i] - B[i], 0);
      sum += unit === "money" ? Math.exp(-r) * pays : (100 * pays) / B[i];
      running[i] = sum / (i + 1);
    }
    return { A, B, running };
  };
  return { money: ends("money"), shares: ends("B") };
}
