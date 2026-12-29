import { binomialPmf } from "@/lib/quant/binomial";
import { normCdf, normPdf } from "@/lib/quant/normal";
import { blackScholes, type Kind } from "@/lib/quant/options";

export const BASE = { S: 100, K: 100, r: 0.05, sigma: 0.2, T: 1 };
const { S: S0, r, sigma, T } = BASE;

/** How the size of a move depends on the length of a step. */
export type Rule = "root" | "line" | "fixed";
/** log u of a tree with d = 1/u. "root" is the right rule, the others start from the same tree with four steps. */
export const move = (rule: Rule, n: number) => sigma * (rule === "root" ? Math.sqrt(T / n) : rule === "line" ? 2 * (T / n) : 0.5);

/** Final log prices log(S_n / S_0) and their weights under Q, for log moves `up` and `down`. */
export function last(n: number, up: number, down = -up) {
  const q = (Math.exp((r * T) / n) - Math.exp(down)) / (Math.exp(up) - Math.exp(down));
  return { q, x: Float64Array.from({ length: n + 1 }, (_, j) => j * up + (n - j) * down), w: binomialPmf(n, q) };
}

export const limit = (K: number, kind: Kind = "call") => blackScholes({ ...BASE, K, kind });

const average = (n: number, up: number, down: number, g: (x: number) => number) => {
  const { x, w } = last(n, up, down);
  return Math.exp(-r * T) * w.reduce((sum, p, j) => sum + p * g(x[j]), 0);
};
const step = (n: number) => sigma * Math.sqrt(T / n);

/** Price of a call on the ordinary tree. */
export const plain = (K: number, n: number, up = step(n), down = -step(n)) => average(n, up, down, (x) => Math.max(S0 * Math.exp(x) - K, 0));

/** The same tree, but each last node pays the average payoff over the gap around it. */
export function smooth(K: number, n: number) {
  const h = 2 * step(n);
  const k = Math.log(K / S0);
  return average(n, h / 2, -h / 2, (x) => {
    const [lo, hi] = [Math.max(x - h / 2, k), Math.max(x + h / 2, k)];
    return (S0 * (Math.exp(hi) - Math.exp(lo)) - K * (hi - lo)) / h;
  });
}
/** Two smoothed trees combined, the larger with n steps. */
export const pair = (K: number, n: number) => 2 * smooth(K, n) - smooth(K, n / 2);

/** Where the strike lies between two last nodes: 0 at a node, 0.5 in the middle. */
export function place(K: number, n: number) {
  const z = (Math.log(K / S0) + n * step(n)) / (2 * step(n));
  return z - Math.floor(z + 1e-9);
}
/** What the corner of the payoff adds to the price, times n, with the strike at `theta` in its gap. */
export function corner(K: number, theta: number) {
  const d = (Math.log(S0 / K) + (r - sigma ** 2 / 2) * T) / (sigma * Math.sqrt(T));
  return (Math.exp(-r * T) * K * normPdf(d) * 2 * theta * (1 - theta) * sigma * Math.sqrt(T));
}
/** Density of log(S_T / S_0) in the limit. */
export const bell = (x: number) => normPdf((x - (r - sigma ** 2 / 2) * T) / (sigma * Math.sqrt(T))) / (sigma * Math.sqrt(T));

/** The copying machine: chance that a copy ends more than 20% too large, after n copies that all together have the spread of four copies of 10%. */
export function tooLarge(n: number) {
  const size = Math.log(1.1) * Math.sqrt(4 / n);
  return binomialPmf(n, 0.5).reduce((sum, p, j) => sum + ((2 * j - n) * size > Math.log(1.2) ? p : 0), 0);
}
export const tooLargeLimit = 1 - normCdf(Math.log(1.2) / (2 * Math.log(1.1)));

/** Rare jumps of a fixed size and a tiny fall otherwise: the variance is right, but the steps do not shrink. */
export function jumpTree(n: number, jump = 0.25) {
  const q = (sigma ** 2 * T) / jump ** 2 / n;
  const down = Math.log((Math.exp((r * T) / n) - q * Math.exp(jump)) / (1 - q));
  const w = binomialPmf(n, q);
  let [price, mean, square] = [0, 0, 0];
  for (let j = 0; j <= Math.min(n, 40); j++) {
    const x = j * jump + (n - j) * down;
    price += w[j] * Math.max(S0 * Math.exp(x) - 100, 0);
    mean += w[j] * x;
    square += w[j] * x * x;
  }
  return { price: Math.exp(-r * T) * price, vol: Math.sqrt(square - mean * mean) };
}
/** The volatility that a tree really contains. */
export function treeVol(u: number, d: number, rate: number, years: number, n: number) {
  const q = (Math.exp((rate * years) / n) - d) / (u - d);
  return Math.sqrt((n * q * (1 - q)) / years) * Math.log(u / d);
}
