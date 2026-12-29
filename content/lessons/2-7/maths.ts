/** Student t and Pareto, without tables: every value is an area, added up. */

/** Simpson's rule. */
function area(f: (x: number) => number, a: number, b: number, n = 800) {
  const h = (b - a) / n;
  let sum = f(a) + f(b);
  for (let i = 1; i < n; i++) sum += (i % 2 ? 4 : 2) * f(a + i * h);
  return (sum * h) / 3;
}

/** With x = √ν tan θ, the area under a Student t is an area under a power of a cosine. */
const turned = (nu: number) => (angle: number) => Math.max(Math.cos(angle), 0) ** (nu - 1);
const whole = (nu: number) => 2 * area(turned(nu), 0, Math.PI / 2);

export function tDensity(x: number, nu: number) {
  return (1 + (x * x) / nu) ** (-(nu + 1) / 2) / (Math.sqrt(nu) * whole(nu));
}
/** P(T > x) */
export function tTail(x: number, nu: number) {
  return area(turned(nu), Math.atan(x / Math.sqrt(nu)), Math.PI / 2) / whole(nu);
}
/** The same for a Student t that is shrunk to a standard deviation of 1. Needs ν > 2. */
export const unitTail = (x: number, nu: number) => tTail(x * Math.sqrt(nu / (nu - 2)), nu);

/** The size that is exceeded with probability p, in standard deviations. */
export function unitQuantile(p: number, nu: number) {
  let [low, high] = [0, 1e4];
  for (let i = 0; i < 80; i++) {
    const mid = (low + high) / 2;
    if (unitTail(mid, nu) > p) low = mid;
    else high = mid;
  }
  return (low + high) / 2;
}

/** A Pareto draw with smallest value 1, from a uniform draw. */
export const pareto = (u: number, alpha: number) => (1 - u) ** (-1 / alpha);
