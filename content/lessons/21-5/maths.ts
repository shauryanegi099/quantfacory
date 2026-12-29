import { createRng } from "@/lib/quant/rng";

/** Chance to end with the very best of n offers, if the first r are only looked at. */
export function win(r: number, n: number): number {
  if (r === 0) return 1 / n;
  let sum = 0;
  for (let k = r + 1; k <= n; k++) sum += 1 / (k - 1);
  return (r * sum) / n;
}

export interface Search {
  /** quality of the offers in the order in which they come, 1 is the best */
  rank: Int32Array;
  taken: number;
  won: boolean;
}
export const OFFERS = 100;
export const SEARCHES = 300;

/** Many searches with offers in a random order. The first `skip` are only looked at. */
export function searches(skip: number, seed: number): Search[] {
  const rng = createRng(seed);
  return Array.from({ length: SEARCHES }, () => {
    const rank = Int32Array.from({ length: OFFERS }, (_, i) => i + 1);
    for (let i = OFFERS - 1; i > 0; i--) {
      const j = Math.floor(rng.uniform() * (i + 1));
      [rank[i], rank[j]] = [rank[j], rank[i]];
    }
    const mark = Math.min(OFFERS + 1, ...rank.subarray(0, skip));
    let taken = OFFERS - 1;
    for (let i = skip; i < OFFERS; i++)
      if (rank[i] < mark) {
        taken = i;
        break;
      }
    return { rank, taken, won: rank[taken] === 1 };
  });
}

export interface Stick {
  /** the two places where the stick breaks */
  a: number;
  b: number;
  triangle: boolean;
}
export const STICKS = 1500;
export type How = "both" | "longer" | "coin";

/** Chance of a triangle for each way to break the stick. */
export const TRIANGLE: Record<How, number> = { both: 1 / 4, longer: 2 * Math.log(2) - 1, coin: Math.log(2) - 1 / 2 };

/** Sticks of length 1 in three pieces: two random cuts, or one cut and then one in the longer piece, or in a piece chosen by a coin. */
export function sticks(how: How, seed: number): Stick[] {
  const rng = createRng(seed);
  return Array.from({ length: STICKS }, () => {
    const a = rng.uniform();
    const u = rng.uniform();
    const left = how === "coin" ? rng.uniform() < 0.5 : a > 0.5;
    const b = how === "both" ? u : left ? a * u : a + (1 - a) * u;
    const [low, high] = a < b ? [a, b] : [b, a];
    return { a, b, triangle: Math.max(low, high - low, 1 - high) < 0.5 };
  });
}

export const GAMES = 400;
export interface Wait {
  tosses: string;
  hth: number;
  htt: number;
}

/** Tosses of a coin until both patterns have come up. */
export function waits(seed: number): Wait[] {
  const rng = createRng(seed);
  return Array.from({ length: GAMES }, () => {
    let tosses = "";
    let [hth, htt] = [0, 0];
    while (!hth || !htt) {
      tosses += rng.uniform() < 0.5 ? "H" : "T";
      if (!hth && tosses.endsWith("HTH")) hth = tosses.length;
      if (!htt && tosses.endsWith("HTT")) htt = tosses.length;
    }
    return { tosses, hth, htt };
  });
}

/** Mean waiting time for a pattern of a fair coin, from the overlaps of the pattern with itself. */
export function meanWait(pattern: string): number {
  let sum = 0;
  for (let k = 1; k <= pattern.length; k++) if (pattern.startsWith(pattern.slice(-k))) sum += 2 ** k;
  return sum;
}
