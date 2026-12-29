import { normCdf } from "@/lib/quant/normal";

/** Chance that a Brownian path without drift touches a level at the distance z, counted in typical moves of the whole period. */
export const touch = (z: number) => 2 * normCdf(-Math.abs(z));

/** The same for a level a > 0, a drift and one unit of time. */
export const touchWithDrift = (a: number, drift: number) => normCdf(drift - a) + Math.exp(2 * drift * a) * normCdf(-a - drift);

const known = new Map<string, number>();
/** Chance that a level at the distance z is passed at one of n evenly spaced looks. Exact up to the grid: the density of the paths not yet seen beyond the level is carried from look to look. */
export function seen(z: number, n: number): number {
  const key = `${z}/${n}`;
  const old = known.get(key);
  if (old !== undefined) return old;
  const s = 1 / Math.sqrt(n);
  const low = -6;
  const m = Math.max(400, Math.ceil(((z - low) / s) * (n < 100 ? 12 : 6)));
  const dx = (z - low) / m;
  // midpoint cells, and the kernel as a function of the distance in cells
  const x = Float64Array.from({ length: m }, (_, i) => low + (i + 0.5) * dx);
  const bell = (d: number) => (Math.exp((-d * d) / (2 * s * s)) / (s * Math.sqrt(2 * Math.PI))) * dx;
  const kernel = Float64Array.from({ length: m }, (_, d) => bell(d * dx));
  const reach = Math.min(m - 1, Math.ceil((8 * s) / dx));
  let f = x.map((v) => bell(v));
  for (let k = 1; k < n; k++) {
    const next = new Float64Array(m);
    for (let i = 0; i < m; i++) {
      let sum = 0;
      for (let j = Math.max(0, i - reach); j <= Math.min(m - 1, i + reach); j++) sum += kernel[Math.abs(i - j)] * f[j];
      next[i] = sum;
    }
    f = next;
  }
  const answer = 1 - f.reduce((a, v) => a + v, 0);
  known.set(key, answer);
  return answer;
}

/** The size of the correction for n looks: -zeta(1/2)/sqrt(2 pi) typical moves between two looks. */
export const SHIFT = 0.5825971579;
export const seenByRule = (z: number, n: number) => touch(z + SHIFT / Math.sqrt(n));

/** Average number of steps of a fair walk until it is `down` below or `up` above its start. */
export const averageExit = (down: number, up: number) => down * up;
/** Average of min(T, t) for a fair walk that ends only at the distance a, for large t (Brownian formula). */
export function averageWatched(a: number, t: number): number {
  const z = a / Math.sqrt(t);
  const density = Math.exp((-z * z) / 2) / Math.sqrt(2 * Math.PI);
  // the integral of P(|B_s| < a) over s from 0 to t
  return t * (1 - touch(z)) + 2 * a * Math.sqrt(t) * density - a * a * touch(z);
}
