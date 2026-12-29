import { createRng } from "@/lib/quant/rng";

/** Ten in a hundred of the mugs that are left go missing each month. */
export const AREA = -12 * Math.log(0.9);
export const MUGS = 100;
export const MONTHS = 12;

export type Shape = "constant" | "falling" | "rising";

/** Three hazard rates per month with the same area over twelve months. */
export function hazard(shape: Shape, t: number): number {
  const level = AREA / MONTHS;
  if (shape === "constant") return level;
  return 2 * level * (shape === "rising" ? t / MONTHS : 1 - t / MONTHS);
}

/** The area under the hazard rate from 0 to t. */
export function area(shape: Shape, t: number): number {
  const x = t / MONTHS;
  if (shape === "constant") return AREA * x;
  return AREA * (shape === "rising" ? x * x : 2 * x - x * x);
}

/** The time at which the area reaches e, or Infinity if that does not happen within the year. */
export function whenArea(shape: Shape, e: number): number {
  const y = e / AREA;
  if (y > 1) return Infinity;
  if (shape === "constant") return MONTHS * y;
  return MONTHS * (shape === "rising" ? Math.sqrt(y) : 1 - Math.sqrt(1 - y));
}

/** Shocks arrive at a fixed rate a year. A shock at time t is deadly with probability deadly(t). */
export const SHOCKS = 0.4;
export const HORIZON = 10;
export type Kind = "steady" | "young";
export const firmHazard = (kind: Kind, t: number) => (kind === "steady" ? 0.1 : 0.03 + 0.27 * Math.exp(-t / 1.5));
export const firmArea = (kind: Kind, t: number) => (kind === "steady" ? 0.1 * t : 0.03 * t + 0.27 * 1.5 * (1 - Math.exp(-t / 1.5)));

export interface Firm {
  shocks: number[];
  /** place of the deadly shock in the list, or -1 */
  deadly: number;
}

export function firms(kind: Kind, n: number, seed: number): Firm[] {
  const rng = createRng(seed);
  return Array.from({ length: n }, () => {
    const shocks: number[] = [];
    let deadly = -1;
    let t = 0;
    for (;;) {
      t += -Math.log(rng.uniform()) / SHOCKS;
      if (t > HORIZON) break;
      const kills = rng.uniform() < firmHazard(kind, t) / SHOCKS;
      if (deadly < 0) {
        shocks.push(t);
        if (kills) deadly = shocks.length - 1;
      }
    }
    return { shocks, deadly };
  });
}

/** Bonds in good and bad years. */
export const BONDS = 1000;
export const YEARS = 30;
export const LGD = 0.6;
export const GOOD = 0.001;
export const BAD = 0.041;
export const BAD_SHARE = 0.1;
export const REAL = (1 - BAD_SHARE) * GOOD + BAD_SHARE * BAD;

/** Loss of each year on 1,000 bonds of 1 each. */
export function losses(share: number, seed: number): { loss: Float64Array; bad: boolean[] } {
  const rng = createRng(seed);
  const bad: boolean[] = [];
  const loss = Float64Array.from({ length: YEARS }, () => {
    const isBad = rng.uniform() < share;
    bad.push(isBad);
    let failed = 0;
    for (let i = 0; i < BONDS; i++) if (rng.uniform() < (isBad ? BAD : GOOD)) failed++;
    return failed * LGD;
  });
  return { loss, bad };
}

/** Credit spread of a zero-coupon bond that pays the share R at T after a default. */
export const bondSpread = (lambda: number, R: number, T: number) => -Math.log(R + (1 - R) * Math.exp(-lambda * T)) / T;
