import { blackScholes, greeks } from "@/lib/quant/options";
import { createRng } from "@/lib/quant/rng";

/** A garden path of 40 metres: how far it lies from the straight line, in metres. */
export const PATH = 40;
export const CORNER = 23.7;
export const garden = (x: number, corner: boolean) => 2 * Math.sin((2 * Math.PI * x) / PATH) + (corner ? 0.25 * Math.abs(x - CORNER) : 0);

/** Posts of a fence with n straight panels. One post can be moved onto the corner. */
export function posts(n: number, onCorner: boolean) {
  const at = Float64Array.from({ length: n + 1 }, (_, i) => (PATH * i) / n);
  if (onCorner && n > 1) {
    let best = 1;
    for (let i = 1; i < n; i++) if (Math.abs(at[i] - CORNER) < Math.abs(at[best] - CORNER)) best = i;
    at[best] = CORNER;
  }
  return at;
}

/** Largest distance between the path and the fence. */
export function largestGap(at: Float64Array, corner: boolean, steps = 60) {
  let worst = 0;
  for (let i = 0; i + 1 < at.length; i++) {
    const a = garden(at[i], corner);
    const b = garden(at[i + 1], corner);
    for (let j = 1; j < steps; j++) {
      const f = j / steps;
      worst = Math.max(worst, Math.abs(garden(at[i] + f * (at[i + 1] - at[i]), corner) - a - f * (b - a)));
    }
  }
  return worst;
}

export const STRIKE = 100;
/** The price that the networks learn: a call with one year to go, volatility 20%, no interest. */
export const truePrice = (s: number) => blackScholes({ S: s, K: STRIKE, T: 1, r: 0, sigma: 0.2 });
export const UNITS = 6;
export const STEPS = 30;
/** Half width of the range of share prices with examples, around 100. */
export const NARROW = 20;
export const WIDE = 60;

/** One network with one input: its numbers are w, b, v for each unit, then c. */
export function answer(q: Float64Array, s: number, half = NARROW) {
  const x = (s - 100) / half;
  let y = q[3 * UNITS];
  for (let j = 0; j < UNITS; j++) y += q[2 * UNITS + j] * Math.tanh(q[j] * x + q[UNITS + j]);
  return y;
}

/** Trains on evenly spaced share prices around 100. Returns the numbers after each step. */
export function train(seed: number, half = NARROW, steps = STEPS, examples = 41) {
  const rng = createRng(seed);
  const size = 3 * UNITS + 1;
  const xs = Array.from({ length: examples }, (_, i) => 100 - half + (2 * half * i) / (examples - 1));
  const ys = xs.map(truePrice);
  let q = Float64Array.from({ length: size }, () => rng.normal());
  const cost = (p: Float64Array) => xs.reduce((sum, s, i) => sum + (answer(p, s, half) - ys[i]) ** 2, 0);
  const path = [q];
  let damp = 1;
  let now = cost(q);
  for (let step = 0; step < steps; step++) {
    const A = Array.from({ length: size }, () => new Float64Array(size + 1));
    xs.forEach((s, i) => {
      const x = (s - 100) / half;
      const row = new Float64Array(size);
      for (let j = 0; j < UNITS; j++) {
        const a = Math.tanh(q[j] * x + q[UNITS + j]);
        const back = q[2 * UNITS + j] * (1 - a * a);
        row[j] = back * x;
        row[UNITS + j] = back;
        row[2 * UNITS + j] = a;
      }
      row[size - 1] = 1;
      const gap = ys[i] - answer(q, s, half);
      for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) A[r][c] += row[r] * row[c];
        A[r][size] += row[r] * gap;
      }
    });
    for (let tries = 0; tries < 6; tries++) {
      const move = solve(A.map((row, r) => row.map((v, c) => (r === c ? v + damp : v))));
      const next = q.map((v, i) => v + move[i]);
      const then = cost(next);
      if (then < now) {
        q = next;
        now = then;
        damp = Math.max(damp / 5, 1e-7);
        break;
      }
      damp *= 4;
    }
    path.push(q);
  }
  return path;
}

/** Largest miss on the range with examples. */
export function worstInside(q: Float64Array, half = NARROW) {
  let worst = 0;
  for (let i = 0; i <= 80; i++) {
    const s = 100 - half + (half * i) / 40;
    worst = Math.max(worst, Math.abs(answer(q, s, half) - truePrice(s)));
  }
  return worst;
}

/** Gauss elimination for a table with the right side in its last column. */
function solve(M: Float64Array[]) {
  const n = M.length;
  for (let c = 0; c < n; c++) {
    let p = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
    [M[c], M[p]] = [M[p], M[c]];
    for (let r = c + 1; r < n; r++) {
      const f = M[r][c] / M[c][c];
      for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k];
    }
  }
  const x = new Float64Array(n);
  for (let r = n - 1; r >= 0; r--) {
    let s = M[r][n];
    for (let k = r + 1; k < n; k++) s -= M[r][k] * x[k];
    x[r] = s / M[r][r];
  }
  return x;
}

export const DAYS = 30;
const SIGMA = 0.2;
const DAY = 1 / 252;
const HIDDEN = 12;

/**
 * Three policies, trained as in the Python cell but on 6,000 made-up months and with up to
 * 400 rounds, each with its fee. The band beside it was chosen on the same months.
 */
export const LEARNED: Record<string, { fee: number; band: number; numbers: number[] }> = {
  "0.1": { fee: 0.001, band: 0.02, numbers: [1.413, -0.7042, 0.9296, -0.4869, 0.669, 0.5502, 1.3089, -1.2269, -1.3337, 0.8472, 0.732, 0.1702, -1.3524, 0.3991, -1.2798, -0.1093, 0.6576, 1.0761, -0.2022, 0.0278, 0.2638, 0.4147, 0.7341, -0.3837, 0.6669, -0.4934, 0.063, -0.6929, -0.4202, 1.197, -1.0356, 0.4778, 0.4775, 0.9081, 0.3705, 0.5676, -2.2339, 0.9888, -0.4341, -1.562, 0.3593, 0.037, 0.3723, -0.7434, 0.3623, -0.4835, 0.1977, 0.3416, 1.4007, -0.5001, -0.9365, -1.6293, 0.2102, -0.8295, -1.2772, -1.127, -1.4894, -0.0056, 1.1566, 0.4265, -0.5009] },
  "0.5": { fee: 0.005, band: 0.07, numbers: [2.1659, 1.69, 1.1417, -1.0371, 0.9815, 0.7337, -1.2402, -0.5596, 2.0846, 0.0029, -0.6358, 1.2397, 0.0723, 0.4037, 0.4496, -0.2662, 0.6394, -0.2166, -0.973, -0.7501, 0.8861, 0.1052, -0.6978, 0.3801, -3.1004, -2.4016, -0.0721, 0.2958, -0.3094, -0.0298, 1.6513, -2.3741, -2.8847, 3.17, 0.801, -0.5224, 0.0687, -0.609, 0.6443, -0.5087, -0.9379, -0.4052, 0.5926, -2.4367, 0.0035, -3.2633, -0.1198, -0.899, -1.6123, 1.5462, 0.8121, -0.2187, 0.9085, 0.0382, 2.0311, -0.9011, 1.4512, 1.6259, 0.4778, 0.6259, 1.0889] },
  "1.0": { fee: 0.01, band: 0.12, numbers: [-1.1985, -0.7567, -1.1724, -0.6133, 1.4516, 1.1447, -1.2093, 0.5938, 1.2134, -1.0056, 0.9465, -1.362, -0.3781, -0.5387, -0.3496, -0.5132, 0.0773, 0.3142, 0.1636, -0.6795, 0.5874, -0.0936, -0.1397, -0.1689, 0.1115, 0.6155, 1.6617, -1.1794, -1.1668, 0.5426, 0.0933, 0.3302, -0.8879, 0.1588, 0.7147, 0.5241, 0.1922, 0.1638, 0.0745, -0.0044, -0.1453, 1.7292, -0.501, -1.0388, 0.2447, 0.7305, -0.2748, 1.0446, -0.7808, -0.0249, 1.937, 0.589, -0.8599, 0.7157, -0.7023, 0.004, 1.3818, -0.8888, -0.483, -1.159, -0.1498] },
};

/** Shares held after the trade of day i, by the learned policy. */
export function learned(numbers: number[], i: number, price: number, held: number) {
  const left = DAYS - i;
  const x = [Math.log(price / 100) / (SIGMA * Math.sqrt(left * DAY)), Math.sqrt(left / DAYS), 2 * held - 1];
  let y = numbers[numbers.length - 1];
  for (let u = 0; u < HIDDEN; u++) {
    let z = numbers[3 * HIDDEN + u];
    for (let d = 0; d < 3; d++) z += x[d] * numbers[d * HIDDEN + u];
    y += numbers[4 * HIDDEN + u] * Math.tanh(z);
  }
  return 1 / (1 + Math.exp(-y));
}

export const target = (i: number, price: number) => greeks({ S: price, K: 100, T: (DAYS - i) * DAY, r: 0, sigma: SIGMA }).delta;

/** One made-up month: prices from day 0 to day 30. */
export function month(rng: ReturnType<typeof createRng>) {
  const s = new Float64Array(DAYS + 1);
  s[0] = 100;
  for (let i = 1; i <= DAYS; i++) s[i] = s[i - 1] * Math.exp((-SIGMA * SIGMA * DAY) / 2 + SIGMA * Math.sqrt(DAY) * rng.normal());
  return s;
}

export type Rule = (i: number, price: number, held: number) => number;

/** Holdings, summed fees and the seller's loss for one month. */
export function follow(s: Float64Array, rule: Rule, fee: number) {
  const held = new Float64Array(DAYS);
  const fees = new Float64Array(DAYS);
  let h = 0;
  let paid = 0;
  let loss = Math.max(s[DAYS] - 100, 0);
  for (let i = 0; i < DAYS; i++) {
    const next = rule(i, s[i], h);
    const f = fee * s[i] * Math.abs(next - h);
    paid += f;
    loss += f - next * (s[i + 1] - s[i]);
    h = next;
    held[i] = h;
    fees[i] = paid;
  }
  return { held, fees, loss };
}

export const withBand =
  (width: number): Rule =>
  (i, price, held) => {
    const want = target(i, price);
    return Math.min(Math.max(held, want - width), want + width);
  };
