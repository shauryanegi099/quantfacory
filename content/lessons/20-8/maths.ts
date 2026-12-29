import type { Rng } from "@/lib/quant/rng";
import { createRng } from "@/lib/quant/rng";

/* ---------- A parking place before the theatre ---------- */

export const FAR = 30;
export const FREE = 0.2;
export const GARAGE = 30;

/** Average cost still to come if you drive on from the place at distance d. Index 1 to FAR. */
export function drivingOn(places = FAR, free = FREE, garage = GARAGE): Float64Array {
  const w = new Float64Array(places + 1);
  w[1] = garage;
  for (let d = 2; d <= places; d++) w[d] = free * Math.min(d - 1, w[d - 1]) + (1 - free) * w[d - 1];
  return w;
}
/** Average cost of an evening for the rule "take a free place where take[d] is true". */
export function parkingCost(take: (d: number) => boolean, free = FREE, garage = GARAGE): number {
  let v = garage;
  for (let d = 1; d <= FAR; d++) v = free * (take(d) ? d : v) + (1 - free) * v;
  return v;
}
/** A driver who learns from evenings. Returns the belief about driving on after each evening in `marks`. */
export function parkingSchool(rng: Rng, marks: number[], start: number, explore: number): Float64Array[] {
  const w = new Float64Array(FAR + 1).fill(start);
  const n = new Float64Array(FAR + 1);
  const out: Float64Array[] = [];
  const last = marks[marks.length - 1];
  let next = 0;
  for (let k = 0; k <= last; k++) {
    if (k === marks[next]) {
      out.push(w.slice());
      next++;
    }
    let d = FAR;
    let free = rng.uniform() < FREE;
    while (d >= 1) {
      const parks = free && (d <= w[d]) !== rng.uniform() < explore;
      if (parks) break;
      const freeNext = rng.uniform() < FREE;
      const later = d === 1 ? GARAGE : freeNext ? Math.min(d - 1, w[d - 1]) : w[d - 1];
      n[d]++;
      w[d] += (later - w[d]) / n[d] ** 0.7;
      free = freeNext;
      d--;
    }
  }
  return out;
}

/* ---------- Selling ten lots in five days ---------- */

export const LOTS = 10;
export const DAYS = 5;
export const RISK = 80;
export const MOVE = 20_000;
/** Impact bill per lot times lots: busy day, quiet day. */
export const IMPACT = [150, 450] as const;
const W = LOTS + 1;
/** Position of (day, market, lots left) in a table. */
export const at = (i: number, m: number, left: number) => (i * 2 + m) * W + left;

export interface Rule {
  sell: Uint8Array;
  value: Float64Array;
}

/** The exact answer, from the last day backwards. `stay`: chance that tomorrow is like today. */
export function solve(impact: readonly number[] = IMPACT, risk = RISK, stay = 0.5): Rule {
  const sell = new Uint8Array(DAYS * 2 * W);
  const value = new Float64Array((DAYS + 1) * 2 * W);
  for (let i = DAYS - 1; i >= 0; i--)
    for (let m = 0; m < 2; m++)
      for (let left = 0; left <= LOTS; left++) {
        let best = Infinity;
        for (let a = i === DAYS - 1 ? left : 0; a <= left; a++) {
          const keep = left - a;
          const cost = impact[m] * a * a + risk * keep * keep + stay * value[at(i + 1, m, keep)] + (1 - stay) * value[at(i + 1, 1 - m, keep)];
          if (cost < best - 1e-9) {
            best = cost;
            sell[at(i, m, left)] = a;
          }
        }
        value[at(i, m, left)] = best;
      }
  return { sell, value };
}

/** Average bill of any rule in the real market, without any drawing of random numbers. */
export function judge(sell: ArrayLike<number>, impact: readonly number[] = IMPACT, risk = RISK, stay = 0.5): number {
  let next = new Float64Array(2 * W);
  for (let i = DAYS - 1; i >= 0; i--) {
    const now = new Float64Array(2 * W);
    for (let m = 0; m < 2; m++)
      for (let left = 0; left <= LOTS; left++) {
        const a = i === DAYS - 1 ? left : Math.min(left, sell[at(i, m, left)]);
        const keep = left - a;
        now[m * W + left] = impact[m] * a * a + risk * keep * keep + stay * next[m * W + keep] + (1 - stay) * next[(1 - m) * W + keep];
      }
    next = now;
  }
  return (next[LOTS] + next[W + LOTS]) / 2;
}

/** A rule that sells the same number every day. */
export const evenly = new Uint8Array(DAYS * 2 * W).fill(2);

/** Average lots left after each day under a rule, over all markets. */
export function meanPath(sell: ArrayLike<number>): number[] {
  let prob = new Float64Array(W);
  prob[LOTS] = 1;
  const out = [LOTS];
  for (let i = 0; i < DAYS; i++) {
    const then = new Float64Array(W);
    for (let left = 0; left <= LOTS; left++)
      for (let m = 0; m < 2; m++) {
        const a = i === DAYS - 1 ? left : Math.min(left, sell[at(i, m, left)]);
        then[left - a] += prob[left] / 2;
      }
    prob = then;
    out.push(prob.reduce((s, p, l) => s + p * l, 0));
  }
  return out;
}

/** Q-learning. Every mark is a number of practice sales; returns the rule that looks best at each mark. */
export function practise(seed: number, marks: number[], noise: number, explore = 0.3): Uint8Array[] {
  const rng = createRng(seed);
  const size = DAYS * 2 * W * W;
  const q = new Float64Array(size);
  const n = new Uint32Array(size);
  const best = (i: number, m: number, left: number) => {
    if (i === DAYS - 1) return left;
    const row = at(i, m, left) * W;
    let a = 0;
    for (let k = 1; k <= left; k++) if (q[row + k] < q[row + a]) a = k;
    return a;
  };
  const out: Uint8Array[] = [];
  let next = 0;
  const last = marks[marks.length - 1];
  for (let k = 1; k <= last; k++) {
    let left = LOTS;
    let m = rng.uniform() < 0.5 ? 0 : 1;
    for (let i = 0; i < DAYS && left > 0; i++) {
      let a = i === DAYS - 1 ? left : best(i, m, left);
      if (i < DAYS - 1 && rng.uniform() < explore) a = Math.floor(rng.uniform() * (left + 1));
      const keep = left - a;
      let cost = IMPACT[m] * a * a * (0.5 + rng.uniform()) + RISK * keep * keep;
      if (noise > 0) cost += noise * keep * rng.normal();
      const then = rng.uniform() < 0.5 ? 0 : 1;
      if (keep > 0) cost += q[at(i + 1, then, keep) * W + best(i + 1, then, keep)];
      const cell = at(i, m, left) * W + a;
      n[cell]++;
      q[cell] += (cost - q[cell]) / n[cell] ** 0.7;
      left = keep;
      m = then;
    }
    if (k === marks[next]) {
      const rule = new Uint8Array(DAYS * 2 * W);
      for (let i = 0; i < DAYS; i++) for (let mm = 0; mm < 2; mm++) for (let l = 0; l <= LOTS; l++) rule[at(i, mm, l)] = best(i, mm, l);
      out.push(rule);
      next++;
    }
  }
  return out;
}
/** Marks at equal factors from 10 to `last`. */
export const marksTo = (last: number, count = 40) => [...new Set(Array.from({ length: count + 1 }, (_, i) => Math.round(10 * (last / 10) ** (i / count))))];
