/** Small matrix tools for this lesson. */

/** Both eigenvalues of [[a, b], [b, d]], the larger one first, and the angle of the first direction in radians, from 0 to π. */
export function eigen2(a: number, b: number, d: number) {
  const middle = (a + d) / 2;
  const half = Math.hypot((a - d) / 2, b);
  const angle = half === 0 ? 0 : Math.atan2(2 * b, a - d) / 2;
  return { high: middle + half, low: middle - half, angle: angle < 0 ? angle + Math.PI : angle };
}

/** Eigenvalues of a correlation table of three, smallest first (the closed form for a symmetric 3 × 3 matrix). */
export function eigenvalues3(ab: number, ac: number, bc: number): [number, number, number] {
  const p = Math.sqrt((ab * ab + ac * ac + bc * bc) / 3);
  if (p < 1e-12) return [1, 1, 1];
  // The matrix minus the identity, divided by p, has determinant 2·ab·ac·bc / p³.
  const angle = Math.acos(Math.min(1, Math.max(-1, (ab * ac * bc) / p ** 3))) / 3;
  const value = (k: number) => 1 + 2 * p * Math.cos(angle + (2 * Math.PI * k) / 3);
  return [value(1), value(2), value(0)].sort((x, y) => x - y) as [number, number, number];
}

/** Lowest correlation B and C can have, given how each moves with A. */
export const lowestThird = (ab: number, ac: number) => ab * ac - Math.sqrt((1 - ab * ab) * (1 - ac * ac));
