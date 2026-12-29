import { createRng } from "@/lib/quant/rng";

export interface Joined {
  order: number;
  fill: number;
  fee: number;
}

export const FEES = [20, 15, 40, 25];
/** For each fill the order that it belongs to. Order 4 has none. */
export const FILLS = [1, 2, 2, 3, 3, 3];
export type How = "inner" | "left" | "grouped";

/** The rows that a query sees after it has brought orders and fills together. A fill of -1 means that there is none. */
export function join(how: How): Joined[] {
  const out: Joined[] = [];
  FEES.forEach((fee, i) => {
    const mine = FILLS.flatMap((o, f) => (o === i + 1 ? [f] : []));
    if (how === "grouped" || (how === "left" && !mine.length)) out.push({ order: i, fill: mine[0] ?? -1, fee });
    else for (const f of mine) out.push({ order: i, fill: f, fee });
  });
  return out;
}

export interface Market {
  /** when each quote was made, in seconds, and its middle in cents above the first one */
  at: Float64Array;
  mid: Float64Array;
  trades: { at: number; price: number }[];
}
export const SECONDS = 60;
export const PAYS = 5;
export const MOVES = 3;

/** Buyers pay 5 cents above the middle. The quote after a purchase is 3 cents higher and drifts back slowly. */
export function market(seed: number, count = 12): Market {
  const rng = createRng(seed);
  const at: number[] = [0];
  const mid: number[] = [0];
  const trades: Market["trades"] = [];
  let level = 0;
  for (let k = 0; k < count; k++) {
    const slot = (k * SECONDS) / count;
    const wide = SECONDS / count;
    // Two quotes for no reason, then the trade, then the quote that answers it.
    for (const share of [0.15 + 0.1 * rng.uniform(), 0.4 + 0.1 * rng.uniform()]) {
      level += 0.7 * rng.normal() - 1.5;
      at.push(slot + share * wide);
      mid.push(level);
    }
    const before = at[at.length - 1];
    const gap = (0.1 + 0.3 * rng.uniform()) * wide;
    const split = rng.uniform();
    trades.push({ at: before + gap * split, price: level + PAYS });
    level += MOVES;
    at.push(before + gap);
    mid.push(level);
  }
  return { at: Float64Array.from(at), mid: Float64Array.from(mid), trades };
}

export type Rule = "before" | "after" | "nearest";

/** Index of the quote that a query joins to a trade. */
export function quoteFor({ at }: Market, time: number, rule: Rule): number {
  let i = 0;
  while (i + 1 < at.length && at[i + 1] <= time) i++;
  const next = Math.min(i + 1, at.length - 1);
  if (rule === "before") return i;
  if (rule === "after") return next;
  return time - at[i] <= at[next] - time ? i : next;
}

export interface Month {
  first: Float64Array;
  final: Float64Array;
  gain: Float64Array;
  /** what the firm gains in the month after the correction was published */
  after: Float64Array;
}
export const FIRMS = 60;
export const PICKED = 15;
export const MONTHS = 60;

/** Reports that are corrected later. The price already contains what the first report was worth. */
export function reports(seed: number): Month[] {
  const rng = createRng(seed);
  const later = createRng(seed + 1000);
  return Array.from({ length: MONTHS }, () => {
    const final = Float64Array.from({ length: FIRMS }, () => 3 * rng.normal());
    const first = final.map((v) => v + 3 * rng.normal());
    const gain = final.map((v, i) => v - first[i] / 2 + 2 * rng.normal());
    return { first, final, gain, after: final.map(() => 2 * later.normal()) };
  });
}

/** The firms with the highest numbers. */
export const best = (x: Float64Array) => [...x.keys()].sort((a, b) => x[b] - x[a]).slice(0, PICKED);
