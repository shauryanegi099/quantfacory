import { blackScholes, digital } from "@/lib/quant/options";
import { normPdf } from "@/lib/quant/normal";

/** Middle-of-the-strip rule. */
export function area(f: (x: number) => number, a: number, b: number, n = 2000): number {
  const w = (b - a) / n;
  let sum = 0;
  for (let i = 0; i < n; i++) sum += f(a + (i + 0.5) * w);
  return sum * w;
}

/** Trains: delay in minutes, exponential with the given mean. */
export const delayDensity = (x: number, mean: number) => (x < 0 ? 0 : Math.exp(-x / mean) / mean);
export const refund = (x: number, free: number) => 2 * Math.max(x - free, 0);
export const averageRefund = (mean: number, free: number) => 2 * mean * Math.exp(-free / mean);

/** Stock price in a year under the pricing probabilities Q: start 100, rate 5%. */
export const priceDensity = (S: number, sigma: number) => (S <= 0 ? 0 : normPdf((Math.log(S / 100) - 0.05 + (sigma * sigma) / 2) / sigma) / (S * sigma));
export const callPrice = (K: number, sigma = 0.2) => blackScholes({ S: 100, K, T: 1, r: 0.05, sigma });
/** Chance under Q that the call pays. */
export const chance = (K: number, sigma = 0.2) => digital({ S: 100, K, T: 1, r: 0.05, sigma }) * Math.exp(0.05);

/** Speed of a bus between two stops, in metres per second. The second trip overshoots and backs up. */
const line = (points: [number, number][]) => (s: number) => {
  for (let i = 1; i < points.length; i++) {
    const [[a, u], [b, v]] = [points[i - 1], points[i]];
    if (s <= b) return u + ((v - u) * (s - a)) / (b - a);
  }
  return points[points.length - 1][1];
};
export const TRIPS: Record<string, (s: number) => number> = {
  stops: line([[0, 0], [10, 15], [30, 15], [40, 0]]),
  back: line([[0, 0], [10, 15], [20, 15], [26, 0], [29, -4], [37, -4], [40, 0]]),
};
