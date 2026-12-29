import { cirZero, vasicekZero } from "@/lib/quant/rates";

/** Two short rates with the same pull, the same level and the same long-run spread. */
export const PULL = 0.5;

/** Luck of the Vasicek rate and of the CIR rate that gives the long-run standard deviation `spread` around `level`. */
export const luck = (level: number, spread: number, pull = PULL) => ({ sigma: spread * Math.sqrt(2 * pull), xi: spread * Math.sqrt((2 * pull) / level) });

/** Chance that a Vasicek rate is below `x` at time t. */
export function normalBelow(x: number, t: number, r0: number, level: number, sigma: number, pull = PULL): number {
  const mean = level + (r0 - level) * Math.exp(-pull * t);
  const sd = sigma * Math.sqrt(-Math.expm1(-2 * pull * t) / (2 * pull));
  return sd > 0 ? phi((x - mean) / sd) : 0;
}

/** Normal distribution function, by Simpson's rule on the density. */
export function phi(z: number): number {
  const n = 200;
  const h = z / n;
  let s = 0;
  for (let i = 0; i <= n; i++) s += (i === 0 || i === n ? 1 : i % 2 ? 4 : 2) * Math.exp(-0.5 * (i * h) ** 2);
  return 0.5 + (s * h) / 3 / Math.sqrt(2 * Math.PI);
}

/** Both rates from the same normal numbers, in small steps. Rows are paths. */
export function twins(normal: () => number, paths: number, years: number, perYear: number, level: number, spread: number) {
  const { sigma, xi } = luck(level, spread);
  const n = years * perYear;
  const dt = 1 / perYear;
  const root = Math.sqrt(dt);
  const feller = 2 * PULL * level >= xi ** 2 * (1 - 1e-9);
  const push = (4 * PULL * level - xi ** 2) / 8;
  const grow = 1 + (PULL * dt) / 2;
  const a = Array.from({ length: paths }, () => new Float64Array(n + 1));
  const b = Array.from({ length: paths }, () => new Float64Array(n + 1));
  for (let k = 0; k < paths; k++) {
    let u = level;
    let hidden = level;
    a[k][0] = b[k][0] = level;
    for (let i = 1; i <= n; i++) {
      const z = normal() * root;
      u += PULL * (level - u) * dt + sigma * z;
      if (feller) {
        // implicit step for the root of the rate: it stays above zero, as the true rate does
        const w = Math.sqrt(hidden) + (xi * z) / 2;
        const y = (w + Math.sqrt(w * w + 4 * grow * push * dt)) / (2 * grow);
        hidden = y * y;
      } else {
        const up = Math.max(hidden, 0);
        hidden += PULL * (level - up) * dt + xi * Math.sqrt(up) * z;
      }
      a[k][i] = u;
      b[k][i] = Math.max(hidden, 0);
    }
  }
  return { a, b };
}

/** Long-run density of the CIR rate, a gamma distribution. */
export function gammaDensity(x: number, level: number, spread: number): number {
  const shape = (level / spread) ** 2;
  const scale = spread ** 2 / level;
  if (x <= 0) return 0;
  return Math.exp((shape - 1) * Math.log(x / scale) - x / scale - logGamma(shape)) / scale;
}
function logGamma(x: number): number {
  let shift = 0;
  while (x < 8) shift -= Math.log(x++);
  return shift + (x - 0.5) * Math.log(x) - x + 0.5 * Math.log(2 * Math.PI) + 1 / (12 * x) - 1 / (360 * x ** 3);
}

export const vasicekRate = (T: number, r0: number, kappa: number, theta: number, sigma: number) => -Math.log(vasicekZero(T, { r0, kappa, theta, sigma })) / T;
export const cirRate = (T: number, r0: number, kappa: number, theta: number, xi: number) => -Math.log(cirZero(T, { r0, kappa, theta, sigma: xi })) / T;

/** How many points the zero rate over T years moves when the short rate moves by one point. */
export const reach = (T: number, kappa: number) => -Math.expm1(-kappa * T) / kappa / T;

/** Zero rate over T years from the average price over simulated rates, in quarters, with every path and its mirror image. */
export function fromPaths(normal: () => number, pairs: number, years: number, level: number, kappa: number, sigma: number) {
  const n = years * 4;
  const dt = 0.25;
  const keep = Math.exp(-kappa * dt);
  const sd = sigma * Math.sqrt(-Math.expm1(-2 * kappa * dt) / (2 * kappa));
  const price = new Float64Array(n + 1);
  price[0] = 1;
  const shown: Float64Array[] = [];
  for (let k = 0; k < pairs; k++) {
    let x = 0;
    let area = 0;
    const path = k < 24 ? new Float64Array(n + 1).fill(level) : null;
    for (let i = 1; i <= n; i++) {
      const next = x * keep + sd * normal();
      area += ((x + next) / 2) * dt;
      x = next;
      price[i] += (Math.exp(-area) + Math.exp(area)) / 2 / pairs;
      if (path) path[i] = level + (k % 2 ? -x : x);
    }
    if (path) shown.push(path);
  }
  const rate = price.map((p, i) => (i ? level - Math.log(p) / (i * dt) : level));
  return { rate, shown };
}
