/** The electrician's five bills: hours of work and the amount */
export const HOURS = [1, 2, 3, 4, 5];
export const BILLS = [80, 105, 155, 170, 215];

export type Line = { a: number; b: number };
const mean = (x: readonly number[]) => x.reduce((s, v) => s + v, 0) / x.length;

/** Sum of squared misses of the line a + b x */
export const squares = (x: readonly number[], y: readonly number[], { a, b }: Line) => x.reduce((s, v, i) => s + (y[i] - a - b * v) ** 2, 0);
export const sumXX = (x: readonly number[]) => x.reduce((s, v) => s + (v - mean(x)) ** 2, 0);

/** The line with the smallest sum of squared misses */
export function bestLine(x: readonly number[], y: readonly number[]): Line {
  const [mx, my] = [mean(x), mean(y)];
  const b = x.reduce((s, v, i) => s + (v - mx) * (y[i] - my), 0) / sumXX(x);
  return { a: my - b * mx, b };
}

/** The line with the smallest sum of absolute misses. One such line runs through two of the points, so trying all pairs finds it. */
export function boldLine(x: readonly number[], y: readonly number[]): Line {
  let [best, low]: [Line, number] = [{ a: 0, b: 0 }, Infinity];
  for (let i = 0; i < x.length; i++)
    for (let j = i + 1; j < x.length; j++) {
      const b = (y[j] - y[i]) / (x[j] - x[i]);
      const a = y[i] - b * x[i];
      const sum = x.reduce((s, v, k) => s + Math.abs(y[k] - a - b * v), 0);
      if (sum < low - 1e-9) [best, low] = [{ a, b }, sum];
    }
  return best;
}

export const FIT = bestLine(HOURS, BILLS);
export const LEAST = squares(HOURS, BILLS, FIT);
/** Spread of the misses with the largest likelihood: divide by n */
export const SPREAD = Math.sqrt(LEAST / 5);
export const MIDDLE = { x: mean(HOURS), y: mean(BILLS) };
/** The line with slope b through the middle of the data */
export const through = (b: number): Line => ({ a: MIDDLE.y - b * MIDDLE.x, b });

/** Log-likelihood for independent normal misses with spread s */
export const logLikelihood = (line: Line, s: number) => -5 * Math.log(s) - 2.5 * Math.log(2 * Math.PI) - squares(HOURS, BILLS, line) / (2 * s * s);

/** The bills with one of them raised */
export const raised = (which: number, by: number) => BILLS.map((v, i) => (i === which ? v + by : v));

/** Best number of days for an order of `size`, when a day of waiting costs `wait` basis points */
export const daysFor = ({ a, b }: Line, size: number, wait: number) => {
  const cost = (k: number) => a + (b * size) / k + wait * (k - 1);
  let k = 1;
  while (cost(k + 1) < cost(k)) k++;
  return { k, cost: cost(k) };
};
export const SIZES = [1, 2, 3, 4, 5, 6, 7, 8];
export const COSTS = [3.4, 5.2, 6.3, 8.2, 9.4, 11.1, 12.3, 44];
