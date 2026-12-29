/** Shares that pay dividends, an index, and money in two currencies, for lesson 9.3. Used by the animations and by facts.ts. */
import { createRng } from "@/lib/quant/rng";

/** Shares held after n payments, starting with 1. Each payment is a part of the price just before it, and buys more shares. */
export const sharesAfter = (part: number, n: number) => 1 / (1 - part) ** n;

export interface Harvest {
  /** in years. After each payment date there is a second point a moment later, when the payment has gone out */
  time: Float64Array;
  price: Float64Array;
  shares: Float64Array;
}
/** One share whose price wanders. Payments come in the middle of each year. */
export function harvest(years: number, part: number, seed: number): Harvest {
  const rng = createRng(seed);
  const per = years <= 2 ? 120 : 12;
  const dt = 1 / per;
  const time: number[] = [0];
  const price: number[] = [100];
  const shares: number[] = [100];
  let whole = 100;
  let paid = 0;
  const push = (t: number) => {
    time.push(t);
    price.push(whole * (1 - part) ** paid);
    shares.push(100 * sharesAfter(part, paid));
  };
  for (let i = 1; i <= years * per; i++) {
    whole *= Math.exp((0.07 - 0.5 * 0.17 ** 2) * dt + 0.17 * Math.sqrt(dt) * rng.normal());
    push(i * dt);
    if (i % per === per / 2) {
      paid++;
      push((i + 0.25) * dt);
    }
  }
  return { time: Float64Array.from(time), price: Float64Array.from(price), shares: Float64Array.from(shares) };
}

export interface Company {
  name: string;
  /** in millions */
  shares: number;
  price: number;
  /** what the price does today */
  move: number;
}
export const COMPANIES: Company[] = [
  { name: "A", shares: 900, price: 200, move: -0.04 },
  { name: "B", shares: 500, price: 140, move: 0.01 },
  { name: "C", shares: 1000, price: 60, move: 0.02 },
  { name: "D", shares: 2000, price: 20, move: 0.01 },
  { name: "E", shares: 100, price: 300, move: 0.03 },
  { name: "F", shares: 40, price: 500, move: 0.02 },
];
export type Rule = "size" | "equal" | "price";
export function weights(rule: Rule): number[] {
  const raw = COMPANIES.map((c) => (rule === "size" ? c.shares * c.price : rule === "price" ? c.price : 1));
  const all = raw.reduce((s, v) => s + v, 0);
  return raw.map((v) => v / all);
}
export const indexMove = (w: number[], moves: number[]) => w.reduce((s, v, i) => s + v * moves[i], 0);

export interface Abroad {
  time: Float64Array;
  share: Float64Array;
  rate: Float64Array;
}
/** Paths of a foreign share and of the exchange rate that end at chosen moves. The way there wobbles at random. */
export function abroad(shareMove: number, rateMove: number, seed: number, n = 120): Abroad {
  const rng = createRng(seed);
  const walk = (move: number, size: number) => {
    const w = [0];
    for (let i = 1; i <= n; i++) w.push(w[i - 1] + rng.normal() / Math.sqrt(n));
    return Float64Array.from(w, (v, i) => Math.exp((i / n) * Math.log(1 + move) + size * (v - (i / n) * w[n])));
  };
  return { time: Float64Array.from({ length: n + 1 }, (_, i) => i / n), share: walk(shareMove, 0.09), rate: walk(rateMove, 0.07) };
}
