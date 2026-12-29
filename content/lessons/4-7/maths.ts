import type { Rng } from "@/lib/quant/rng";

/** Doubling after each loss, at most `limit` rounds: the average result, and the chance to lose every round. */
export const allLost = (p: number, limit: number) => (1 - p) ** limit;
export const averageEvening = (p: number, limit: number) => 1 - (2 * (1 - p)) ** limit;
/** Average of all stakes placed on one evening. */
export const averageStaked = (p: number, limit: number) => Array.from({ length: limit }, (_, k) => (2 * (1 - p)) ** k).reduce((a, b) => a + b, 0);

export interface Lever {
  /** share of evenings that have ended one ahead */
  ahead: Float64Array;
  /** average place of all the others */
  rest: Float64Array;
  /** average place of all evenings */
  average: Float64Array;
  /** average number of rounds played */
  rounds: Float64Array;
}

/** Exact chances of a walk from 0 that stops at +1, and at -floor if floor > 0, after 0, 1, ..., last rounds. */
export function stopAhead(p: number, floor: number, last: number): Lever {
  const low = floor > 0 ? floor : last + 1;
  let at = new Float64Array(low + 2); // place i stands for the value i - low
  let next = new Float64Array(low + 2);
  at[low] = 1;
  const out: Lever = { ahead: new Float64Array(last + 1), rest: new Float64Array(last + 1), average: new Float64Array(last + 1), rounds: new Float64Array(last + 1) };
  for (let n = 1; n <= last; n++) {
    next.fill(0);
    next[low + 1] = at[low + 1];
    next[0] = at[0];
    let playing = 0;
    for (let i = 1; i <= low; i++) {
      playing += at[i];
      next[i + 1] += p * at[i];
      next[i - 1] += (1 - p) * at[i];
    }
    [at, next] = [next, at];
    let below = 0;
    for (let i = 0; i <= low; i++) below += at[i] * (i - low);
    out.ahead[n] = at[low + 1];
    out.rest[n] = below / (1 - at[low + 1]);
    out.average[n] = below + at[low + 1];
    out.rounds[n] = out.rounds[n - 1] + playing;
  }
  return out;
}

/** One such evening, played. */
export function evening(rng: Rng, p: number, floor: number, last: number): number[] {
  const path = [0];
  for (let n = 1, x = 0; n <= last; n++) {
    x += rng.uniform() < p ? 1 : -1;
    path.push(x);
    if (x === 1 || (floor > 0 && x === -floor)) break;
  }
  return path;
}

export const LOW = 90;
export const HIGH = 125;
export const START = 100;
/** The price moves by one grid step up or down, so it lands on both levels exactly. */
export const GRID = 0.5;
/** Chance that a price without trend and without jumps touches HIGH before LOW. */
export const highFirst = (start = START, low = LOW, high = HIGH) => (start - low) / (high - low);
