import type { createRng } from "@/lib/quant/rng";

type Rng = ReturnType<typeof createRng>;

/** ∫ from 0 to a of exp(x²/2), with Simpson's rule. */
export function wall(a: number, n = 400) {
  const h = a / n;
  let sum = 1 + Math.exp((a * a) / 2);
  for (let i = 1; i < n; i++) sum += (i % 2 ? 4 : 2) * Math.exp((i * h) ** 2 / 2);
  return (sum * h) / 3;
}

/** Average days from the level out to the band and back to the level. */
export const cycleDays = (enter: number, halfLife: number) => (Math.sqrt(Math.PI / 2) * wall(enter) * halfLife) / Math.LN2;

/** Average gain of 252 days in spreads, for a gap that is watched all the time. */
export const yearlyGain = (enter: number, cost: number, halfLife: number) => (252 * (enter - cost)) / cycleDays(enter, halfLife);

/** The entry band with the largest gain per day. It does not depend on the half-life. */
export function bestBand(cost: number) {
  let low = cost;
  let high = 6;
  for (let k = 0; k < 60; k++) {
    const a = (low + high) / 2;
    if ((a - cost) * Math.exp((a * a) / 2) < wall(a)) low = a;
    else high = a;
  }
  return (low + high) / 2;
}

/** Chance to reach `far` before 0 from `enter`: with a pull, and for a random walk. */
export const reachPulled = (enter: number, far: number) => wall(enter) / wall(far);
export const reachLoose = (enter: number, far: number) => enter / far;

/** Belief that the link is broken after the gap went from `enter` to `far`. */
export function beliefBroken(prior: number, enter: number, far: number) {
  const loose = prior * reachLoose(enter, far);
  return loose / (loose + (1 - prior) * reachPulled(enter, far));
}

/** Spread of the gap between two shares with moves of size sd and correlation rho, after n days without a pull. */
export const looseGap = (sd: number, rho: number, n: number) => sd * Math.sqrt(2 * (1 - rho) * n);

/** Width of a gap with the same daily change, but with a pull. */
export const pulledWidth = (step: number, halfLife: number) => step / Math.sqrt(2 * (1 - 0.5 ** (1 / halfLife)));

export type Book = { held: number; barred: number };

/** One look at the gap: the holding after it. In at `enter`, out at 0, out and wait at `stop`. */
export function look(book: Book, z: number, enter: number, stop: number) {
  const away = Math.abs(z);
  if (book.barred * z <= 0) book.barred = 0;
  if (book.held && away >= stop) {
    book.held = 0;
    book.barred = Math.sign(z);
  } else if (book.held * z >= 0) book.held = 0;
  if (!book.held && !book.barred && away >= enter && away < stop) book.held = -Math.sign(z);
  return book.held;
}

/** A gap in spreads that is pulled until day `cut` and is a random walk with the same shocks afterwards. */
export function gapWithBreak(days: number, cut: number, halfLife: number, rng: Rng) {
  const keep = 0.5 ** (1 / halfLife);
  const s = Math.sqrt(1 - keep * keep);
  const z = new Float64Array(days + 1);
  z[0] = rng.normal();
  for (let d = 1; d <= days; d++) z[d] = (d <= cut ? keep : 1) * z[d - 1] + s * rng.normal();
  return z;
}
