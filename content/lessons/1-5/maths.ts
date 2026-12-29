import { normCdf, normInv, normPdf } from "@/lib/quant/normal";
import { createRng, type Rng } from "@/lib/quant/rng";

/** Position of the i-th of n sorted values, i from 1 */
export const place = (i: number, n: number) => (i - 0.5) / n;

/** Student t with 4 degrees of freedom, divided by √2 so that its standard deviation is 1 */
const ROOT2 = Math.SQRT2;
export const fatCdf = (x: number) => {
  const t = x * ROOT2;
  const s = 1 + (t * t) / 4;
  return 0.5 + (3 / 8) * (t / Math.sqrt(s)) * (1 - (t * t) / (12 * s));
};
export function fatInv(p: number) {
  let [a, b] = [-60, 60];
  for (let k = 0; k < 80; k++) {
    const m = (a + b) / 2;
    if (fatCdf(m) < p) a = m;
    else b = m;
  }
  return (a + b) / 2;
}
export const fatDraw = (rng: Rng) => rng.normal() / Math.sqrt(-Math.log(rng.uniform()) - Math.log(rng.uniform()));

export const KINDS = {
  bell: (g: Rng) => g.normal(),
  wide: (g: Rng) => 2 * g.normal(),
  fat: fatDraw,
  skew: (g: Rng) => -Math.log(g.uniform()) - 1,
};
export type Kind = keyof typeof KINDS;

export function sample(kind: Kind, n: number, seed: number) {
  const rng = createRng(seed);
  return Float64Array.from({ length: n }, () => KINDS[kind](rng));
}
export const sorted = (x: Float64Array) => Float64Array.from(x).sort();
export const partners = (n: number) => Float64Array.from({ length: n }, (_, i) => normInv(place(i + 1, n)));

/** ∫ f² for the standard normal */
const ENERGY = 1 / (2 * Math.sqrt(Math.PI));

/** Average squared distance between a histogram of n normal draws and the true curve, for bars of width h: exact, in two parts. */
export function expectedError(h: number, n: number) {
  let [blur, luck] = [ENERGY, 0];
  const last = Math.ceil(8 / h);
  for (let k = 0; k < last; k++) {
    const p = normCdf((k + 1) * h) - normCdf(k * h);
    blur -= (2 * p * p) / h;
    luck += (2 * p * (1 - p)) / (n * h);
  }
  return { blur: Math.max(blur, 1e-9), luck };
}

/** The number of bars from −4 to 4 with the smallest expected error */
export function bestBars(n: number) {
  let [best, low] = [2, Infinity];
  for (let b = 2; b <= 400; b += 0.1) {
    const e = expectedError(8 / b, n);
    if (e.blur + e.luck < low) [best, low] = [b, e.blur + e.luck];
  }
  return best;
}
export const scott = (n: number, sd = 1) => (24 * Math.sqrt(Math.PI)) ** (1 / 3) * sd * n ** (-1 / 3);

/** Heights of the bars of width h with an edge at 0, from −4 to 4, and the squared distance to the true curve */
export function bars(x: Float64Array, h: number) {
  const half = Math.ceil(5 / h);
  const count = new Float64Array(2 * half);
  let outside = 0;
  for (const v of x) {
    const k = Math.floor(v / h) + half;
    if (k >= 0 && k < count.length) count[k]++;
    else outside++;
  }
  const left = Float64Array.from({ length: 2 * half }, (_, k) => (k - half) * h);
  const height = count.map((c) => c / (x.length * h));
  let error = ENERGY;
  for (let k = 0; k < 2 * half; k++) error += height[k] ** 2 * h - 2 * height[k] * (normCdf(left[k] + h) - normCdf(left[k]));
  return { left, height, error: error + (outside / x.length) ** 2 };
}

/** The range that holds the i-th smallest of n independent uniform draws with probability 95%. Exact, from the binomial distribution. */
export function orderBand(i: number, n: number): [number, number] {
  const below = (u: number) => {
    // P(at least i of n fall below u)
    let term = Math.exp(n * Math.log1p(-u));
    let sum = 0;
    for (let k = 0; k < i; k++) {
      sum += term;
      term *= (((n - k) / (k + 1)) * u) / (1 - u);
    }
    return 1 - sum;
  };
  const solve = (target: number) => {
    let [a, b] = [0, Math.min(0.999, (i + 6 * Math.sqrt(i) + 12) / n)];
    for (let k = 0; k < 40; k++) {
      const m = (a + b) / 2;
      if (below(m) < target) a = m;
      else b = m;
    }
    return (a + b) / 2;
  };
  return [solve(0.025), solve(0.975)];
}

/** 95% band for the sorted values of n standard normal draws, at chosen ranks from both ends */
export function normalBand(n: number) {
  const ranks = [1, 2, 3, 5, 8, 13, 21, 34, 55, 89].filter((i) => i < n / 2);
  const low = ranks.map((i) => {
    const [a, b] = orderBand(i, n);
    return { q: normInv(place(i, n)), a: normInv(a), b: normInv(b) };
  });
  const mid = [0.1, 0.2, 0.3, 0.4, 0.5].filter((p) => p > place(ranks[ranks.length - 1], n)).map((p) => {
    const half = (1.96 * Math.sqrt((p * (1 - p)) / n)) / normPdf(normInv(p));
    return { q: normInv(p), a: normInv(p) - half, b: normInv(p) + half };
  });
  const left = [...low, ...mid];
  const right = left.filter((v) => v.q < -1e-9).map((v) => ({ q: -v.q, a: -v.b, b: -v.a })).reverse();
  const all = [...left, ...right];
  return { q: all.map((v) => v.q), a: all.map((v) => v.a), b: all.map((v) => v.b) };
}

/** Chance of a day larger than four typical days, up or down, in the bell curve */
export const BEYOND = 2 * normCdf(-4);
