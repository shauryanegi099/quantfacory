import { brownianPath, partition } from "@/lib/engine/sims";
import { createRng } from "@/lib/quant/rng";

/** The rink: 20 m a side at the start, and moves whose squares add up to 60 in the wobbling cases. */
export const SIDE = 20;
export const SQUARES = 60;

/** Side of the rink after each move. */
export function sides(kind: string, moves: number, seed: number): Float64Array {
  if (kind === "back") return Float64Array.from({ length: moves + 1 }, (_, i) => SIDE + (i % 2));
  if (kind === "grow") return Float64Array.from({ length: moves + 1 }, (_, i) => SIDE + (10 * i) / moves);
  return brownianPath(moves, SQUARES, seed).map((b) => SIDE + b);
}

/** Running total of slope × move, with the slope taken before each move, starting from f(x₀). */
export function rebuilt(x: ArrayLike<number>, f: (x: number) => number, slope: (x: number) => number): Float64Array {
  const out = new Float64Array(x.length);
  out[0] = f(x[0]);
  for (let i = 1; i < x.length; i++) out[i] = out[i - 1] + slope(x[i - 1]) * (x[i] - x[i - 1]);
  return out;
}

export const FUNCTIONS: Record<string, { name: string; f: (x: number) => number; slope: (x: number) => number }> = {
  square: { name: "x²", f: (x) => x * x, slope: (x) => 2 * x },
  exp: { name: "eˣ", f: Math.exp, slope: Math.exp },
  sin: { name: "sin x", f: Math.sin, slope: Math.cos },
};

export const MAX = 12;
export const FINE = 2 ** MAX;
export const smoothPath = () => Float64Array.from({ length: FINE + 1 }, (_, i) => 0.9 * Math.sin((6 * i) / FINE) + (0.9 * i) / FINE);

/** Average distance between f along the path and the line rebuilt from the cut points. */
export function distance(path: Float64Array, fn: string, level: number): number {
  const { f, slope } = FUNCTIONS[fn];
  const x = partition(level, MAX).map((c) => path[c]);
  const line = rebuilt(x, f, slope);
  return x.reduce((s, v, i) => s + Math.abs(f(v) - line[i]), 0) / (x.length - 1);
}

/** Sellers who hedge a contract on the square of a price: starts at 100, spread 20 after a year. */
export const PRICE = 100;
export const VOL = 20;

/** Sum of squared price moves of many sellers, for 1, 2, 4, … trades a year, on the same paths. */
export function sellers(count: number, levels: number, seed: number): { paths: Float32Array[]; lost: Float64Array[] } {
  const n = 2 ** levels;
  const rng = createRng(seed);
  const s = VOL / Math.sqrt(n);
  const lost = Array.from({ length: levels + 1 }, () => new Float64Array(count));
  const paths: Float32Array[] = [];
  const x = new Float64Array(n + 1);
  for (let i = 0; i < count; i++) {
    for (let k = 1; k <= n; k++) x[k] = x[k - 1] + s * rng.normal();
    for (let level = 0; level <= levels; level++) {
      const stride = 2 ** (levels - level);
      let sum = 0;
      for (let k = stride; k <= n; k += stride) sum += (x[k] - x[k - stride]) ** 2;
      lost[level][i] = sum;
    }
    if (i < 12) paths.push(Float32Array.from(x));
  }
  return { paths, lost };
}
