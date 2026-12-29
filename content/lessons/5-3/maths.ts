/** Calculations shared by the animations and the facts of lesson 5.3. */
import { normCdf } from "@/lib/quant/normal";

/** 100 coins: value and how many of them. */
export const COINS: [number, number][] = [
  [1, 40],
  [2, 30],
  [5, 20],
  [10, 10],
];
export const coinTotal = COINS.reduce((s, [v, n]) => s + v * n, 0);

/** The layers of the coins: from, to, and how many coins are worth more than "from". */
export function coinLayers(): { from: number; to: number; count: number }[] {
  return COINS.map(([to], i) => ({ from: i ? COINS[i - 1][0] : 0, to, count: COINS.slice(i).reduce((s, [, n]) => s + n, 0) }));
}

/** Functions on the line from 0 to 1, with values from 0 to 1. */
export const curves: Record<string, (x: number) => number> = {
  square: (x) => x * x,
  hills: (x) => 0.1 + (0.5 + 0.35 * x) * Math.sin(2 * Math.PI * x) ** 2,
};

const FINE = 7200; // divisible by every number of strips that the animation uses

/** What n cuts of the strip kind and n cuts of the layer kind know about the average height of f. */
export function sums(kind: string, n: number) {
  const w = 1 / n;
  if (kind === "wild") return { strips: { low: 0, high: 1 }, layers: { low: 0, high: 0 }, min: new Array<number>(n).fill(0), max: new Array<number>(n).fill(1) };
  const f = curves[kind];
  const y = Float64Array.from({ length: FINE + 1 }, (_, i) => f(i / FINE));
  const min: number[] = [];
  const max: number[] = [];
  for (let k = 0; k < n; k++) {
    let [lo, hi] = [Infinity, -Infinity];
    for (let i = Math.round((k * FINE) / n); i <= Math.round(((k + 1) * FINE) / n); i++) {
      lo = Math.min(lo, y[i]);
      hi = Math.max(hi, y[i]);
    }
    min.push(lo);
    max.push(hi);
  }
  // lengths[k]: length of the set where f is above level k/n
  const lengths = new Array<number>(n + 1).fill(0);
  for (let i = 0; i < FINE; i++) {
    const height = (y[i] + y[i + 1]) / 2;
    for (let k = 0; k * w < height; k++) lengths[k] += 1 / FINE;
  }
  return {
    strips: { low: min.reduce((s, v) => s + v * w, 0), high: max.reduce((s, v) => s + v * w, 0) },
    layers: { low: lengths.slice(1).reduce((s, v) => s + v * w, 0), high: lengths.slice(0, -1).reduce((s, v) => s + v * w, 0) },
    min,
    max,
  };
}

/** The exact average height. */
export function averageHeight(kind: string): number {
  if (kind === "wild") return 0;
  let s = 0;
  for (let i = 0; i < 20_000; i++) s += curves[kind]((i + 0.5) / 20_000);
  return s / 20_000;
}

/** Risk-neutral chance that a price that starts at 100 ends above s after one year, with a rate of 5%. */
export const RATE = 0.05;
export const above = (s: number, vol: number) => normCdf((Math.log(100 / s) + RATE - (vol * vol) / 2) / vol);

/** Town demand: power in MW and hours of the day. */
export const DEMAND: [number, number][] = [
  [2, 10],
  [3, 8],
  [5, 4],
  [8, 2],
];
/** Hours of the day with a demand above the level. */
export const hoursAbove = (level: number) => DEMAND.reduce((s, [mw, h]) => s + (mw > level ? h : 0), 0);
/** Daily cost with `base` MW from the steady plant and the rest from the peak engine. */
export function dayCost(base: number): number {
  let cost = 600 * base + 150 * (8 - base);
  for (const [mw, h] of DEMAND) cost += h * (10 * Math.min(mw, base) + 70 * Math.max(mw - base, 0));
  return cost;
}
