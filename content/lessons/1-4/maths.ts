import { createRng } from "@/lib/quant/rng";
import { mean, std } from "@/lib/quant/stats";

export const YEAR = 252;
export const VOL = 0.2;
/** The row with the wrong price, and what it should say */
export const ROW = 126;
export const RIGHT = 104;

const luck = (n: number, seed: number) => {
  const rng = createRng(seed);
  const z = Float64Array.from({ length: n }, () => rng.normal());
  const [m, s] = [mean(z), std(z)];
  return z.map((v) => (v - m) / s);
};

/** A year of log returns whose measured volatility is exactly 20%. */
const clean = luck(YEAR, 187).map((z) => (VOL / Math.sqrt(YEAR)) * z);

const pricesOf = (r: Float64Array) => {
  const level = new Float64Array(r.length + 1);
  for (let i = 0; i < r.length; i++) level[i + 1] = level[i] + r[i];
  return level.map((v) => RIGHT * Math.exp(v - level[ROW]));
};

export interface File {
  price: Float64Array;
  returns: Float64Array;
  /** volatility measured from the rows up to each row, from row 20 on */
  running: Float64Array;
  vol: number;
  total: number;
}

const TWICE = Array.from({ length: 10 }, (_, k) => 15 + 24 * k);
const MISSING = Array.from({ length: 10 }, (_, k) => 27 + 23 * k);

export function file(kind: string, typed: number): File {
  let price = pricesOf(clean);
  if (kind === "typo") price[ROW] = typed;
  if (kind === "jump") price = price.map((p, i) => (i >= ROW ? (p * typed) / RIGHT : p));
  if (kind === "rows") price = Float64Array.from([...price].flatMap((p, i) => (MISSING.includes(i) ? [] : TWICE.includes(i) ? [p, p] : [p])));
  const returns = Float64Array.from({ length: price.length - 1 }, (_, i) => Math.log(price[i + 1] / price[i]));
  const running = Float64Array.from({ length: returns.length + 1 }, (_, i) => std(returns.subarray(0, Math.max(i, 20))) * Math.sqrt(YEAR));
  return { price, returns, running, vol: running[returns.length], total: returns.reduce((a, b) => a + b, 0) };
}

/** What the theorem says the volatility becomes, when the rest of the year is typical. */
export const volWithTypo = (typed: number, n = YEAR, vol = VOL) => Math.sqrt(vol ** 2 + (YEAR * 2 * Math.log(typed / RIGHT) ** 2) / (n - 1));

export function correlation(x: ArrayLike<number>, y: ArrayLike<number>) {
  const [mx, my] = [mean(x), mean(y)];
  let [sxy, sxx, syy] = [0, 0, 0];
  for (let i = 0; i < x.length; i++) {
    sxy += (x[i] - mx) * (y[i] - my);
    sxx += (x[i] - mx) ** 2;
    syy += (y[i] - my) ** 2;
  }
  return sxy / Math.sqrt(sxx * syy);
}

export const DAYS = 250;
export const RHO = 0.8;

export interface Pairs {
  a: Float64Array;
  b: Float64Array;
  dayA: number[];
  dayB: number[];
  /** rows at the start in which both files speak of the same day */
  aligned: number;
}

/** Two years of returns. File B has no price for day `gap`, so one of its returns covers two days. */
export function twoFiles(gap: number, byDate: boolean, seed: number): Pairs {
  const rng = createRng(seed);
  const a = new Float64Array(DAYS);
  const b = new Float64Array(DAYS);
  for (let i = 0; i < DAYS; i++) {
    const shared = rng.normal();
    a[i] = 0.01 * (Math.sqrt(RHO) * shared + Math.sqrt(1 - RHO) * rng.normal());
    b[i] = 0.01 * (Math.sqrt(RHO) * shared + Math.sqrt(1 - RHO) * rng.normal());
  }
  const merged = (r: Float64Array) => Float64Array.from({ length: DAYS - 1 }, (_, i) => (i < gap - 1 ? r[i] : i === gap - 1 ? r[i] + r[i + 1] : r[i + 1]));
  const later = Array.from({ length: DAYS - 1 }, (_, i) => (i < gap - 1 ? i + 1 : i + 2));
  const plain = Array.from({ length: DAYS - 1 }, (_, i) => i + 1);
  return byDate ? { a: merged(a), b: merged(b), dayA: later, dayB: later, aligned: DAYS - 1 } : { a: a.slice(0, DAYS - 1), b: merged(b), dayA: plain, dayB: later, aligned: gap - 1 };
}
