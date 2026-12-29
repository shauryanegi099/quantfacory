import { createRng } from "@/lib/quant/rng";

/** Log of the gamma function for x > 0: Stirling's series after moving x above 7. */
function lgamma(x: number): number {
  let shift = 0;
  let z = x;
  while (z < 7) shift -= Math.log(z++);
  const i = 1 / (z * z);
  return shift + (z - 0.5) * Math.log(z) - z + 0.9189385332046727 + (1 / 12 - (1 / 360 - i / 1260) * i) / z;
}

/** Two hills. Only the shape matters: the walk never needs the area. */
export const hills = (x: number) => 0.65 * bell(x, 3, 0.8) + 0.35 * bell(x, 6.5, 1.1);
const bell = (x: number, m: number, s: number) => Math.exp((-(x - m) * (x - m)) / (2 * s * s)) / (s * Math.sqrt(2 * Math.PI));

export interface Walk {
  places: Float64Array;
  accepted: number;
}

export function walk(density: (x: number) => number, start: number, step: number, n: number, seed: number): Walk {
  const rng = createRng(seed);
  const places = new Float64Array(n);
  let [x, here, accepted] = [start, density(start), 0];
  for (let i = 0; i < n; i++) {
    const to = x + step * rng.normal();
    const there = density(to);
    if (rng.uniform() * here < there) {
      x = to;
      here = there;
      accepted++;
    }
    places[i] = x;
  }
  return { places, accepted: accepted / n };
}

/** Share of accepted steps when both the target and the step are normal; the step is in units of the target's spread. */
export const acceptance = (step: number) => (2 / Math.PI) * Math.atan(2 / step);

/** What one step is worth in independent draws, for the mean of a normal target. Solved on a grid, no simulation. */
export function worth(step: number, m = 161): number {
  const dx = 9 / (m - 1);
  const xs = Float64Array.from({ length: m }, (_, i) => -4.5 + i * dx);
  const pi = xs.map((x) => Math.exp((-x * x) / 2));
  const total = pi.reduce((a, b) => a + b, 0);
  for (let i = 0; i < m; i++) pi[i] /= total;
  const spread = step / dx;
  const kernel = Float64Array.from({ length: m }, (_, k) => Math.exp((-k * k) / (2 * spread * spread)));
  // so many steps leave the grid that they would be refused anyway
  const norm = 1 / (spread * Math.sqrt(2 * Math.PI));
  const a = Array.from({ length: m }, (_, i) => {
    const row = new Float64Array(m + 1);
    let out = 0;
    for (let j = 0; j < m; j++) {
      if (j === i) continue;
      const p = kernel[Math.abs(i - j)] * norm * Math.min(1, pi[j] / pi[i]);
      row[j] = -p;
      out += p;
    }
    row[i] = out;
    for (let j = 0; j < m; j++) row[j] += pi[j];
    row[m] = xs[i];
    return row;
  });
  for (let c = 0; c < m; c++) {
    for (let r = c + 1; r < m; r++) {
      const f = a[r][c] / a[c][c];
      if (f === 0) continue;
      for (let j = c; j <= m; j++) a[r][j] -= f * a[c][j];
    }
  }
  const h = new Float64Array(m);
  for (let i = m - 1; i >= 0; i--) {
    let s = a[i][m];
    for (let j = i + 1; j < m; j++) s -= a[i][j] * h[j];
    h[i] = s / a[i][i];
  }
  let [variance, cross] = [0, 0];
  for (let i = 0; i < m; i++) {
    variance += pi[i] * xs[i] * xs[i];
    cross += pi[i] * xs[i] * h[i];
  }
  return variance / (2 * cross - variance);
}

export interface Cloud {
  scale: Float64Array;
  tail: Float64Array;
  /** The return in % that is undercut on one day in 1000. */
  worst: Float64Array;
}

export function heavyDays(n: number, index: number, seed: number): Float64Array {
  const rng = createRng(seed);
  return Float64Array.from({ length: n }, () => {
    let chi = 0;
    for (let k = 0; k < index; k++) chi += rng.normal() ** 2;
    return rng.normal() / Math.sqrt(chi / index);
  });
}

/** Lower tail quantile of Student's t for any index, by bisection on a series-free integral of the tail. */
export function tailPoint(index: number, p = 0.001): number {
  const c = Math.exp(lgamma((index + 1) / 2) - lgamma(index / 2)) / Math.sqrt(index * Math.PI);
  const beyond = (x: number) => {
    // the area beyond x with u = x / v, v from 0 to 1
    let s = 0;
    const n = 64;
    for (let i = 0; i < n; i++) {
      const v = (i + 0.5) / n;
      const z = x / v;
      s += (c * (1 + (z * z) / index) ** (-(index + 1) / 2) * x) / (v * v) / n;
    }
    return s;
  };
  let [lo, hi] = [0.5, 200];
  for (let i = 0; i < 40; i++) {
    const mid = Math.sqrt(lo * hi);
    if (beyond(mid) > p) lo = mid;
    else hi = mid;
  }
  return -Math.sqrt(lo * hi);
}

/** Walk through scale and tail index of returns with the middle 0. */
export function cloud(days: Float64Array, n: number, seed: number, start: [number, number]): Cloud {
  const rng = createRng(seed);
  const squares = days.map((y) => y * y);
  const logP = (a: number, b: number) => {
    const nu = Math.exp(b);
    const q = Math.exp(-2 * a) / nu;
    let bend = 0;
    for (let i = 0; i < squares.length; i++) bend += Math.log1p(squares[i] * q);
    return squares.length * (lgamma((nu + 1) / 2) - lgamma(nu / 2) - b / 2 - a) - ((nu + 1) / 2) * bend - (a * a) / 2 - (b - Math.log(8)) ** 2 / (2 * 0.64);
  };
  const out: Cloud = { scale: new Float64Array(n), tail: new Float64Array(n), worst: new Float64Array(n) };
  const shrink = Math.sqrt(500 / squares.length);
  let [a, b] = [Math.log(start[0]), Math.log(start[1])];
  let here = logP(a, b);
  const points = new Map<number, number>();
  const quick = (nu: number) => {
    const key = Math.round(40 * Math.log(nu));
    if (!points.has(key)) points.set(key, tailPoint(Math.exp(key / 40)));
    return points.get(key)!;
  };
  for (let i = 0; i < n; i++) {
    const c = a + 0.06 * shrink * rng.normal();
    const d = b + 0.3 * shrink * rng.normal();
    const there = logP(c, d);
    if (Math.log(rng.uniform()) < there - here) [a, b, here] = [c, d, there];
    out.scale[i] = Math.exp(a);
    out.tail[i] = Math.exp(b);
    out.worst[i] = out.scale[i] * quick(out.tail[i]);
  }
  return out;
}

export function quantiles(v: ArrayLike<number>, ps: number[]): number[] {
  const s = Float64Array.from(v).sort();
  return ps.map((p) => s[Math.min(s.length - 1, Math.floor(p * s.length))]);
}
