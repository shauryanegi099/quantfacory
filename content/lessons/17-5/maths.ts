import { createRng } from "@/lib/quant/rng";

/* A tab between two friends ------------------------------------------------ */

export const DAYS = 30;
export const TABS = 400;
/** what one day adds to the tab, for you or against you */
export const DAILY = 20;

/** Tabs of 400 pairs of friends. Row = pair, column = day 0 to 30, just before anything is settled on that day. */
export function tabs(every: number, seed: number): Float64Array[] {
  const rng = createRng(seed);
  return Array.from({ length: TABS }, () => {
    const out = new Float64Array(DAYS + 1);
    let open = 0;
    for (let d = 1; d <= DAYS; d++) {
      const move = rng.uniform() < 0.5 ? -DAILY : DAILY;
      open = ((d - 1) % every === 0 ? 0 : open) + move;
      out[d] = open;
    }
    return out;
  });
}

/** Average that is owed to you after n days without settling: exact, over all heads and tails. */
export function owedAfter(n: number): number {
  let sum = 0;
  let chance = 2 ** -n; // of k good days
  for (let k = 0; k <= n; k++) {
    sum += chance * Math.max(2 * k - n, 0);
    chance *= (n - k) / (k + 1);
  }
  return DAILY * sum;
}

/* A swap in the Vasicek model (lesson 16.5), the numbers of the Python -------- */

export const R0 = 0.03;
export const PULL = 0.1;
export const MEAN = 0.03;
export const VOL = 0.01;
export const STEP = 0.5;
export const DATES = 20;
export const YEARS = STEP * DATES;
export const HAZARD = 0.02;
export const RECOVERY = 0.4;

const B = (t: number) => (1 - Math.exp(-PULL * t)) / PULL;
export function bond(r: number, t: number, vol = VOL): number {
  const b = B(t);
  return Math.exp((MEAN - vol ** 2 / (2 * PULL ** 2)) * (b - t) - (vol ** 2 * b * b) / (4 * PULL) - b * r);
}
export const known = (vol = VOL) => Float64Array.from({ length: DATES + 1 }, (_, k) => bond(R0, k * STEP, vol));
export function fairRate(vol = VOL): number {
  const p = known(vol);
  return (1 - p[DATES]) / (STEP * p.slice(1).reduce((a, b) => a + b, 0));
}
/** Pay fixed, receive floating on 100: value just after payment k. */
export function swapValue(r: number, k: number, rate: number, vol = VOL): number {
  if (k >= DATES) return 0;
  let sum = 0;
  for (let i = k + 1; i < DATES; i++) sum += bond(r, (i - k) * STEP, vol);
  const last = bond(r, (DATES - k) * STEP, vol);
  return 100 * (1 - last - rate * STEP * (sum + last));
}

/** chance that the other side fails in half-year k = 1 to 20 */
export const failsIn = (k: number, hazard = HAZARD) => Math.exp(-hazard * (k - 1) * STEP) - Math.exp(-hazard * k * STEP);

/**
 * Expected exposure in the money of today, exact up to a fine grid of normal numbers.
 * Under the measure that belongs to the bond paying at date t, the short rate at t is normal.
 * `delay` in years: with collateral, only the change of value within the delay is open.
 */
export function exposureToday(vol = VOL): Float64Array {
  const rate = fairRate(vol);
  const p = known(vol);
  const n = 160;
  return Float64Array.from({ length: DATES + 1 }, (_, k) => {
    if (k === 0 || k === DATES) return 0;
    const t = k * STEP;
    const e = Math.exp(-PULL * t);
    const mean = MEAN + (R0 - MEAN) * e - (vol ** 2 / (2 * PULL ** 2)) * (1 - e) ** 2;
    const sd = vol * Math.sqrt((1 - e * e) / (2 * PULL));
    let sum = 0;
    let total = 0;
    for (let i = 0; i < n; i++) {
      const z = -5 + ((i + 0.5) * 10) / n;
      const w = Math.exp((-z * z) / 2);
      total += w;
      sum += w * Math.max(swapValue(mean + sd * z, k, rate, vol), 0);
    }
    return (p[k] * sum) / total;
  });
}

/** The same with collateral that is `delay` years old: a normal move of the value, for a short delay. */
export function exposureWithCollateral(delay: number, vol = VOL): Float64Array {
  const rate = fairRate(vol);
  const p = known(vol);
  return Float64Array.from({ length: DATES + 1 }, (_, k) => {
    if (k === 0 || k === DATES) return 0;
    const slope = (swapValue(MEAN + 0.0005, k, rate, vol) - swapValue(MEAN - 0.0005, k, rate, vol)) / 0.001;
    return (p[k] * slope * vol * Math.sqrt(delay)) / Math.sqrt(2 * Math.PI);
  });
}

export const cvaOf = (exposure: Float64Array, hazard = HAZARD) => {
  let sum = 0;
  for (let k = 1; k <= DATES; k++) sum += (1 - RECOVERY) * failsIn(k, hazard) * exposure[k];
  return sum;
};

export interface Futures {
  /** value of the swap, [date][future] */
  value: Float64Array[];
  /** what 1 paid on that date is worth today, [date][future] */
  today: Float64Array[];
  /** the short rate, in standard deviations of that date */
  z: Float64Array[];
}

/** Simulated futures: exact steps of the short rate and of the money account. */
export function futures(n: number, vol: number, seed: number): Futures {
  const rng = createRng(seed);
  const e = Math.exp(-PULL * STEP);
  const sd = vol * Math.sqrt((1 - e * e) / (2 * PULL));
  const cov = (vol ** 2 * B(STEP) ** 2) / 2;
  const rest = Math.sqrt((vol ** 2 / PULL ** 2) * (STEP - 2 * B(STEP) + (1 - e * e) / (2 * PULL)) - (cov / sd) ** 2);
  const rate = fairRate(vol);
  const r = new Float64Array(n).fill(R0);
  const area = new Float64Array(n);
  const value = [new Float64Array(n)];
  const today = [new Float64Array(n).fill(1)];
  const zs = [new Float64Array(n)];
  // the value of the swap is read from a table over the short rate, one table per date
  const lo = R0 - 9 * vol;
  const m = 90;
  const dr = (18 * vol) / m;
  for (let k = 1; k <= DATES; k++) {
    const table = Float64Array.from({ length: m + 1 }, (_, i) => swapValue(lo + i * dr, k, rate, vol));
    const v = new Float64Array(n);
    const d = new Float64Array(n);
    const z = new Float64Array(n);
    let mean = 0;
    let square = 0;
    for (let j = 0; j < n; j++) {
      const x = rng.normal();
      area[j] += MEAN * STEP + (r[j] - MEAN) * B(STEP) + (cov / sd) * x + rest * rng.normal();
      r[j] = MEAN + (r[j] - MEAN) * e + sd * x;
      const at = Math.min(Math.max((r[j] - lo) / dr, 0), m - 1e-9);
      const i = Math.floor(at);
      v[j] = table[i] + (at - i) * (table[i + 1] - table[i]);
      d[j] = Math.exp(-area[j]);
      mean += r[j] / n;
      square += (r[j] * r[j]) / n;
    }
    const s = Math.sqrt(square - mean * mean);
    for (let j = 0; j < n; j++) z[j] = (r[j] - mean) / s;
    value.push(v);
    today.push(d);
    zs.push(z);
  }
  return { value, today, z: zs };
}

/** Average of the positive part, in the money of today or not. */
export function averageOwed(f: Futures, discounted: boolean): Float64Array {
  return Float64Array.from(f.value, (v, k) => v.reduce((sum, x, j) => sum + Math.max(x, 0) * (discounted ? f.today[k][j] : 1), 0) / v.length);
}

/** Expected exposure on each date under Q, not discounted, on a fine grid. */
export function exposureThen(vol = VOL): Float64Array {
  const rate = fairRate(vol);
  const n = 160;
  return Float64Array.from({ length: DATES + 1 }, (_, k) => {
    if (k === 0 || k === DATES) return 0;
    const e = Math.exp(-PULL * k * STEP);
    const sd = vol * Math.sqrt((1 - e * e) / (2 * PULL));
    let sum = 0;
    let total = 0;
    for (let i = 0; i < n; i++) {
      const z = -5 + ((i + 0.5) * 10) / n;
      const w = Math.exp((-z * z) / 2);
      total += w;
      sum += w * Math.max(swapValue(MEAN + (R0 - MEAN) * e + sd * z, k, rate, vol), 0);
    }
    return sum / total;
  });
}

export interface Linked {
  /** CVA of all failures up to each date */
  upTo: Float64Array;
  cva: number;
  /** average exposure among those that fail on each date */
  then: Float64Array;
  /** date index of the failure for each future, 0 if none within ten years */
  fails: Uint8Array;
}

/** The chance to fail grows by exp(link) per standard deviation of the short rate. Its average on each date does not depend on the link. */
export function linked(f: Futures, link: number, luck: Float64Array): Linked {
  const n = f.value[0].length;
  const left = new Float64Array(n).fill(1);
  const fails = new Uint8Array(n);
  const then = new Float64Array(DATES + 1);
  const upTo = new Float64Array(DATES + 1);
  let cva = 0;
  for (let k = 1; k <= DATES; k++) {
    let total = 0;
    const w = left.map((x, j) => x * Math.exp(link * f.z[k][j]));
    for (const x of w) total += x;
    let hit = 0;
    for (let j = 0; j < n; j++) {
      const chance = (failsIn(k) * n * w[j]) / total;
      const owed = Math.max(f.value[k][j], 0);
      cva += ((1 - RECOVERY) * chance * f.today[k][j] * owed) / n;
      hit += chance * owed;
      left[j] -= chance;
      if (!fails[j] && left[j] < luck[j]) fails[j] = k;
    }
    then[k] = hit / (failsIn(k) * n);
    upTo[k] = cva;
  }
  return { upTo, cva, then, fails };
}

/** One uniform number for each future: it fails once its chance to be alive has fallen below. */
export function lucks(n: number, seed: number): Float64Array {
  const rng = createRng(seed + 5000);
  return Float64Array.from({ length: n }, () => rng.uniform());
}
