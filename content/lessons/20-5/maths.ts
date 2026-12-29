import type { Rng } from "@/lib/quant/rng";

/** A coin-flip walk between two walls: the chance to end on each day, up to `limit` days, and what is still under way. */
export function exits(wall: number, limit: number) {
  let place = new Float64Array(2 * wall + 1);
  place[wall] = 1;
  const day = new Float64Array(limit + 1);
  for (let t = 1; t <= limit; t++) {
    const next = new Float64Array(2 * wall + 1);
    for (let i = 1; i < 2 * wall; i++) {
      next[i - 1] += place[i] / 2;
      next[i + 1] += place[i] / 2;
    }
    day[t] = next[0] + next[2 * wall];
    next[0] = next[2 * wall] = 0;
    place = next;
  }
  return { day, open: place.reduce((s, v) => s + v, 0) };
}

/** Average length of a label with walls and a time limit. */
export function averageDays(wall: number, limit: number) {
  const { day, open } = exits(wall, limit);
  return day.reduce((s, p, t) => s + p * t, 0) + open * limit;
}

export const YEARS = 10;
export const FIRMS = 500;
const VOL = 0.35;

export type Market = { paid: Float64Array[]; file: Float64Array[]; worth: Float64Array[]; splits: number[] };

/** Companies whose returns are pure chance. A company splits its shares two for one when they cost more than the limit. */
export function market(rng: Rng, limit = 100, firms = FIRMS): Market {
  const months = 12 * YEARS;
  const spread = VOL / Math.sqrt(12);
  const fair = (VOL * VOL) / 24;
  const out: Market = { paid: [], file: [], worth: [], splits: [] };
  for (let i = 0; i < firms; i++) {
    const paid = new Float64Array(months + 1);
    const worth = new Float64Array(months + 1);
    const pieces = new Float64Array(months + 1);
    paid[0] = Math.exp(Math.log(30) + 0.5 * rng.normal());
    worth[0] = pieces[0] = 1;
    for (let m = 1; m <= months; m++) {
      const step = Math.exp(spread * rng.normal() - fair);
      worth[m] = worth[m - 1] * step;
      paid[m] = paid[m - 1] * step;
      pieces[m] = pieces[m - 1];
      while (paid[m] > limit) {
        paid[m] /= 2;
        pieces[m] *= 2;
      }
    }
    out.paid.push(paid);
    out.worth.push(worth);
    out.file.push(paid.map((p, m) => (p * pieces[m]) / pieces[months]));
    out.splits.push(Math.round(Math.log2(pieces[months])));
  }
  return out;
}

/** Return over the next year of the cheapest fifth minus the dearest fifth, for each year. */
export function cheapMinusDear(m: Market, by: "paid" | "file"): number[] {
  const fifth = Math.floor(m.paid.length / 5);
  return Array.from({ length: YEARS }, (_, y) => {
    const now = 12 * y;
    const price = Float64Array.from(m[by], (p) => p[now]);
    const order = m.paid.map((_, i) => i).sort((a, b) => price[a] - price[b]);
    const gain = (list: number[]) => list.reduce((s, i) => s + m.worth[i][now + 12] / m.worth[i][now] - 1, 0) / list.length;
    return gain(order.slice(0, fifth)) - gain(order.slice(-fifth));
  });
}
