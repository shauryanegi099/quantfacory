import { normCdf } from "@/lib/quant/normal";

/** Raw SVI for one expiry. `s` is the roundness, which papers call sigma. */
export interface Slice {
  a: number;
  b: number;
  rho: number;
  m: number;
  s: number;
}
export const T = 30 / 365;

/** Total implied variance and its first two derivatives in k. */
export function svi({ a, b, rho, m, s }: Slice, k: number): [w: number, slope: number, bend: number] {
  const x = k - m;
  const root = Math.hypot(x, s);
  return [a + b * (rho * x + root), b * (rho + x / root), (b * s * s) / root ** 3];
}
export const total = (p: Slice, k: number) => svi(p, k)[0];
export const volAt = (p: Slice, k: number, years = T) => Math.sqrt(Math.max(total(p, k), 0) / years);
export const lowest = ({ a, b, rho, s }: Slice) => a + b * s * Math.sqrt(1 - rho * rho);

/** The density of log(S/F) is this number times a bell curve. Below zero there is free money. */
export function g(p: Slice, k: number): number {
  const [w, u, v] = svi(p, k);
  return (1 - (k * u) / (2 * w)) ** 2 - (u * u) / 4 / w - (u * u) / 16 + v / 2;
}
export function densityAt(p: Slice, k: number): number {
  const w = total(p, k);
  const d = -k / Math.sqrt(w) - Math.sqrt(w) / 2;
  return (g(p, k) / Math.sqrt(2 * Math.PI * w)) * Math.exp((-d * d) / 2);
}
/** The smallest g on [from, to], where it is, and the range where g is below 0. */
export function audit(p: Slice, from = -1, to = 1, n = 400) {
  let least = Infinity;
  let at = 0;
  const bad: number[] = [];
  for (let i = 0; i <= n; i++) {
    const k = from + ((to - from) * i) / n;
    const v = g(p, k);
    if (v < least) [least, at] = [v, k];
    if (v < 0) bad.push(k);
  }
  return { least, at, bad: bad.length ? ([bad[0], bad[bad.length - 1]] as const) : undefined };
}

/** Price of a call in units of the discounted forward, for total variance w. */
export function unitCall(k: number, w: number): number {
  const r = Math.sqrt(Math.max(w, 1e-12));
  return normCdf(-k / r + r / 2) - Math.exp(k) * normCdf(-k / r - r / 2);
}

/** Solves a small symmetric system. */
function solve3(M: number[][], y: number[]): number[] | undefined {
  const A = M.map((row, i) => [...row, y[i]]);
  for (let i = 0; i < 3; i++) {
    let top = i;
    for (let r = i + 1; r < 3; r++) if (Math.abs(A[r][i]) > Math.abs(A[top][i])) top = r;
    [A[i], A[top]] = [A[top], A[i]];
    if (Math.abs(A[i][i]) < 1e-18) return undefined;
    for (let r = 0; r < 3; r++) {
      if (r === i) continue;
      const f = A[r][i] / A[i][i];
      for (let c = i; c < 4; c++) A[r][c] -= f * A[i][c];
    }
  }
  return A.map((row, i) => row[3] / row[i]);
}

/** For a fixed place m and roundness s the best a, b and rho come from least squares. undefined if the result is no SVI slice. */
export function bestFor(ks: number[], w: number[], m: number, s: number): Slice | undefined {
  const M = [0, 1, 2].map(() => [0, 0, 0]);
  const y = [0, 0, 0];
  ks.forEach((k, i) => {
    const row = [1, (k - m) / s, Math.hypot((k - m) / s, 1)];
    const weight = 1 / w[i];
    for (let r = 0; r < 3; r++) {
      y[r] += weight * row[r] * w[i];
      for (let c = 0; c < 3; c++) M[r][c] += weight * row[r] * row[c];
    }
  });
  const x = solve3(M, y);
  if (!x) return undefined;
  const b = x[2] / s;
  const p = { a: x[0], b, rho: x[1] / s / b, m, s };
  return b > 0 && Math.abs(p.rho) < 1 && lowest(p) > 0 ? p : undefined;
}

/** Many SVI slices that all miss every quote by at most `miss` in volatility. */
export function allFits(ks: number[], vols: number[], miss: number): Slice[] {
  const w = vols.map((v) => v * v * T);
  const found: Slice[] = [];
  for (let i = 0; i <= 44; i++)
    for (let j = 0; j <= 30; j++) {
      const p = bestFor(ks, w, -0.14 + 0.005 * i, 0.004 * 1.16 ** j);
      if (p && ks.every((k, q) => Math.abs(volAt(p, k) - vols[q]) <= miss)) found.push(p);
    }
  return found;
}

/** The two slices of the text. Both pass within 0.2 points of all eight quotes. */
export const CALM: Slice = { a: -0.0004, b: 0.04, rho: -0.8, m: -0.04, s: 0.06 };
export const HARM: Slice = { a: -0.0033, b: 0.065, rho: -0.75, m: -0.07, s: 0.1 };
export const STRIKES = [-0.1, -0.08, -0.06, -0.04, -0.02, 0, 0.02, 0.04];
export const QUOTES = [24.5, 21.4, 18.4, 15.6, 13.5, 12.1, 11.4, 11.2].map((v) => v / 100);
export const MISS = 0.002;

export const F = 25_000;
export const D = Math.exp(-0.065 * T);
export const putOn = (p: Slice, K: number) => D * (F * unitCall(Math.log(K / F), total(p, Math.log(K / F))) - (F - K));

/** Thirty days, and sixty days with a level that can be lowered. */
export const EARLY: Slice = { a: 0.00067, b: 0.02, rho: -0.6, m: 0.01, s: 0.04 };
export const LATE: Slice = { a: 0.0018, b: 0.018, rho: -0.6, m: 0.01, s: 0.06 };
/** Total variance of the 60-day options when their volatility at the forward is `vol`. The shape stays. */
export const lateTotal = (k: number, vol: number) => (total(LATE, k) * vol * vol * 2 * T) / total(LATE, 0);
