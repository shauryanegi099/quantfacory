/** Numbers for lesson 3.5, used by the animations and by facts.ts. */
import { mean } from "@/lib/quant/stats";

/** Five days of one house: outside temperature in °C, gas in kWh. */
export const TEMPS = [-2, 1, 4, 7, 10];
export const GAS = [97, 81, 76, 57, 49];

/** The least-squares line through points, with everything the lesson reads off it. */
export function line(x: ArrayLike<number>, y: ArrayLike<number>) {
  const [mx, my] = [mean(x), mean(y)];
  let [xx, xy, yy] = [0, 0, 0];
  for (let i = 0; i < x.length; i++) {
    xx += (x[i] - mx) ** 2;
    xy += (x[i] - mx) * (y[i] - my);
    yy += (y[i] - my) ** 2;
  }
  const slope = xy / xx;
  const rest = yy - slope * xy;
  const s = Math.sqrt(rest / (x.length - 2));
  return { mx, my, xx, yy, slope, start: my - slope * mx, rest, s, se: s / Math.sqrt(xx), r2: 1 - rest / yy };
}
/** Sum of squared distances from the points to the line with this slope through the middle point. */
export const squares = (l: ReturnType<typeof line>, slope: number) => l.rest + l.xx * (slope - l.slope) ** 2;

/** Least squares with several columns, by elimination. Returns the coefficients, their standard errors and the noise. */
export function regress(columns: number[][], y: number[]) {
  const p = columns.length;
  const n = y.length;
  const dot = (a: number[], b: number[]) => a.reduce((s, v, i) => s + v * b[i], 0);
  // [X'X | X'y | identity], reduced until the left block is the identity.
  const M = columns.map((c, i) => [...columns.map((d) => dot(c, d)), dot(c, y), ...columns.map((_, j) => (i === j ? 1 : 0))]);
  for (let i = 0; i < p; i++) {
    const pivot = M[i][i];
    M[i] = M[i].map((v) => v / pivot);
    for (let r = 0; r < p; r++) if (r !== i) M[r] = M[r].map((v, k) => v - M[r][i] * M[i][k]);
  }
  const beta = M.map((r) => r[p]);
  const rest = y.map((v, i) => v - columns.reduce((s, c, j) => s + beta[j] * c[i], 0));
  const s2 = dot(rest, rest) / (n - p);
  return { beta, se: M.map((r, i) => Math.sqrt(s2 * r[p + 1 + i])), s: Math.sqrt(s2), rest };
}

/** Made-up quotes of implied volatility, in %, at seven strikes measured in standard deviations from the forward. */
export const STRIKES = [-1.5, -1, -0.5, 0, 0.5, 1, 1.5];
export const VOLS = [18.1, 15.8, 14.7, 13.4, 12.7, 12.9, 13.1];
export const parabola = () => regress([STRIKES.map(() => 1), STRIKES, STRIKES.map((k) => k * k)], VOLS);

/** Average squared error of forecasts from p useless columns, against forecasting the average. For normal columns and n days. */
export const junkError = (n: number, p: number) => (n - 2) / (n - p - 2);

/** Distribution functions of Student's t with 2 and 3 degrees of freedom, and their 97.5% points. */
const t2 = (t: number) => 0.5 + t / (2 * Math.sqrt(2 + t * t));
const t3 = (t: number) => 0.5 + (Math.atan(t / Math.sqrt(3)) + t / Math.sqrt(3) / (1 + (t * t) / 3)) / Math.PI;
const solve = (F: (t: number) => number) => {
  let [a, b] = [0, 20];
  for (let i = 0; i < 60; i++) {
    const m = (a + b) / 2;
    if (F(m) < 0.975) a = m;
    else b = m;
  }
  return a;
};
export const student = { cdf3: t3, limit2: solve(t2), limit3: solve(t3) };
