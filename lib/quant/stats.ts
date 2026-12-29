/** Small statistics helpers. */

export function mean(x: ArrayLike<number>): number {
  let s = 0;
  for (let i = 0; i < x.length; i++) s += x[i];
  return s / x.length;
}

/** Sample variance, dividing by n − 1. */
export function variance(x: ArrayLike<number>): number {
  const m = mean(x);
  let s = 0;
  for (let i = 0; i < x.length; i++) s += (x[i] - m) ** 2;
  return s / (x.length - 1);
}

export const std = (x: ArrayLike<number>) => Math.sqrt(variance(x));

export function quantile(x: ArrayLike<number>, p: number): number {
  const s = Float64Array.from(x).sort();
  const at = p * (s.length - 1);
  const i = Math.floor(at);
  return i + 1 < s.length ? s[i] + (at - i) * (s[i + 1] - s[i]) : s[i];
}

/** Least-squares quadratic y = a x² + b x + c. */
export function fitQuadratic(x: number[], y: number[]): { a: number; b: number; c: number } {
  // Centre x first, which keeps the 3×3 system well behaved.
  const m = mean(x);
  const u = x.map((v) => v - m);
  const s = (k: number) => u.reduce((t, v) => t + v ** k, 0);
  const t = (k: number) => u.reduce((acc, v, i) => acc + v ** k * y[i], 0);
  const M = [
    [s(4), s(3), s(2), t(2)],
    [s(3), s(2), s(1), t(1)],
    [s(2), s(1), u.length, t(0)],
  ];
  for (let i = 0; i < 3; i++) {
    let pivot = i;
    for (let r = i + 1; r < 3; r++) if (Math.abs(M[r][i]) > Math.abs(M[pivot][i])) pivot = r;
    [M[i], M[pivot]] = [M[pivot], M[i]];
    for (let r = 0; r < 3; r++) {
      if (r === i) continue;
      const f = M[r][i] / M[i][i];
      for (let k = i; k < 4; k++) M[r][k] -= f * M[i][k];
    }
  }
  const [a, b0, c0] = [M[0][3] / M[0][0], M[1][3] / M[1][1], M[2][3] / M[2][2]];
  return { a, b: b0 - 2 * a * m, c: c0 - b0 * m + a * m * m };
}

/** Difference in means after minus before, with a Newey-West (Bartlett) standard error. */
export function shiftTest(gap: ArrayLike<number>, firstAfter: number, lags: number): { estimate: number; se: number } {
  const n = gap.length;
  const nb = firstAfter;
  const na = n - nb;
  let sb = 0;
  let sa = 0;
  for (let i = 0; i < n; i++) {
    if (i < nb) sb += gap[i];
    else sa += gap[i];
  }
  const mb = sb / nb;
  const ma = sa / na;
  // Each date's contribution to the estimate: −e/nb before, +e/na after.
  const w = new Float64Array(n);
  for (let i = 0; i < n; i++) w[i] = i < nb ? -(gap[i] - mb) / nb : (gap[i] - ma) / na;
  let v = 0;
  for (let i = 0; i < n; i++) v += w[i] * w[i];
  for (let L = 1; L <= lags; L++) {
    let c = 0;
    for (let i = L; i < n; i++) c += w[i] * w[i - L];
    v += 2 * (1 - L / (lags + 1)) * c;
  }
  return { estimate: ma - mb, se: Math.sqrt(Math.max(v, 0)) };
}
