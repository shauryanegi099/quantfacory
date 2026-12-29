import { createRng } from "@/lib/quant/rng";

/** Two moods. `begin` is the chance that the second one begins, `end` that it ends. */
export type Moods = { begin: number; end: number; mean: [number, number]; spread: [number, number] };

/** The market of lesson 4.3: calm days move by 1%, stormy ones by 3%. */
export const MARKET: Moods = { begin: 0.01, end: 0.05, mean: [0, 0], spread: [1, 3] };

/** Rising and falling moods, as an analyst might describe them. */
export const TRENDS: Moods = { begin: 0.05, end: 0.05, mean: [0.3, -0.3], spread: [1, 1] };

/**
 * Forward and backward pass. For each day the chance of the second mood:
 * `before` from earlier days only, `now` with the day itself, `later` with all days.
 */
export function beliefs(y: ArrayLike<number>, m: Moods) {
  const n = y.length;
  const [before, now, later, day, f0, f1] = Array.from({ length: 6 }, () => new Float64Array(n));
  let p = m.begin / (m.begin + m.end);
  let logLike = 0;
  for (let t = 0; t < n; t++) {
    f0[t] = Math.exp(-0.5 * ((y[t] - m.mean[0]) / m.spread[0]) ** 2) / m.spread[0];
    f1[t] = Math.exp(-0.5 * ((y[t] - m.mean[1]) / m.spread[1]) ** 2) / m.spread[1];
    before[t] = p;
    day[t] = (1 - p) * f0[t] + p * f1[t];
    now[t] = (p * f1[t]) / day[t];
    logLike += Math.log(day[t] / Math.sqrt(2 * Math.PI));
    p = now[t] * (1 - m.end) + (1 - now[t]) * m.begin;
  }
  let b0 = 1;
  let b1 = 1;
  for (let t = n - 1; t >= 0; t--) {
    later[t] = now[t] * b1;
    const w0 = (f0[t] * b0) / day[t];
    const w1 = (f1[t] * b1) / day[t];
    b0 = (1 - m.begin) * w0 + m.begin * w1;
    b1 = m.end * w0 + (1 - m.end) * w1;
  }
  return { before, now, later, logLike };
}

export const STORM_START = 40;
export const STORM_END = 70;
export const PATH_DAYS = 120;

/** 120 days with one storm. Its first day is always a move of 3%. */
export function oneStorm(seed: number) {
  const rng = createRng(seed);
  return Float64Array.from({ length: PATH_DAYS }, (_, t) => {
    const z = rng.normal();
    if (t === STORM_START) return 3;
    return t > STORM_START && t < STORM_END ? 3 * z : z;
  });
}

/** Days with rising and falling moods, or without any. */
export function trendDays(days: number, real: boolean, seed: number) {
  const rng = createRng(seed);
  let mood = 0;
  return Float64Array.from({ length: days }, () => {
    const u = rng.uniform();
    mood = mood ? (u < TRENDS.end ? 0 : 1) : u < TRENDS.begin ? 1 : 0;
    return (real ? TRENDS.mean[mood] : 0) + rng.normal();
  });
}

/** Ratio of a year: average over spread, times the root of 252. */
export function ratio(x: ArrayLike<number>) {
  let sum = 0;
  let squares = 0;
  for (let i = 0; i < x.length; i++) {
    sum += x[i];
    squares += x[i] ** 2;
  }
  const mean = sum / x.length;
  return (mean / Math.sqrt(squares / x.length - mean * mean)) * Math.sqrt(252);
}

/** Lloyd's rounds for sorted or unsorted numbers. Returns the centres before each round. */
export function kmeans(x: ArrayLike<number>, start: number[], rounds: number) {
  const path = [start];
  for (let r = 0; r < rounds; r++) {
    const c = path[r];
    const sum = c.map(() => 0);
    const count = c.map(() => 0);
    for (let i = 0; i < x.length; i++) {
      const g = nearest(x[i], c);
      sum[g] += x[i];
      count[g]++;
    }
    path.push(c.map((v, g) => (count[g] ? sum[g] / count[g] : v)));
  }
  return path;
}

export function nearest(v: number, centres: number[]) {
  let best = 0;
  for (let g = 1; g < centres.length; g++) if (Math.abs(v - centres[g]) < Math.abs(v - centres[best])) best = g;
  return best;
}

/** Average squared distance to the nearest centre, as a share of the variance. */
export function left(x: ArrayLike<number>, centres: number[]) {
  let mean = 0;
  for (let i = 0; i < x.length; i++) mean += x[i] / x.length;
  let near = 0;
  let all = 0;
  for (let i = 0; i < x.length; i++) {
    near += (x[i] - centres[nearest(x[i], centres)]) ** 2;
    all += (x[i] - mean) ** 2;
  }
  return near / all;
}

/** The same share for endless data: two normal hills with spread 1 and centres `gap` apart. */
export function exactLeft(gap: number, k: number) {
  const n = 8001;
  const width = 6 + gap / 2;
  const at = Array.from({ length: n }, (_, i) => -width + (2 * width * i) / (n - 1));
  const w = at.map((v) => Math.exp(-0.5 * (v - gap / 2) ** 2) + Math.exp(-0.5 * (v + gap / 2) ** 2));
  let c = Array.from({ length: k }, (_, g) => (g - (k - 1) / 2) * (1 + gap / 4));
  for (let r = 0; r < 300; r++) {
    const sum = c.map(() => 0);
    const mass = c.map(() => 0);
    at.forEach((v, i) => {
      const g = nearest(v, c);
      sum[g] += w[i] * v;
      mass[g] += w[i];
    });
    c = c.map((_, g) => sum[g] / mass[g]);
  }
  const total = w.reduce((a, b) => a + b, 0);
  const near = at.reduce((s, v, i) => s + w[i] * (v - c[nearest(v, c)]) ** 2, 0) / total;
  return near / (1 + (gap / 2) ** 2);
}
