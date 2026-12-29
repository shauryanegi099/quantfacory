/** The made-up quotes of this lesson, and three ways to fill the gaps between them. */

export type Rule = "flat" | "zero" | "spline";

export const TERMS = [1, 2, 3, 5, 7, 10];
export const QUOTES = [0.02, 0.024, 0.028, 0.034, 0.036, 0.037];

const between = (t: number, xs: readonly number[]) => {
  let k = 1;
  while (k < xs.length - 1 && t > xs[k]) k++;
  return k;
};

/** Second derivatives of the natural cubic spline through (x, y). */
function bends(x: number[], y: number[]): number[] {
  const n = x.length;
  const m = new Array<number>(n).fill(0);
  const c = new Array<number>(n).fill(0);
  const d = new Array<number>(n).fill(0);
  for (let i = 1; i < n - 1; i++) {
    const h0 = x[i] - x[i - 1];
    const h1 = x[i + 1] - x[i];
    const pivot = 2 * (h0 + h1) - h0 * c[i - 1];
    c[i] = h1 / pivot;
    d[i] = (6 * ((y[i + 1] - y[i]) / h1 - (y[i] - y[i - 1]) / h0) - h0 * d[i - 1]) / pivot;
  }
  for (let i = n - 2; i > 0; i--) m[i] = d[i] - c[i] * m[i + 1];
  return m;
}

/** Total interest up to t, that is minus the logarithm of the discount factor. `known` holds it at the first quoted dates. */
export function interest(t: number, known: readonly number[], rule: Rule): number {
  const x = [0, ...TERMS.slice(0, known.length)];
  const y = [0, ...known];
  const k = between(t, x);
  const h = x[k] - x[k - 1];
  const w = (t - x[k - 1]) / h;
  if (rule === "flat") return y[k - 1] + w * (y[k] - y[k - 1]);
  if (rule === "zero") {
    const right = y[k] / x[k];
    const left = k === 1 ? right : y[k - 1] / x[k - 1];
    return t * (left + w * (right - left));
  }
  const m = bends(x, y);
  return (1 - w) * y[k - 1] + w * y[k] + (h * h * ((1 - w) ** 3 - (1 - w)) * m[k - 1] + h * h * (w ** 3 - w) * m[k]) / 6;
}

/** The rate of a very short loan at t. At a quoted date this is the value just before it. */
export function rateAt(t: number, known: readonly number[], rule: Rule): number {
  const x = [0, ...TERMS.slice(0, known.length)];
  const y = [0, ...known];
  const k = between(t, x);
  const h = x[k] - x[k - 1];
  if (rule === "flat") return (y[k] - y[k - 1]) / h;
  if (rule === "zero") {
    const right = y[k] / x[k];
    const left = k === 1 ? right : y[k - 1] / x[k - 1];
    const slope = (right - left) / h;
    return left + slope * (2 * t - x[k - 1]);
  }
  const m = bends(x, y);
  const w = (t - x[k - 1]) / h;
  return (y[k] - y[k - 1]) / h + (h * ((1 - 3 * (1 - w) ** 2) * m[k - 1] + (3 * w * w - 1) * m[k])) / 6;
}

export const discount = (t: number, known: readonly number[], rule: Rule) => Math.exp(-interest(t, known, rule));

/** Value of a contract that pays the rate each year for `years` years, and 1 at the end. */
export function valueOf(rate: number, years: number, known: readonly number[], rule: Rule): number {
  let sum = 0;
  for (let j = 1; j <= years; j++) sum += discount(j, known, rule);
  return rate * sum + discount(years, known, rule);
}

export interface Trial {
  /** zero rate that is tried for the new date */
  zero: number;
  value: number;
}

/** Halve the interval for the zero rate of the next date until the contract costs 1. */
export function trials(k: number, known: readonly number[], quotes: readonly number[], rule: Rule, steps: number): Trial[] {
  let low = 0;
  let high = 0.08;
  const out: Trial[] = [];
  for (let i = 0; i < steps; i++) {
    const zero = (low + high) / 2;
    const value = valueOf(quotes[k], TERMS[k], [...known, zero * TERMS[k]], rule);
    out.push({ zero, value });
    if (value > 1) low = zero;
    else high = zero;
  }
  return out;
}

/** Total interest at every quoted date, so that all contracts cost exactly 1. */
export function bootstrap(quotes: readonly number[], rule: Rule): number[] {
  if (rule !== "spline") {
    const known: number[] = [];
    for (let k = 0; k < TERMS.length; k++) known.push(trials(k, known, quotes, rule, 48)[47].zero * TERMS[k]);
    return known;
  }
  // The spline looks at all dates at once, so all six unknowns are solved together.
  let x = quotes.map((s, i) => Math.log(1 + s) * TERMS[i]);
  const miss = (v: number[]) => quotes.map((s, i) => valueOf(s, TERMS[i], v, rule) - 1);
  for (let round = 0; round < 6; round++) {
    const base = miss(x);
    const columns = x.map((_, j) => miss(x.map((v, i) => (i === j ? v + 1e-6 : v))).map((v, i) => (v - base[i]) / 1e-6));
    const step = solve(x.map((_, i) => [...columns.map((c) => c[i]), base[i]]));
    x = x.map((v, i) => v - step[i]);
  }
  return x;
}

function solve(rows: number[][]): number[] {
  const n = rows.length;
  for (let i = 0; i < n; i++) {
    let best = i;
    for (let j = i + 1; j < n; j++) if (Math.abs(rows[j][i]) > Math.abs(rows[best][i])) best = j;
    [rows[i], rows[best]] = [rows[best], rows[i]];
    for (let j = i + 1; j < n; j++) {
      const f = rows[j][i] / rows[i][i];
      for (let c = i; c <= n; c++) rows[j][c] -= f * rows[i][c];
    }
  }
  const out = new Array<number>(n).fill(0);
  for (let i = n - 1; i >= 0; i--) out[i] = (rows[i][n] - rows[i].slice(i + 1, n).reduce((a, v, j) => a + v * out[i + 1 + j], 0)) / rows[i][i];
  return out;
}

/** Forward rate for year n, interest once a year. */
export const yearly = (n: number, known: readonly number[], rule: Rule) => Math.exp(interest(n, known, rule) - interest(n - 1, known, rule)) - 1;

/** A train: average speed since the start, noted at four stations. */
export const HOURS = [1, 2, 5, 10];
export const AVERAGES = [60, 63, 72, 75];

const gap = (t: number) => {
  let k = 0;
  while (k < HOURS.length - 1 && t > HOURS[k]) k++;
  return k;
};
export function kilometres(t: number, averages: readonly number[], ruler: boolean): number {
  const k = gap(t);
  if (k === 0) return averages[0] * t;
  const w = (t - HOURS[k - 1]) / (HOURS[k] - HOURS[k - 1]);
  if (ruler) return t * (averages[k - 1] + w * (averages[k] - averages[k - 1]));
  const a = averages[k - 1] * HOURS[k - 1];
  return a + w * (averages[k] * HOURS[k] - a);
}
/** Speed at the time t. At a station this is the speed just before it. */
export function speed(t: number, averages: readonly number[], ruler: boolean): number {
  const k = gap(t);
  if (k === 0) return averages[0];
  const h = HOURS[k] - HOURS[k - 1];
  if (!ruler) return (averages[k] * HOURS[k] - averages[k - 1] * HOURS[k - 1]) / h;
  return averages[k - 1] + ((averages[k] - averages[k - 1]) / h) * (2 * t - HOURS[k - 1]);
}
