import { createRng } from "@/lib/quant/rng";

type Rng = ReturnType<typeof createRng>;

/** The variance of the lesson: pull 2 a year towards 0.04 (a volatility of 20%), start at 0.04. */
export const KAPPA = 2;
export const THETA = 0.04;

/** Feller's ratio. From 1 on, zero is never reached. */
export const ratio = (xi: number, kappa = KAPPA, theta = THETA) => (2 * kappa * theta) / (xi * xi);
export const average = (x0: number, t: number, kappa = KAPPA, theta = THETA) => theta + (x0 - theta) * Math.exp(-kappa * t);
export function varianceOf(x0: number, t: number, xi: number, kappa = KAPPA, theta = THETA): number {
  const e = Math.exp(-kappa * t);
  return ((x0 * xi * xi) / kappa) * (e - e * e) + ((theta * xi * xi) / (2 * kappa)) * (1 - e) ** 2;
}

/** Logarithm of the gamma function (Lanczos). */
export function logGamma(x: number): number {
  if (x < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * x)) - logGamma(1 - x);
  const c = [676.5203681218851, -1259.1392167224028, 771.3234287776531, -176.6150291621406, 12.507343278686905, -0.13857109526572012, 9.984369578019572e-6, 1.5056327351493116e-7];
  const y = x - 1;
  const sum = c.reduce((s, v, i) => s + v / (y + i + 1), 0.9999999999998099);
  const t = y + 7.5;
  return 0.5 * Math.log(2 * Math.PI) + (y + 0.5) * Math.log(t) - t + Math.log(sum);
}

/** Share of a gamma distribution with this shape (and rate 1) that lies below y. */
export function gammaCdf(shape: number, y: number): number {
  if (y <= 0) return 0;
  let term = Math.exp(shape * Math.log(y) - y - logGamma(shape + 1));
  let sum = term;
  for (let n = 1; n < 2000 && term > 1e-14 * sum; n++) {
    term *= y / (shape + n);
    sum += term;
  }
  return Math.min(sum, 1);
}

/** Density of the long-run distribution: gamma with Feller's ratio as its shape. */
export function longRunDensity(x: number, xi: number): number {
  const [shape, rate] = [ratio(xi), (2 * KAPPA) / (xi * xi)];
  return x > 0 ? Math.exp(shape * Math.log(rate) + (shape - 1) * Math.log(x) - rate * x - logGamma(shape)) : 0;
}

/** Poisson-weighted mixture of gammas: the exact distribution after a time t, from x0. */
function mixture(x0: number, t: number, xi: number, part: (shape: number, rate: number) => number): number {
  const c = (xi * xi * (1 - Math.exp(-KAPPA * t))) / (4 * KAPPA);
  const m = (x0 * Math.exp(-KAPPA * t)) / c / 2;
  let sum = 0;
  let weight = Math.exp(-m);
  for (let n = 0; n < 400; n++) {
    if (weight > 1e-12) sum += weight * part(ratio(xi) + n, 1 / (2 * c));
    weight *= m / (n + 1);
    if (n > m && weight < 1e-12) break;
  }
  return sum;
}
export const densityAfter = (x: number, x0: number, t: number, xi: number) =>
  x > 0 ? mixture(x0, t, xi, (shape, rate) => Math.exp(shape * Math.log(rate) + (shape - 1) * Math.log(x) - rate * x - logGamma(shape))) : 0;
export const chanceBelow = (x: number, x0: number, t: number, xi: number) => mixture(x0, t, xi, (shape, rate) => gammaCdf(shape, rate * x));

/** Chance that zero has been reached by time t. */
export function reachesZero(x0: number, t: number, xi: number, kappa = KAPPA, theta = THETA): number {
  const nu = 1 - ratio(xi, kappa, theta);
  return nu <= 1e-9 || t <= 0 ? 0 : 1 - gammaCdf(nu, (2 * kappa * x0) / (xi * xi * (Math.exp(kappa * t) - 1)));
}

/** Gamma draw with rate 1 (Marsaglia and Tsang). */
function gammaDraw(rng: Rng, shape: number): number {
  if (shape < 1) return gammaDraw(rng, shape + 1) * rng.uniform() ** (1 / shape);
  const d = shape - 1 / 3;
  const c = 1 / Math.sqrt(9 * d);
  for (;;) {
    const z = rng.normal();
    const v = (1 + c * z) ** 3;
    if (v > 0 && Math.log(rng.uniform()) < 0.5 * z * z + d - d * v + d * Math.log(v)) return d * v;
  }
}

/** Exact step over a time h: a noncentral chi-square, scaled. */
function exactStep(rng: Rng, x: number, h: number, xi: number): number {
  const c = (xi * xi * (1 - Math.exp(-KAPPA * h))) / (4 * KAPPA);
  const shape = ratio(xi);
  const lambda = (x * Math.exp(-KAPPA * h)) / c;
  if (shape > 0.5) return c * ((rng.normal() + Math.sqrt(lambda)) ** 2 + 2 * gammaDraw(rng, shape - 0.5));
  let n = 0;
  for (let p = rng.uniform(), limit = Math.exp(-lambda / 2); p > limit; p *= rng.uniform()) n++;
  return 2 * c * gammaDraw(rng, shape + n);
}

/** Chance that a path did not touch zero between two known points: a ratio of two Bessel functions. */
export function stayedAbove(x: number, y: number, h: number, xi: number): number {
  const nu = 1 - ratio(xi);
  if (nu <= 1e-9) return 1;
  const z = (2 * KAPPA * Math.sqrt(x * y)) / (xi * xi * Math.sinh((KAPPA * h) / 2));
  if (z > 18) return 1;
  const q = (z * z) / 4;
  let [a, b, up, down] = [1, 1, 1, 1];
  for (let m = 1; m < 200; m++) {
    a *= q / (m * (m + nu));
    b *= q / (m * (m - nu));
    up += a;
    down += b;
    if (a < 1e-14 * up && b < 1e-14 * down) break;
  }
  return Math.min(1, (Math.exp(2 * nu * Math.log(z / 2) + logGamma(1 - nu) - logGamma(1 + nu)) * up) / down);
}

export const SPAN = 2;
export const POINTS = 100;

export interface Run {
  x: Float64Array;
  /** first point at which zero has been reached */
  touch: number;
}

/** Exact paths over two years, with the first touch of zero between the points found exactly too. */
export function exactRuns(xi: number, x0: number, seed: number, count: number): Run[] {
  const rng = createRng(seed);
  const h = SPAN / POINTS;
  return Array.from({ length: count }, () => {
    const x = new Float64Array(POINTS + 1);
    x[0] = x0;
    let touch = Infinity;
    for (let i = 1; i <= POINTS; i++) {
      x[i] = exactStep(rng, x[i - 1], h, xi);
      if (touch === Infinity && rng.uniform() > stayedAbove(x[i - 1], x[i], h, xi)) touch = i;
    }
    return { x, touch };
  });
}

/** The step recipes of the lesson, over one year. NaN marks a path that asked for the root of a negative number. */
export function recipe(kind: string, xi: number, perYear: number, seed: number, count: number): Float64Array[] {
  const rng = createRng(seed);
  const h = 1 / perYear;
  return Array.from({ length: count }, () => {
    const shown = new Float64Array(perYear + 1);
    let x = THETA;
    shown[0] = x;
    for (let i = 1; i <= perYear; i++) {
      const seen = kind === "floor" ? Math.max(x, 0) : x;
      x += KAPPA * (THETA - seen) * h + xi * Math.sqrt(seen * h) * rng.normal();
      if (kind === "mirror") x = Math.abs(x);
      if (kind === "naive" && x < 0) x = NaN;
      shown[i] = kind === "floor" ? Math.max(x, 0) : x;
    }
    return shown;
  });
}

/** The running club: two beginners a month, and each member brings a friend or leaves. */
export const FRIEND = 0.1;
export const LEAVE = 0.14;
export const luckOf = (members: number) => Math.sqrt((FRIEND + LEAVE - (FRIEND - LEAVE) ** 2) * members);
export const MONTHS = 72;

export interface Club {
  members: Float64Array;
  /** friends brought and members gone in each month */
  friends: Float64Array;
  gone: Float64Array;
}

export function clubs(beginners: number, start: number, seed: number, count: number): Club[] {
  const rng = createRng(seed);
  return Array.from({ length: count }, () => {
    const [members, friends, gone] = [0, 1, 2].map(() => new Float64Array(MONTHS + 1));
    members[0] = start;
    for (let i = 1; i <= MONTHS; i++) {
      for (let k = 0; k < members[i - 1]; k++) {
        const u = rng.uniform();
        if (u < FRIEND) friends[i]++;
        else if (u < FRIEND + LEAVE) gone[i]++;
      }
      members[i] = members[i - 1] + beginners + friends[i] - gone[i];
    }
    return { members, friends, gone };
  });
}
/** Average size of the clubs after some months. */
export const clubAverage = (beginners: number, start: number, months: number) => {
  const level = beginners / (LEAVE - FRIEND);
  return level + (start - level) * (1 + FRIEND - LEAVE) ** months;
};
