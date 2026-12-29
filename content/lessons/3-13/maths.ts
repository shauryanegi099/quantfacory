import { normCdf, normInv } from "@/lib/quant/normal";
import { createRng } from "@/lib/quant/rng";

/** Distribution function of a Student t with 4 degrees of freedom. */
export function t4Cdf(x: number): number {
  const s = 1 + (x * x) / 4;
  return 0.5 + ((3 / 8) * x * (1 - (x * x) / (12 * s))) / Math.sqrt(s);
}

/** Its inverse. */
export function t4Inv(p: number): number {
  const a = 4 * p * (1 - p);
  const q = Math.cos(Math.acos(Math.sqrt(a)) / 3) / Math.sqrt(a);
  return Math.sign(p - 0.5) * 2 * Math.sqrt(Math.max(q - 1, 0));
}

/** Distribution function of a Student t with 5 degrees of freedom. */
export function t5Cdf(x: number): number {
  const s = 1 + (x * x) / 5;
  return 0.5 + (x / (Math.sqrt(5) * s) * (1 + 2 / (3 * s)) + Math.atan(x / Math.sqrt(5))) / Math.PI;
}

export type Link = "normal" | "t";

/** Chance that B is in its worst share u, when A is exactly at the edge of its own. */
export function given(link: Link, rho: number, u: number): number {
  if (link === "normal") return normCdf(normInv(u) * Math.sqrt((1 - rho) / (1 + rho)));
  const x = t4Inv(u);
  return t5Cdf((x * (1 - rho)) / Math.sqrt(((4 + x * x) / 5) * (1 - rho * rho)));
}

/** Tail dependence. */
export const limit = (link: Link, rho: number) => (link === "normal" ? 0 : 2 * t5Cdf(-Math.sqrt((5 * (1 - rho)) / (1 + rho))));

/** C(q,q)/q on a grid of log10(q): the slope of C(q,q) is twice `given`. */
export function shareCurve(link: Link, rho: number, logs: ArrayLike<number>): Float64Array {
  return Float64Array.from(logs, (g) => {
    const q = 10 ** g;
    // The average of 2 given(u) for u in (0, q), with u = q v^3 so that the steps are fine near 0.
    const n = 60;
    let sum = 0;
    for (let i = 0; i < n; i++) {
      const v = (i + 0.5) / n;
      sum += 2 * given(link, rho, q * v ** 3) * 3 * v * v;
    }
    return sum / n;
  });
}

/** Pairs of ranks between 0 and 1. */
export function draw(link: Link, rho: number, n: number, seed: number): { u: Float64Array; v: Float64Array } {
  const rng = createRng(seed);
  const u = new Float64Array(n);
  const v = new Float64Array(n);
  const rest = Math.sqrt(1 - rho * rho);
  for (let i = 0; i < n; i++) {
    const a = rng.normal();
    const b = rho * a + rest * rng.normal();
    if (link === "normal") {
      u[i] = normCdf(a);
      v[i] = normCdf(b);
    } else {
      // chi-square with 4 degrees of freedom: twice the sum of two exponential times
      const w = Math.sqrt((-2 * Math.log(rng.uniform() * rng.uniform())) / 4);
      u[i] = t4Cdf(a / w);
      v[i] = t4Cdf(b / w);
    }
  }
  return { u, v };
}

export const BAD = 0.01;
/** Two funds: on ordinary days no link. With a storm, the worst 1% of days is the same for both. */
export function funds(storm: boolean, n: number, seed: number): { u: Float64Array; v: Float64Array } {
  const rng = createRng(seed);
  const u = new Float64Array(n);
  const v = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    if (!storm) {
      u[i] = rng.uniform();
      v[i] = rng.uniform();
    } else if (rng.uniform() < BAD) {
      u[i] = BAD * rng.uniform();
      v[i] = BAD * rng.uniform();
    } else {
      u[i] = BAD + (1 - BAD) * rng.uniform();
      v[i] = BAD + (1 - BAD) * rng.uniform();
    }
  }
  return { u, v };
}

export function correlation(x: ArrayLike<number>, y: ArrayLike<number>, n = x.length, skip?: (i: number) => boolean): number {
  let k = 0, sx = 0, sy = 0, xx = 0, yy = 0, xy = 0;
  for (let i = 0; i < n; i++) {
    if (skip?.(i)) continue;
    k++;
    sx += x[i];
    sy += y[i];
    xx += x[i] * x[i];
    yy += y[i] * y[i];
    xy += x[i] * y[i];
  }
  return (xy - (sx * sy) / k) / Math.sqrt((xx - (sx * sx) / k) * (yy - (sy * sy) / k));
}
