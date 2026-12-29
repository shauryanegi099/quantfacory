/** Calculations shared by the animations and the facts of lesson 5.2. */

/** The fractions strictly between 0 and 1 in lowest terms, listed by denominator: 1/2, 1/3, 2/3, 1/4, 3/4, ... */
export function fractions(n: number): [number, number][] {
  const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
  const list: [number, number][] = [];
  for (let q = 2; list.length < n; q++) for (let p = 1; p < q && list.length < n; p++) if (gcd(p, q) === 1) list.push([p, q]);
  return list;
}

/** Covered length after each tile. Tile number i (from 0) is centred on centre[i] and has width first / 2^i. */
export function covered(centre: ArrayLike<number>, first: number): Float64Array {
  let blocks: [number, number][] = [];
  return Float64Array.from({ length: centre.length }, (_, i) => {
    let a = Math.max(centre[i] - first / 2 ** (i + 1), 0);
    let b = Math.min(centre[i] + first / 2 ** (i + 1), 1);
    const apart: [number, number][] = [];
    for (const [c, d] of blocks)
      if (d < a || c > b) apart.push([c, d]);
      else {
        a = Math.min(a, c);
        b = Math.max(b, d);
      }
    // After about 50 tiles the new ones are smaller than the rounding error and are not worth keeping.
    blocks = b - a > 1e-15 ? [...apart, [a, b]] : apart;
    return blocks.reduce((s, [c, d]) => s + d - c, 0);
  });
}

/** Five districts of a made-up region: name, land in km², voters, and the share of votes for party A. */
export const DISTRICTS: [string, number, number, number][] = [
  ["Hills", 400, 10_000, 0.7],
  ["Lakes", 300, 15_000, 0.7],
  ["Valley", 150, 20_000, 0.7],
  ["Port", 100, 45_000, 0.35],
  ["Old town", 50, 110_000, 0.35],
];

/** Chance that a desk that wins 1 with probability p and loses 1 otherwise has ever been k down, after 0, 1, ..., n trades. */
export function closedBy(p: number, k: number, n: number): Float64Array {
  const out = new Float64Array(n + 1);
  // f is the chance of reaching −k for the first time at trade m = k, k + 2, k + 4, ...
  let f = (1 - p) ** k;
  let sum = 0;
  for (let m = 1; m <= n; m++) {
    if (m >= k && (m - k) % 2 === 0) {
      sum += f;
      const wins = (m - k) / 2;
      f *= (p * (1 - p) * (m + 1) * m) / ((wins + 1) * (m - wins + 1));
    }
    out[m] = sum;
  }
  return out;
}
export const closedEver = (p: number, k: number) => (p <= 0.5 ? 1 : ((1 - p) / p) ** k);
