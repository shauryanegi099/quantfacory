import { normCdf, normPdf } from "@/lib/quant/normal";

/** Four shapes with mean 0 and standard deviation 1. */
export interface Shape {
  name: string;
  /** density at x. The worst case has none: it is three spikes */
  density?: (x: number) => number;
  /** P(|X| ≥ k) for k ≥ 1 */
  tail: (k: number) => number;
}

export const SHAPES: Record<string, Shape> = {
  worst: { name: "Worst case: three values", tail: (k) => 1 / (k * k) },
  normal: { name: "Bell curve", density: normPdf, tail: (k) => 2 * normCdf(-k) },
  // Student t with 3 degrees of freedom, rescaled to standard deviation 1
  fat: { name: "Fat tails", density: (x) => 2 / Math.PI / (1 + x * x) ** 2, tail: (k) => 1 - (2 / Math.PI) * (k / (1 + k * k) + Math.atan(k)) },
  wait: { name: "Waiting time", density: (x) => (x < -1 ? 0 : Math.exp(-1 - x)), tail: (k) => Math.exp(-1 - k) },
};

/**
 * 100 calls that all took `mean` minutes. One after another, `late` of them are moved out to `line`,
 * and the minutes this costs are taken from the last calls in the list. The average never changes.
 */
export function pushLate(n: number, mean: number, line: number, late: number): Float64Array {
  const x = new Float64Array(n).fill(mean);
  let owed = 0;
  for (let i = 0; i < n && i < late; i++) {
    const move = Math.min(late - i, 1) * (line - mean);
    x[i] += move;
    owed += move;
  }
  for (let j = n - 1; j >= 0 && owed > 1e-12; j--) {
    const cut = Math.min(owed, mean);
    x[j] -= cut;
    owed -= cut;
  }
  return x;
}

/** The most calls that fit: 100 × mean / line, rounded down. */
export const mostLate = (n: number, mean: number, line: number) => Math.min(n, Math.floor((n * mean) / line + 1e-9));
