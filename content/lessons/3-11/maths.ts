import { createRng } from "@/lib/quant/rng";
import { normPdf } from "@/lib/quant/normal";

/** The example of the lesson, in percent a day. The long-run variance is 1. */
export const ALPHA = 0.08;
export const BETA = 0.9;
export const YEAR = 252;

export interface Path {
  /** daily returns in percent */
  r: Float64Array;
  /** variance expected before each day */
  v: Float64Array;
}

/** GARCH(1,1) with normal shocks and long-run variance 1. The first `warm` days are thrown away. */
export function garch(days: number, alpha: number, beta: number, seed: number, warm = 500): Path {
  const rng = createRng(seed);
  const omega = 1 - alpha - beta;
  const [r, v] = [new Float64Array(days), new Float64Array(days)];
  let now = 1;
  for (let t = -warm; t < days; t++) {
    const x = Math.sqrt(now) * rng.normal();
    if (t >= 0) [r[t], v[t]] = [x, now];
    now = omega + alpha * x * x + beta * now;
  }
  return { r, v };
}

/** Correlation of the squares of days `lag` apart, for lags 1 to `most`. */
export function squareLinks(r: ArrayLike<number>, most: number): number[] {
  const n = r.length;
  const s = Array.from(r, (x) => x * x);
  const mean = s.reduce((a, b) => a + b, 0) / n;
  const total = s.reduce((a, b) => a + (b - mean) ** 2, 0);
  return Array.from({ length: most }, (_, k) => {
    let sum = 0;
    for (let t = k + 1; t < n; t++) sum += (s[t] - mean) * (s[t - k - 1] - mean);
    return sum / total;
  });
}

/** Exact first correlation of the squares, for normal shocks and a finite fourth moment. */
export const firstLink = (a: number, b: number) => (a * (1 - a * b - b * b)) / (1 - 2 * a * b - b * b);
export const kurtosis = (a: number, b: number) => (3 * (1 - (a + b) ** 2)) / (1 - (a + b) ** 2 - 2 * a * a);
export const halfLife = (persistence: number) => Math.log(2) / -Math.log(persistence);
/** Expected variance h days after tomorrow, h = 0 for tomorrow itself. */
export const ahead = (tomorrow: number, persistence: number, h: number, longRun = 1) => longRun + persistence ** h * (tomorrow - longRun);
/** Average expected variance over the next `days` days. */
export const averageAhead = (tomorrow: number, persistence: number, days: number, longRun = 1) =>
  persistence === 1 ? tomorrow : longRun + ((tomorrow - longRun) * (1 - persistence ** days)) / (days * (1 - persistence));

/** E[ln(β + α z²)] for a standard normal z. Below 0 the variance does not run away. */
export function growth(alpha: number, beta: number): number {
  const steps = 200000;
  const width = 24 / steps;
  let s = 0;
  for (let i = 0; i < steps; i++) {
    const z = -12 + (i + 0.5) * width;
    s += Math.log(beta + alpha * z * z) * normPdf(z) * width;
  }
  return s;
}

/** Average of the last `window` squared returns, known before each day. Starts at day `window`. */
export function windowVariance(r: ArrayLike<number>, window: number): Float64Array {
  const out = new Float64Array(r.length - window);
  let s = 0;
  for (let t = 0; t < r.length; t++) {
    if (t >= window) out[t - window] = s / window;
    s += r[t] ** 2;
    if (t >= window) s -= r[t - window] ** 2;
  }
  return out;
}

/** Share of the marked days that are followed by another one within `within` days. */
export function followed(marks: boolean[], within: number): { marked: number; again: number } {
  let [marked, again] = [0, 0];
  for (let t = 0; t + within < marks.length; t++)
    if (marks[t]) {
      marked++;
      for (let k = 1; k <= within; k++)
        if (marks[t + k]) {
          again++;
          break;
        }
    }
  return { marked, again };
}
