import { blackScholes, greeks } from "@/lib/quant/options";

/** Metres covered by a bus that does 10 m/s and speeds up towards 22 m/s. */
export const bus = (s: number) => 22 * s - 120 * (1 - Math.exp(-s / 10));
/** What can be measured at the start: speed, acceleration, and how the acceleration changes. */
export const BUS = [10, 1.2, -0.12];
export const busForecast = (s: number, terms: number) => [BUS[0] * s, (BUS[1] * s * s) / 2, (BUS[2] * s ** 3) / 6].slice(0, terms).reduce((a, b) => a + b, 0);

const base = { K: 100, T: 1, r: 0.05, sigma: 0.2 };
export const call = (S: number) => blackScholes({ S, ...base });
const g = greeks({ S: 100, ...base });
/** Third derivative of the call price at 100, from the closed form of gamma. */
const d1 = (Math.log(1) + 0.05) / 0.2 + 0.1;
export const CALL = [call(100), g.delta, g.gamma, (-g.gamma / 100) * (d1 / 0.2 + 1)];
export const callTaylor = (h: number, terms: number) => [CALL[0], CALL[1] * h, (CALL[2] * h * h) / 2, (CALL[3] * h ** 3) / 6].slice(0, terms).reduce((a, b) => a + b, 0);

export const logSeries = (x: number, terms: number) => {
  let sum = 0;
  for (let k = 1; k <= terms; k++) sum += ((-1) ** (k + 1) * x ** k) / k;
  return sum;
};
export const expSeries = (x: number, terms: number) => {
  let sum = 0;
  let term = 1;
  for (let k = 0; k < terms; k++) {
    sum += term;
    term *= x / (k + 1);
  }
  return sum;
};
