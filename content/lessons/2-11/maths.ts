/** Waiting times that are sums of k exponentials with mean 1, and the pieces of their characteristic functions. */

/** Average arrow (1 − iu)^(−k): its length and its angle. */
export const waitPhi = (u: number, k: number) => ({ size: (1 + u * u) ** (-k / 2), angle: k * Math.atan(u) });

export function waitDensity(x: number, k: number): number {
  if (x < 0) return 0;
  let f = Math.exp(-x);
  for (let j = 1; j < k; j++) f *= x / j;
  return f;
}

/** P(wait > x) for k consultations of mean 1. */
export function waitTail(x: number, k: number): number {
  let term = Math.exp(-x);
  let sum = term;
  for (let j = 1; j < k; j++) sum += term *= x / j;
  return sum;
}

/** The same chance from the characteristic function, using frequencies up to `top` only. */
export function tailFromWaves(x: number, k: number, top: number, steps = 400): number {
  const du = top / steps;
  let s = 0;
  for (let i = 0; i < steps; i++) {
    const u = (i + 0.5) * du;
    const { size, angle } = waitPhi(u, k);
    s += (size * Math.sin(angle - u * x)) / u;
  }
  return 0.5 + (s * du) / Math.PI;
}
