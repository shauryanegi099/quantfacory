import { normCdf } from "@/lib/quant/normal";
import type { Rng } from "@/lib/quant/rng";

/** The camping stove: degrees per minute on average, and how unevenly it heats. */
export const HEAT = { start: 20, goal: 100, speed: 10, noise: 5 };

/** Chance that the water, `gap` degrees below boiling, gets there within `h` minutes. */
export function boilsWithin(gap: number, h = 1, { speed, noise } = HEAT): number {
  if (gap <= 0) return 1;
  const s = noise * Math.sqrt(h);
  return normCdf((speed * h - gap) / s) + Math.exp((2 * speed * gap) / noise ** 2) * normCdf((-gap - speed * h) / s);
}

/** Chance that a candle goes out within `h` minutes, if gusts come at a steady rate. */
export const outWithin = (rate: number, h = 1) => 1 - Math.exp(-rate * h);

/** Times of events that come at a steady rate, up to `end`. */
export function events(rng: Rng, rate: number, end: number): number[] {
  const times: number[] = [];
  for (let t = -Math.log(1 - rng.uniform()) / rate; t < end; t -= Math.log(1 - rng.uniform()) / rate) times.push(t);
  return times;
}

export type Rule = "always" | "after" | "instant";
/** Minutes of cover that the rule "after" takes when a gust comes. */
export const COVER = 5;

/** Stretches (from, to] with cover. */
export function covered(rule: Rule, gusts: number[], end: number): [number, number][] {
  if (rule === "always") return [[0, end]];
  if (rule === "instant") return gusts.map((g) => [g, g]);
  const spans: [number, number][] = [];
  for (const g of gusts) {
    const last = spans[spans.length - 1];
    if (last && g <= last[1]) last[1] = Math.min(end, g + COVER);
    else spans.push([g, Math.min(end, g + COVER)]);
  }
  return spans;
}

/** Gain by each time on the grid: 1 for every covered gust, minus `price` for every minute of cover. */
export function gains(rule: Rule, gusts: number[], grid: ArrayLike<number>, price: number): Float64Array {
  const spans = covered(rule, gusts, grid[grid.length - 1]);
  const paid = gusts.filter((g) => (rule === "instant" ? true : spans.some(([a, b]) => g > a && g <= b)));
  const out = new Float64Array(grid.length);
  let count = 0;
  let k = 0;
  let before = 0; // length of the spans that are over
  for (let i = 0; i < grid.length; i++) {
    const t = grid[i];
    while (count < paid.length && paid[count] <= t) count++;
    while (k < spans.length && spans[k][1] <= t) {
      before += spans[k][1] - spans[k][0];
      k++;
    }
    const open = k < spans.length && spans[k][0] < t ? t - spans[k][0] : 0;
    out[i] = count - price * (before + open);
  }
  return out;
}

/** Protection on a loan of 100: events per year, payment, price per year. */
export const LOAN = { rate: 0.03, pays: 60, price: 1.8, years: 5 };
/** Seller's average loss to a buyer who sees the event coming a time ~ mean `m` ahead, with a waiting period. */
export const informedLoss = (wait: number, m: number, { pays, price } = LOAN) => pays * Math.exp(-wait / m) - price * m;
