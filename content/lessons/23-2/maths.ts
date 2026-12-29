import { createRng } from "@/lib/quant/rng";

export const N = 100;

export const edges = (q: number): [number, number] => [(1 - Math.sqrt(q)) ** 2, (1 + Math.sqrt(q)) ** 2];

/** Marchenko-Pastur density for q < 1. */
export function density(x: number, q: number): number {
  const [a, b] = edges(q);
  return x <= a || x >= b ? 0 : Math.sqrt((b - x) * (x - a)) / (2 * Math.PI * q * x);
}

/** Eigenvalues in rising order and the vectors in the columns of `vectors` (row-major), for a symmetric matrix. Householder and QL. */
export function eigen(matrix: Float64Array, n: number): { values: Float64Array; vectors: Float64Array } {
  const V = Float64Array.from(matrix);
  const d = new Float64Array(n);
  const e = new Float64Array(n);
  const at = (i: number, j: number) => i * n + j;
  for (let j = 0; j < n; j++) d[j] = V[at(n - 1, j)];
  for (let i = n - 1; i > 0; i--) {
    let scale = 0;
    let h = 0;
    for (let k = 0; k < i; k++) scale += Math.abs(d[k]);
    if (scale === 0) {
      e[i] = d[i - 1];
      for (let j = 0; j < i; j++) {
        d[j] = V[at(i - 1, j)];
        V[at(i, j)] = 0;
        V[at(j, i)] = 0;
      }
    } else {
      for (let k = 0; k < i; k++) {
        d[k] /= scale;
        h += d[k] * d[k];
      }
      let f = d[i - 1];
      let g = f > 0 ? -Math.sqrt(h) : Math.sqrt(h);
      e[i] = scale * g;
      h -= f * g;
      d[i - 1] = f - g;
      for (let j = 0; j < i; j++) e[j] = 0;
      for (let j = 0; j < i; j++) {
        f = d[j];
        V[at(j, i)] = f;
        g = e[j] + V[at(j, j)] * f;
        for (let k = j + 1; k < i; k++) {
          g += V[at(k, j)] * d[k];
          e[k] += V[at(k, j)] * f;
        }
        e[j] = g;
      }
      f = 0;
      for (let j = 0; j < i; j++) {
        e[j] /= h;
        f += e[j] * d[j];
      }
      const hh = f / (h + h);
      for (let j = 0; j < i; j++) e[j] -= hh * d[j];
      for (let j = 0; j < i; j++) {
        f = d[j];
        g = e[j];
        for (let k = j; k < i; k++) V[at(k, j)] -= f * e[k] + g * d[k];
        d[j] = V[at(i - 1, j)];
        V[at(i, j)] = 0;
      }
    }
    d[i] = h;
  }
  for (let i = 0; i < n - 1; i++) {
    V[at(n - 1, i)] = V[at(i, i)];
    V[at(i, i)] = 1;
    const h = d[i + 1];
    if (h !== 0) {
      for (let k = 0; k <= i; k++) d[k] = V[at(k, i + 1)] / h;
      for (let j = 0; j <= i; j++) {
        let g = 0;
        for (let k = 0; k <= i; k++) g += V[at(k, i + 1)] * V[at(k, j)];
        for (let k = 0; k <= i; k++) V[at(k, j)] -= g * d[k];
      }
    }
    for (let k = 0; k <= i; k++) V[at(k, i + 1)] = 0;
  }
  for (let j = 0; j < n; j++) {
    d[j] = V[at(n - 1, j)];
    V[at(n - 1, j)] = 0;
  }
  V[at(n - 1, n - 1)] = 1;
  e.copyWithin(0, 1);
  e[n - 1] = 0;
  let f = 0;
  let tst = 0;
  for (let l = 0; l < n; l++) {
    tst = Math.max(tst, Math.abs(d[l]) + Math.abs(e[l]));
    let m = l;
    while (m < n - 1 && Math.abs(e[m]) > 2.2e-16 * tst) m++;
    if (m > l) {
      do {
        let g = d[l];
        let p = (d[l + 1] - g) / (2 * e[l]);
        let r = Math.hypot(p, 1);
        if (p < 0) r = -r;
        d[l] = e[l] / (p + r);
        d[l + 1] = e[l] * (p + r);
        const dl1 = d[l + 1];
        let h = g - d[l];
        for (let i = l + 2; i < n; i++) d[i] -= h;
        f += h;
        p = d[m];
        let [c, c2, c3, s, s2] = [1, 1, 1, 0, 0];
        const el1 = e[l + 1];
        for (let i = m - 1; i >= l; i--) {
          c3 = c2;
          c2 = c;
          s2 = s;
          g = c * e[i];
          h = c * p;
          r = Math.hypot(p, e[i]);
          e[i + 1] = s * r;
          s = e[i] / r;
          c = p / r;
          p = c * d[i] - s * g;
          d[i + 1] = h + s * (c * g + s * d[i]);
          for (let k = 0; k < n; k++) {
            h = V[at(k, i + 1)];
            V[at(k, i + 1)] = s * V[at(k, i)] + c * h;
            V[at(k, i)] = c * V[at(k, i)] - s * h;
          }
        }
        p = (-s * s2 * c3 * el1 * e[l]) / dl1;
        e[l] = s * p;
        d[l] = c * p;
      } while (Math.abs(e[l]) > 2.2e-16 * tst);
    }
    d[l] += f;
    e[l] = 0;
  }
  const order = Array.from({ length: n }, (_, i) => i).sort((a, b) => d[a] - d[b]);
  const vectors = new Float64Array(n * n);
  order.forEach((from, to) => {
    for (let k = 0; k < n; k++) vectors[at(k, to)] = V[at(k, from)];
  });
  return { values: Float64Array.from(order, (i) => d[i]), vectors };
}

/** Days of independent normal numbers, one row per day. */
export function normals(days: number, n: number, seed: number): Float64Array {
  const rng = createRng(seed);
  return Float64Array.from({ length: days * n }, () => rng.normal());
}

/** Average products of the first `days` rows. */
function products(x: Float64Array, days: number, n: number, from?: { sums: Float64Array; days: number }): Float64Array {
  const s = from ? from.sums : new Float64Array(n * n);
  for (let t = from?.days ?? 0; t < days; t++) {
    const row = t * n;
    for (let i = 0; i < n; i++) {
      const v = x[row + i];
      for (let j = 0; j <= i; j++) s[i * n + j] += v * x[row + j];
    }
  }
  return s;
}

function correlation(sums: Float64Array, n: number): Float64Array {
  const c = new Float64Array(n * n);
  for (let i = 0; i < n; i++) {
    for (let j = 0; j <= i; j++) {
      c[i * n + j] = c[j * n + i] = sums[i * n + j] / Math.sqrt(sums[i * n + i] * sums[j * n + j]);
    }
  }
  return c;
}

/** Eigenvalues of the correlations of pure noise after each number of days in `at` (rising). */
export function noiseByDays(at: number[], seed: number, wild = false): Float64Array[] {
  const x = normals(at[at.length - 1], N, seed);
  if (wild) {
    // on wild days all assets move more: Student days with index 10
    const rng = createRng(seed + 1000);
    for (let t = 0; t < x.length / N; t++) {
      let chi = 0;
      for (let k = 0; k < 10; k++) chi += rng.normal() ** 2;
      const size = Math.sqrt(8 / chi);
      for (let i = 0; i < N; i++) x[t * N + i] *= size;
    }
  }
  const sums = new Float64Array(N * N);
  let done = 0;
  return at.map((days) => {
    products(x, days, N, { sums, days: done });
    done = days;
    return eigen(correlation(sums, N), N).values;
  });
}

export interface Climb {
  values: Float64Array;
  /** Square of the cosine between the true and the measured direction. */
  seen: number;
}

/** Noise plus one common direction whose true eigenvalue is `strength`. The noise is the same for all strengths. */
export function climb(strengths: number[], days: number, seed: number): Climb[] {
  const base = products(normals(days, N, seed), days, N);
  return strengths.map((l) => {
    const root = Math.sqrt(l);
    const s = new Float64Array(N * N);
    for (let i = 0; i < N; i++) for (let j = 0; j <= i; j++) s[i * N + j] = s[j * N + i] = (base[i * N + j] / days) * (i === 0 ? l : j === 0 ? root : 1);
    const { values, vectors } = eigen(s, N);
    return { values, seen: vectors[N - 1] ** 2 };
  });
}

/** Where a true eigenvalue is seen, and how much of its direction, for large matrices. */
export const seenAt = (l: number, q: number) => (l > 1 + Math.sqrt(q) ? l * (1 + q / (l - 1)) : edges(q)[1]);
export const seenDirection = (l: number, q: number) => (l > 1 + Math.sqrt(q) ? (1 - q / (l - 1) ** 2) / (1 + q / (l - 1)) : 0);

/** One market that moves the assets by 0.5 ± spread, and five groups. */
export function trueMarket(spread = 0.3, parts = 5, group = 0.15): Float64Array {
  const c = new Float64Array(N * N);
  const move = Float64Array.from({ length: N }, (_, i) => 0.5 + spread * ((2 * i) / (N - 1) - 1));
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) c[i * N + j] = i === j ? 1 : move[i] * move[j] + (i % parts === j % parts ? group : 0);
  return c;
}

/** Lower triangle L with L Lᵀ = matrix. */
function cholesky(m: Float64Array, n: number): Float64Array {
  const l = new Float64Array(n * n);
  for (let i = 0; i < n; i++) {
    for (let j = 0; j <= i; j++) {
      let s = m[i * n + j];
      for (let k = 0; k < j; k++) s -= l[i * n + k] * l[j * n + k];
      l[i * n + j] = i === j ? Math.sqrt(s) : s / l[j * n + j];
    }
  }
  return l;
}

function leastRisk(m: Float64Array, n: number): Float64Array {
  const l = cholesky(m, n);
  const w = new Float64Array(n).fill(1);
  for (let i = 0; i < n; i++) {
    for (let k = 0; k < i; k++) w[i] -= l[i * n + k] * w[k];
    w[i] /= l[i * n + i];
  }
  for (let i = n - 1; i >= 0; i--) {
    for (let k = i + 1; k < n; k++) w[i] -= l[k * n + i] * w[k];
    w[i] /= l[i * n + i];
  }
  const total = w.reduce((a, b) => a + b, 0);
  return w.map((v) => v / total);
}

const risk = (w: Float64Array, m: Float64Array, n: number) => {
  let s = 0;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) s += w[i] * m[i * n + j] * w[j];
  return Math.sqrt(s);
};

function cleaned(c: Float64Array, q: number): Float64Array {
  const { values, vectors } = eigen(c, N);
  const top = edges(q)[1];
  const inside = values.filter((v) => v < top);
  const middle = inside.reduce((a, b) => a + b, 0) / inside.length;
  const m = new Float64Array(N * N);
  // the average on all directions, and the rest on the ones above the band
  for (let i = 0; i < N; i++) m[i * N + i] = middle;
  for (let k = inside.length; k < N; k++) for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) m[i * N + j] += (values[k] - middle) * vectors[i * N + k] * vectors[j * N + k];
  const d = Float64Array.from({ length: N }, (_, i) => Math.sqrt(m[i * N + i]));
  return m.map((v, at) => v / d[Math.floor(at / N)] / d[at % N]);
}

export interface Row {
  promised: number;
  real: number;
  cleaned: number;
}

/** Risk of the least-risk portfolio after each number of days: what the matrix says, what is true, and what cleaning gives. */
export function promises(at: number[], seed: number, spread = 0.3): { rows: Row[]; best: number; equal: number } {
  const truth = trueMarket(spread);
  const root = cholesky(truth, N);
  const z = normals(at[at.length - 1], N, seed);
  const x = new Float64Array(z.length);
  for (let t = 0; t < z.length / N; t++) for (let i = 0; i < N; i++) for (let k = 0; k <= i; k++) x[t * N + i] += root[i * N + k] * z[t * N + k];
  const sums = new Float64Array(N * N);
  let done = 0;
  const rows = at.map((days) => {
    products(x, days, N, { sums, days: done });
    done = days;
    const c = correlation(sums, N);
    const w = leastRisk(c, N);
    return { promised: risk(w, c, N), real: risk(w, truth, N), cleaned: risk(leastRisk(cleaned(c, N / days), N), truth, N) };
  });
  return { rows, best: risk(leastRisk(truth, N), truth, N), equal: risk(new Float64Array(N).fill(1 / N), truth, N) };
}
