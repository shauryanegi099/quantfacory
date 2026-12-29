/** Mean-variance portfolios of a few assets. Weights add up to one and may be negative unless a function says otherwise. */

export interface Assets {
  mean: number[];
  sd: number[];
  /** one correlation shared by every pair */
  rho: number;
}

export const covariance = ({ sd, rho }: Assets) => sd.map((a, i) => sd.map((b, j) => a * b * (i === j ? 1 : rho)));
const dot = (a: number[], b: number[]) => a.reduce((s, v, i) => s + v * b[i], 0);

/** Solves A x = b by elimination with row swaps. */
export function solve(A: number[][], b: number[]): number[] {
  const n = b.length;
  const M = A.map((row, i) => [...row, b[i]]);
  for (let c = 0; c < n; c++) {
    let best = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[best][c])) best = r;
    [M[c], M[best]] = [M[best], M[c]];
    for (let r = c + 1; r < n; r++) {
      const f = M[r][c] / M[c][c];
      for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k];
    }
  }
  const x = Array<number>(n).fill(0);
  for (let r = n - 1; r >= 0; r--) x[r] = (M[r][n] - M[r].slice(r + 1, n).reduce((s, v, k) => s + v * x[r + 1 + k], 0)) / M[r][r];
  return x;
}

export interface Portfolio {
  weights: number[];
  mean: number;
  sd: number;
}

export function portfolio(a: Assets, weights: number[]): Portfolio {
  const Cw = covariance(a).map((row) => dot(row, weights));
  return { weights, mean: dot(weights, a.mean), sd: Math.sqrt(dot(weights, Cw)) };
}

/** Each asset's share of the variance. The shares add up to one. */
export function riskShares(a: Assets, weights: number[]): number[] {
  const Cw = covariance(a).map((row) => dot(row, weights));
  const total = dot(weights, Cw);
  return weights.map((w, i) => (w * Cw[i]) / total);
}

const scaled = (x: number[]) => {
  const total = x.reduce((s, v) => s + v, 0);
  return x.map((v) => v / total);
};

/** The portfolio with the smallest variance of all. */
export const minimumVariance = (a: Assets): Portfolio => portfolio(a, scaled(solve(covariance(a), a.mean.map(() => 1))));

/** The portfolio with the highest Sharpe ratio. Only exists if the smallest-variance portfolio earns more than the safe rate. */
export function tangency(a: Assets, safe: number): Portfolio | undefined {
  if (minimumVariance(a).mean <= safe + 1e-9) return undefined;
  return portfolio(a, scaled(solve(covariance(a), a.mean.map((m) => m - safe))));
}

/** The portfolio with the smallest variance among those with a given mean. */
export function frontierAt(a: Assets, mean: number): Portfolio | undefined {
  const C = covariance(a);
  const one = a.mean.map(() => 1);
  const [u, v] = [solve(C, one), solve(C, a.mean)];
  const [A, B, D] = [dot(one, u), dot(one, v), dot(a.mean, v)];
  const det = A * D - B * B;
  if (det < 1e-9) return undefined; // all means are equal
  const [x, y] = [(D - B * mean) / det, (A * mean - B) / det];
  return portfolio(a, u.map((ui, i) => x * ui + y * v[i]));
}

/** Every portfolio without short positions on a grid, for a cloud. For three assets. */
export function longOnly(a: Assets, steps = 24): Portfolio[] {
  const out: Portfolio[] = [];
  for (let i = 0; i <= steps; i++) for (let j = 0; i + j <= steps; j++) out.push(portfolio(a, [i / steps, j / steps, (steps - i - j) / steps]));
  return out;
}
