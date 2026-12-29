/** Share of the gap to trade each day. k is the price of moving against the price of being away. Solves k a² + a = 1. */
export const part = (k: number) => 2 / (1 + Math.sqrt(1 + 4 * k));

/** How much of today's target to aim at, if the share `keep` of it is left after one day. */
export const aimShare = (a: number, keep: number) => a / (1 - (1 - a) * keep);

/** Whole bill for closing a gap of 1 by the same part each day, when the target then stays where it is. */
export const billOfOneGap = (a: number, k: number) => ((1 - a) ** 2 + k * a * a) / (a * (2 - a));

export interface Signal {
  /** correlation with the next return */
  edge: number;
  /** share that is left after one day */
  keep: number;
}

/** The two forecasts of the lesson, made up. */
export const FAST: Signal = { edge: 0.03, keep: 0.7 };
export const SLOW: Signal = { edge: 0.015, keep: 0.98 };
export const K = 56;

/**
 * Exact long-run numbers, per share and day, for unlinked shares with spread 1 and γ = 1.
 * Each day the part a of the gap to Σ share × edge × signal is traded, and trading x costs k x² / 2.
 */
export function longRun(signals: Signal[], shares: number[], a: number, k: number) {
  let gross = 0;
  let size = 0;
  let moved = 0;
  signals.forEach(({ edge, keep }, i) => {
    const aim = shares[i] * edge;
    const b = 1 - a;
    const withSignal = (a * aim) / (1 - b * keep);
    const square = (a * a * aim * aim * (1 + b * keep)) / ((1 - b * b) * (1 - b * keep));
    gross += edge * withSignal;
    size += square;
    moved += 2 * square - 2 * (b * square + a * aim * keep * withSignal);
  });
  const cost = (k * moved) / 2;
  return { gross, cost, net: gross - cost, size, worth: gross - cost - size / 2 };
}

/** Ratio of a year for N such shares. The small part of the spread that comes from the forecast is left out. */
export const yearly = (mean: number, size: number, shares: number) => (mean * Math.sqrt(252 * shares)) / Math.sqrt(size);
