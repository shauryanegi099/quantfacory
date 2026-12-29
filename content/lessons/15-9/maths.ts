import { createRng } from "@/lib/quant/rng";

/** Three numbers of a variance that is pulled back: today's variance, the pull and the long-run variance. */
export type Three = [now: number, pull: number, far: number];
export const TRUTH: Three = [0.15 ** 2, 2, 0.22 ** 2];
export const EXPIRIES = [1, 2, 3, 6, 9, 12].map((m) => m / 12);
const UNIT = [0.01, 1, 0.01];
const LOW = [0, 0.05, 0];
const HIGH = [1, 20, 1];

/** Total variance until T: the average variance times the time. */
export const total = (T: number, [now, pull, far]: Three) => far * T + ((now - far) * (1 - Math.exp(-pull * T))) / pull;
/** Yearly volatility in percent for the average variance until T. */
export const vol = (T: number, p: Three) => 100 * Math.sqrt(total(T, p) / T);
/** Error of a total variance if the volatility is off by so many points. */
export const errorOf = (T: number, points: number, p: Three = TRUTH) => (2 * Math.sqrt(total(T, p) * T) * points) / 100;

/** How the total variance moves per unit of each number, units 0.01, 1 and 0.01. */
export function slope(T: number, [now, pull, far]: Three): number[] {
  const end = Math.exp(-pull * T);
  const g = (1 - end) / pull;
  return [g * UNIT[0], ((now - far) * (T * end - g)) / pull, (T - g) * UNIT[2]];
}

/** Solves A x = b for a symmetric 3 by 3 matrix. */
export function solve3(A: number[][], b: number[]): number[] {
  const M = A.map((row, i) => [...row, b[i]]);
  for (let c = 0; c < 3; c++) {
    let best = c;
    for (let r = c + 1; r < 3; r++) if (Math.abs(M[r][c]) > Math.abs(M[best][c])) best = r;
    [M[c], M[best]] = [M[best], M[c]];
    for (let r = 0; r < 3; r++)
      if (r !== c) {
        const f = M[r][c] / M[c][c];
        for (let k = c; k < 4; k++) M[r][k] -= f * M[c][k];
      }
  }
  return M.map((row, i) => row[3] / row[i]);
}

/** J'J for quotes with these errors. */
export function stiffness(Ts: readonly number[], errors: readonly number[], p: Three = TRUTH): number[][] {
  const A = [0, 1, 2].map(() => [0, 0, 0]);
  Ts.forEach((T, i) => {
    const s = slope(T, p);
    for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) A[a][b] += (s[a] * s[b]) / errors[i] ** 2;
  });
  return A;
}

/** The best variance today and in the long run for quotes without errors, if the pull is fixed at a wrong number. */
export function bestFor(pull: number, points = 0.2): Three {
  let [aa, ab, bb, ay, by] = [0, 0, 0, 0, 0];
  for (const T of EXPIRIES) {
    const e = errorOf(T, points);
    const a = (1 - Math.exp(-pull * T)) / pull / e;
    const b = T / e - a;
    const y = total(T, TRUTH) / e;
    aa += a * a;
    ab += a * b;
    bb += b * b;
    ay += a * y;
    by += b * y;
  }
  const det = aa * bb - ab * ab;
  return [(bb * ay - ab * by) / det, pull, (aa * by - ab * ay) / det];
}

/** Typical error of the pull, to first order. A weight on the pull is added if given. */
export function errorOfPull(Ts: readonly number[], points: number, weight = 0): number {
  const A = stiffness(Ts, Ts.map((T) => errorOf(T, points)));
  A[1][1] += weight;
  return Math.sqrt(solve3(A, [0, 1, 0])[1]);
}

/**
 * Weighted least squares for the three numbers, by damped Gauss-Newton steps inside fixed limits.
 * `weight` times (pull - reference) squared is added to the sum.
 */
export function fit(quotes: ArrayLike<number>, Ts: readonly number[], errors: readonly number[], start: Three = [0.03, 1, 0.04], weight = 0, reference = 0): Three {
  const loss = (p: Three) => {
    let sum = weight * (p[1] - reference) ** 2;
    for (let i = 0; i < Ts.length; i++) sum += ((total(Ts[i], p) - quotes[i]) / errors[i]) ** 2;
    return sum;
  };
  let p = start;
  let now = loss(p);
  let brake = 1e-3;
  for (let step = 0; step < 60; step++) {
    const A = stiffness(Ts, errors, p);
    const b = [0, weight * (reference - p[1]), 0];
    A[1][1] += weight;
    Ts.forEach((T, i) => {
      const s = slope(T, p);
      const miss = (quotes[i] - total(T, p)) / errors[i] ** 2;
      for (let a = 0; a < 3; a++) b[a] += s[a] * miss;
    });
    const move = solve3(A.map((row, i) => row.map((x, j) => (i === j ? x * (1 + brake) + 1e-12 : x))), b);
    const next = p.map((x, i) => Math.min(Math.max(x + move[i] * UNIT[i], LOW[i]), HIGH[i])) as Three;
    const then = loss(next);
    if (then < now) {
      const small = now - then < 1e-7 * (1 + now);
      [p, now, brake] = [next, then, brake / 8];
      if (small) break;
    } else {
      brake *= 6;
      if (brake > 1e9) break;
    }
  }
  return p;
}

/** Quotes for the same truth with new errors, fitted again and again. */
export function refits(seed: number, count: number, Ts: readonly number[], points: number): Three[] {
  const rng = createRng(seed);
  const errors = Ts.map((T) => errorOf(T, points));
  return Array.from({ length: count }, () => fit(Ts.map((T, i) => total(T, TRUTH) + errors[i] * rng.normal()), Ts, errors, TRUTH));
}

export const quantile = (values: readonly number[], q: number) => {
  const sorted = [...values].sort((a, b) => a - b);
  const at = q * (sorted.length - 1);
  const i = Math.floor(at);
  return sorted[i] + (at - i) * ((sorted[i + 1] ?? sorted[i]) - sorted[i]);
};

export const DAYS = 60;
export const JUMP = 30;
export const PULLS = [1.5, 3];
/** The pull fitted day after day. `change`: how much the pull may move in a day; 0 means no memory. */
export function diary(seed: number, change: number, points = 0.2): number[] {
  const rng = createRng(seed);
  const pulls: number[] = [];
  let last: Three = [TRUTH[0], PULLS[0], TRUTH[2]];
  for (let day = 0; day < DAYS; day++) {
    const truth: Three = [TRUTH[0], PULLS[day < JUMP ? 0 : 1], TRUTH[2]];
    const errors = EXPIRIES.map((T) => errorOf(T, 0.2, truth));
    const quotes = EXPIRIES.map((T, i) => total(T, truth) + (points / 0.2) * errors[i] * rng.normal());
    last = fit(quotes, EXPIRIES, errors, last, change > 0 ? 1 / change ** 2 : 0, last[1]);
    pulls.push(last[1]);
  }
  return pulls;
}
/** Days after the jump until half of it has arrived, with quotes that have no errors. */
export const halfway = (change: number) => diary(1, change, 0).slice(JUMP).findIndex((k) => k >= (PULLS[0] + PULLS[1]) / 2) + 1;

/** Three bills of a plumber for jobs around three hours: errors of the fitted fee, the rate and any job. */
export const FEE = 60;
export const RATE = 40;
export function bills(seed: number, apart: number, error: number, count: number) {
  const rng = createRng(seed);
  return Array.from({ length: count }, () => {
    const y = [-1, 0, 1].map((k) => FEE + RATE * (3 + k * apart) + error * rng.normal());
    const rate = (y[2] - y[0]) / (2 * apart);
    return { y, rate, fee: (y[0] + y[1] + y[2]) / 3 - 3 * rate };
  });
}
export const missAt = (hours: number, apart: number, error: number) => error * Math.sqrt(1 / 3 + (hours - 3) ** 2 / (2 * apart ** 2));
