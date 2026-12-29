import { greeks } from "@/lib/quant/options";

export const dot = (a: readonly number[], b: readonly number[]) => a.reduce((sum, v, i) => sum + v * b[i], 0);
export const times = (M: readonly (readonly number[])[], v: readonly number[]) => M.map((row) => dot(row, v));

/** Kilos per tray. Rows: flour, tomatoes, cheese. Columns: lasagne, soup. */
export const RECIPES = [
  [2, 1],
  [3, 4],
  [1, 0],
];
export const PRICES = [1, 2, 10];
export const turned = (M: number[][]) => M[0].map((_, j) => M.map((row) => row[j]));

/** Volatility of a portfolio from weights, volatilities and correlations. */
export function portfolioVol(w: number[], vols: number[], corr: number[][]): number {
  const cov = corr.map((row, i) => row.map((r, j) => r * vols[i] * vols[j]));
  return Math.sqrt(dot(w, times(cov, w)));
}
export const pair = (rho: number) => [
  [1, rho],
  [rho, 1],
];

/** The four investments of the Python part: stocks, bonds, property, gold. */
export const FOUR = {
  w: [0.4, 0.3, 0.2, 0.1],
  vols: [0.2, 0.08, 0.15, 0.16],
  corr: [
    [1, -0.2, 0.6, 0],
    [-0.2, 1, 0.1, 0.2],
    [0.6, 0.1, 1, 0.1],
    [0, 0.2, 0.1, 1],
  ],
};

/** Gamma and vega of calls on a stock at 100, 5% interest, 20% volatility. */
export const call = (K: number, T: number) => greeks({ S: 100, K, T, r: 0.05, sigma: 0.2 });
/** What 1,000 sold one-year calls leave to be hedged. */
export const NEED = { gamma: 1000 * call(100, 1).gamma, vega: 1000 * call(100, 1).vega };

/** Solve a x + b y = e, c x + d y = f. */
export function solve2([a, b]: number[], [c, d]: number[], e: number, f: number): [number, number] {
  const det = a * d - b * c;
  return [(e * d - b * f) / det, (a * f - e * c) / det];
}
