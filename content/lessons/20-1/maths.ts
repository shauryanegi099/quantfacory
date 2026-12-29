/** The true temperature in the greenhouse at a given hour, warmest at three in the afternoon. */
export const warmth = (hour: number) => 20 + 8 * Math.sin((2 * Math.PI * (hour - 9)) / 24);
/** One reading on the hour, from 7 to 18. */
export const HOURS = Array.from({ length: 12 }, (_, i) => 7 + i);
export const N = HOURS.length;

/**
 * Curves of 1, 2, … 12 numbers through the readings: polynomials that are at right angles to each other over the 12 readings.
 * Each column holds its values at the readings first and then at the extra hours.
 */
export function curves(extra: ArrayLike<number> = []): Float64Array[] {
  const all = [...HOURS, ...Array.from(extra)];
  const u = all.map((h) => (h - 12.5) / 5.5);
  const columns: Float64Array[] = [];
  for (let k = 0; k < N; k++) {
    // The next power, made from the last column so that the numbers stay small.
    const c = Float64Array.from(u, (x, i) => (k ? x * columns[k - 1][i] : 1));
    for (let round = 0; round < 2; round++)
      for (const q of columns) {
        const share = onReadings(c, q);
        for (let i = 0; i < c.length; i++) c[i] -= share * q[i];
      }
    const size = Math.sqrt(onReadings(c, c));
    columns.push(c.map((v) => v / size));
  }
  return columns;
}

export function onReadings(a: ArrayLike<number>, b: ArrayLike<number>): number {
  let s = 0;
  for (let i = 0; i < N; i++) s += a[i] * b[i];
  return s;
}

/** Average squared distance of the truth from the best curve with p numbers. */
export function missed(p: number): number {
  const truth = HOURS.map(warmth);
  const rest = Float64Array.from(truth);
  for (const q of curves().slice(0, p)) {
    const share = onReadings(truth, q);
    for (let i = 0; i < N; i++) rest[i] -= share * q[i];
  }
  return onReadings(rest, rest) / N;
}

/** Average squared miss on the readings that made the curve, and on new readings at the same hours. */
export const ownError = (p: number, sigma: number) => missed(p) + sigma ** 2 * (1 - p / N);
export const newError = (p: number, sigma: number) => missed(p) + sigma ** 2 * (1 + p / N);

/** What p columns show on their own n rows and on new rows, for a true share r2 that all of it lies in these columns. */
export const ownR2 = (r2: number, p: number, n: number) => r2 + ((1 - r2) * p) / n;
export const newR2 = (r2: number, p: number, n: number) => r2 - ((1 - r2) * p) / n;
/** The same for new rows with new inputs, all inputs normal and unrelated. */
export const newR2Random = (r2: number, p: number, n: number) => r2 - ((1 - r2) * p) / (n - p - 1);
/** Rows needed before the forecast beats "always zero". */
export const breakEven = (r2: number, p: number) => (p * (1 - r2)) / r2;

/** How much of the signal an average over T years still holds, if the slopes lose half of their link with the present in `half` years. */
export function stillTrue(T: number, half: number): number {
  const a = (Math.LN2 / half) * T;
  const gone = 1 - Math.exp(-a);
  const now = gone / a;
  const spread = 2 / a - (2 * gone) / a ** 2;
  return 2 * now - spread;
}
