import { createRng } from "@/lib/quant/rng";

type Rng = ReturnType<typeof createRng>;

/** 5% limits for 250 days: one series against its own average, and the gap of two series with an estimated slope. */
export const ONE_SERIES = -2.87;
export const TWO_STEP = -3.36;

/** x_t = φ x_{t-1} + shock. A random walk for φ = 1; for smaller φ it starts in its usual range. */
export function series(rng: Rng, days: number, phi: number, spread = 1): Float64Array {
  const x = new Float64Array(days);
  x[0] = phi < 1 ? (spread * rng.normal()) / Math.sqrt(1 - phi * phi) : 0;
  for (let t = 1; t < days; t++) x[t] = phi * x[t - 1] + spread * rng.normal();
  return x;
}

export const changes = (x: Float64Array) => Float64Array.from({ length: x.length - 1 }, (_, i) => x[i + 1] - x[i]);

export interface Fit {
  level: number;
  slope: number;
  /** slope divided by the usual standard error */
  ratio: number;
  r2: number;
}

/** Least squares of y on x with a constant, over the first `n` values. */
export function regress(y: Float64Array, x: Float64Array, n = y.length): Fit {
  let [mx, my] = [0, 0];
  for (let i = 0; i < n; i++) {
    mx += x[i] / n;
    my += y[i] / n;
  }
  let [xx, xy, yy] = [0, 0, 0];
  for (let i = 0; i < n; i++) {
    const [a, b] = [x[i] - mx, y[i] - my];
    xx += a * a;
    xy += a * b;
    yy += b * b;
  }
  const slope = xy / xx;
  const left = Math.max(yy - slope * xy, 1e-300);
  return { level: my - slope * mx, slope, ratio: slope / Math.sqrt(left / (n - 2) / xx), r2: 1 - left / yy };
}

export const gap = (y: Float64Array, x: Float64Array, { level, slope }: Fit) => y.map((v, i) => v - level - slope * x[i]);

/** Dickey-Fuller ratio: today's change against yesterday's value. */
export function comeback(x: Float64Array, constant = true): { pull: number; ratio: number } {
  const n = x.length - 1;
  let [ml, md] = [0, 0];
  if (constant) {
    for (let t = 0; t < n; t++) ml += x[t] / n;
    md = (x[n] - x[0]) / n;
  }
  let [ll, ld, dd] = [0, 0, 0];
  for (let t = 0; t < n; t++) {
    const l = x[t] - ml;
    const d = x[t + 1] - x[t] - md;
    ll += l * l;
    ld += l * d;
    dd += d * d;
  }
  const pull = ld / ll;
  return { pull, ratio: pull / Math.sqrt((dd - pull * ld) / (n - (constant ? 2 : 1)) / ll) };
}

/** Two steps: fit the slope, then test the gap. */
export const twoStep = (y: Float64Array, x: Float64Array) => comeback(gap(y, x, regress(y, x)), false).ratio;

export const SHARES = 20;
export const LEARN = 250;
export const LATER = 250;

export interface Market {
  paths: Float64Array[];
  /** ratio of the pair (i, j) with i < j, from the first 250 days */
  ratios: number[][];
  found: [number, number][];
  best: [number, number];
}

/** 20 unrelated random walks, or 20 of which the first two are tied together. */
export function market(seed: number, tied: boolean): Market {
  const rng = createRng(seed);
  const paths = Array.from({ length: SHARES }, () => series(rng, LEARN + LATER, 1));
  if (tied) {
    const u = series(rng, LEARN + LATER, 0.85);
    paths[1] = paths[0].map((v, i) => 0.8 * v + u[i]);
  }
  const start = paths.map((p) => p.slice(0, LEARN));
  const ratios = start.map((y, i) => start.map((x, j) => (j > i ? twoStep(y, x) : 0)));
  const found: [number, number][] = [];
  let best: [number, number] = [0, 1];
  ratios.forEach((row, i) =>
    row.forEach((q, j) => {
      if (j > i && q < TWO_STEP) found.push([i, j]);
      if (j > i && q < ratios[best[0]][best[1]]) best = [i, j];
    }),
  );
  return { paths, ratios, found, best };
}

export const quantile = (values: number[], share: number) => [...values].sort((a, b) => a - b)[Math.floor(share * values.length)];
