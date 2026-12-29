/** Three distributions with exact formulas, used by the animations and the facts of lesson 2.3. */

export interface Law {
  /** P(X ≤ x) */
  cdf: (x: number) => number;
  /** height of the density where there is one */
  pdf: (x: number) => number;
  /** probability that sits on single points: [point, probability] */
  points: [number, number][];
  /** smallest x with cdf(x) ≥ u */
  quantile: (u: number) => number;
  max: number;
}

/** Two waits, each anywhere between 0 and 10 minutes: the total has a tent-shaped density. */
export const waits: Law = {
  cdf: (x) => (x <= 0 ? 0 : x <= 10 ? x ** 2 / 200 : x < 20 ? 1 - (20 - x) ** 2 / 200 : 1),
  pdf: (x) => (x <= 0 || x >= 20 ? 0 : (10 - Math.abs(x - 10)) / 100),
  points: [],
  quantile: (u) => (u <= 0.5 ? Math.sqrt(200 * u) : 20 - Math.sqrt(200 * (1 - u))),
  max: 20,
};

const DRY = 0.6;
const MEAN = 8;
/** Rain on one day in millimetres: none on 60% of days, and P(more than x) = 0.4 e^(−x/8). */
export const rain: Law = {
  cdf: (x) => (x < 0 ? 0 : 1 - (1 - DRY) * Math.exp(-x / MEAN)),
  pdf: (x) => (x < 0 ? 0 : ((1 - DRY) / MEAN) * Math.exp(-x / MEAN)),
  points: [[0, DRY]],
  quantile: (u) => (u <= DRY ? 0 : -MEAN * Math.log((1 - u) / (1 - DRY))),
  max: 40,
};

/** Total of two dice. */
export const dice: Law = (() => {
  const p = (k: number) => (6 - Math.abs(k - 7)) / 36;
  const points = Array.from({ length: 11 }, (_, i) => [i + 2, p(i + 2)] as [number, number]);
  const cdf = (x: number) => points.reduce((s, [k, q]) => (k <= x + 1e-9 ? s + q : s), 0);
  return { cdf, pdf: () => 0, points, quantile: (u: number) => points.find(([k]) => cdf(k) >= u - 1e-12)?.[0] ?? 12, max: 13 };
})();

/** Payout of a call on a price with a tent-shaped density between 80 and 120. */
export function payout(strike: number): Law {
  const room = 120 - strike;
  const nothing = 1 - room ** 2 / 800;
  return {
    cdf: (x) => (x < 0 ? 0 : x >= room ? 1 : 1 - (room - x) ** 2 / 800),
    pdf: (x) => (x < 0 || x >= room ? 0 : (room - x) / 400),
    points: [[0, nothing]],
    quantile: (u) => (u <= nothing ? 0 : room - Math.sqrt(800 * (1 - u))),
    max: room,
  };
}
