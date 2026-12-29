import { createRng, type Rng } from "@/lib/quant/rng";

export interface Own {
  /** eigenvalues, the largest first */
  values: number[];
  /** vectors[k] belongs to values[k], length 1, last entry not negative */
  vectors: number[][];
}

/** Own values and directions of a symmetric table, by Jacobi's method: turn away one entry at a time. Without the directions it is much faster. */
export function ownDirections(table: number[][], directions = true): Own {
  const n = table.length;
  const a = table.map((row) => [...row]);
  const v: number[][] = a.map((_, i) => a.map((_, j) => (i === j ? 1 : 0)));
  const tolerance = 1e-18 * a.reduce((s, row, i) => s + row[i], 0) ** 2;
  for (let sweep = 0; sweep < 60; sweep++) {
    let off = 0;
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) off += a[i][j] ** 2;
    if (off < tolerance) break;
    for (let p = 0; p < n; p++)
      for (let q = p + 1; q < n; q++) {
        if (Math.abs(a[p][q]) < 1e-15) continue;
        const angle = 0.5 * Math.atan2(2 * a[p][q], a[p][p] - a[q][q]);
        const [c, s] = [Math.cos(angle), Math.sin(angle)];
        const [app, aqq, apq] = [a[p][p], a[q][q], a[p][q]];
        for (let k = 0; k < n; k++) {
          const [x, y] = [a[k][p], a[k][q]];
          a[k][p] = a[p][k] = c * x + s * y;
          a[k][q] = a[q][k] = c * y - s * x;
        }
        a[p][p] = c * c * app + 2 * c * s * apq + s * s * aqq;
        a[q][q] = s * s * app - 2 * c * s * apq + c * c * aqq;
        a[p][q] = a[q][p] = 0;
        if (directions) for (let k = 0; k < n; k++) [v[k][p], v[k][q]] = [c * v[k][p] + s * v[k][q], c * v[k][q] - s * v[k][p]];
      }
  }
  const order = a.map((_, i) => i).sort((i, j) => a[j][j] - a[i][i]);
  return {
    values: order.map((i) => a[i][i]),
    vectors: order.map((i) => {
      const column = v.map((row) => row[i]);
      return column[n - 1] < 0 ? column.map((x) => -x) : column;
    }),
  };
}

export const dot = (a: ArrayLike<number>, b: ArrayLike<number>) => {
  let s = 0;
  for (let i = 0; i < a.length; i++) s += a[i] * b[i];
  return s;
};

/** Sleeve and trouser length of a worker, in cm. Own values 25 and 5, own directions (1, 2) and (2, −1). */
export const WORKERS = [
  [9, 8],
  [8, 21],
];

export const YEARS = [0.5, 1, 2, 3, 5, 7, 10, 15, 20, 30];
/** Place of a maturity between −1 (half a year) and 1 (30 years), on a log scale. */
const place = (years: number) => (2 * Math.log(years / 0.5)) / Math.log(60) - 1;
const SHAPES = [YEARS.map(() => 1), YEARS.map(place), YEARS.map((y) => 1 - 2 * place(y) ** 2)];
const LEVEL = 5;
const SLOPE = 3;
const BEND = 1.5;
const LINK = -0.3;
const NOISE = 0.5;

/** The exact covariance table of the made-up yields, in basis points squared per day. */
export const CURVE = YEARS.map((_, i) =>
  YEARS.map(
    (_, j) =>
      LEVEL ** 2 * SHAPES[0][i] * SHAPES[0][j] +
      SLOPE ** 2 * SHAPES[1][i] * SHAPES[1][j] +
      BEND ** 2 * SHAPES[2][i] * SHAPES[2][j] +
      LINK * LEVEL * SLOPE * (SHAPES[0][i] * SHAPES[1][j] + SHAPES[1][i] * SHAPES[0][j]) +
      (i === j ? NOISE ** 2 : 0),
  ),
);

/** One made-up day: the changes of the ten yields, in basis points. */
export function curveDay(rng: Rng): number[] {
  const [a, b, c] = [rng.normal(), rng.normal(), rng.normal()];
  const level = LEVEL * a;
  const slope = SLOPE * (LINK * a + Math.sqrt(1 - LINK ** 2) * b);
  return YEARS.map((_, i) => level + slope * SHAPES[1][i] + BEND * c * SHAPES[2][i] + NOISE * rng.normal());
}

/** Spread of one day's result for a list of exposures, in money per basis point. */
export const risk = (exposure: number[]) => Math.sqrt(dot(exposure, CURVE.map((row) => dot(row, exposure))));
/** Exposure of 1 at one maturity. */
export const at = (years: number, size = 1) => YEARS.map((y) => (y === years ? size : 0));

/** Covariance tables of the columns of `rows`, over the first n rows, for every n in `counts` (rising). One pass over the days. */
export function covariances(rows: ArrayLike<number>[], counts: number[]): number[][][] {
  const p = rows[0].length;
  const sum = new Float64Array(p);
  const cross = Array.from({ length: p }, () => new Float64Array(p));
  let t = 0;
  return counts.map((n) => {
    for (; t < n; t++) {
      const row = rows[t];
      for (let i = 0; i < p; i++) {
        sum[i] += row[i];
        for (let j = i; j < p; j++) cross[i][j] += row[i] * row[j];
      }
    }
    return Array.from({ length: p }, (_, i) => Array.from({ length: p }, (_, j) => (cross[Math.min(i, j)][Math.max(i, j)] - (sum[i] * sum[j]) / n) / (n - 1)));
  });
}

export const ASSETS = 20;
/** Days of returns with variance 1 each. A share `common` of the variance is the same luck for all. */
export function assetDays(days: number, common: number, seed: number): Float64Array[] {
  const rng = createRng(seed);
  const [a, b] = [Math.sqrt(common), Math.sqrt(1 - common)];
  return Array.from({ length: days }, () => {
    const market = rng.normal();
    return Float64Array.from({ length: ASSETS }, () => a * market + b * rng.normal());
  });
}
/** Share of the first direction in a table estimated from n days. */
export function firstShare(rows: Float64Array[], n: number): number {
  const { values } = ownDirections(covariances(rows, [n])[0], false);
  return values[0] / values.reduce((s, v) => s + v, 0);
}
