import { normCdf } from "@/lib/quant/normal";

/** One piece of a sum: whole-number values and their chances. */
export interface Piece {
  name: string;
  values: number[];
  chances: number[];
  most: number;
}

export const PIECES: Record<string, Piece> = {
  // weights in units of 100 kg: a small car, a large car, a van
  ferry: { name: "Vehicles on a ferry", values: [12, 20, 35], chances: [0.6, 0.3, 0.1], most: 100 },
  coin: { name: "Heads of a coin", values: [0, 1], chances: [0.5, 0.5], most: 400 },
  claims: { name: "Claims: one policy in 20", values: [0, 1], chances: [0.95, 0.05], most: 400 },
};

const moment = (p: Piece, f: (v: number) => number) => p.values.reduce((s, v, i) => s + p.chances[i] * f(v), 0);
export const meanOf = (p: Piece) => moment(p, (v) => v);
export const sdOf = (p: Piece) => Math.sqrt(moment(p, (v) => (v - meanOf(p)) ** 2));
/** E|X − μ|³/σ³, the number in the Berry-Esseen bound. */
export const thirdOf = (p: Piece) => moment(p, (v) => Math.abs(v - meanOf(p)) ** 3) / sdOf(p) ** 3;

/** Exact chances of the sum of n pieces, for every n in the list (rising). */
export function sums(p: Piece, ns: number[]): Float64Array[] {
  const out: Float64Array[] = [];
  const top = Math.max(...p.values);
  let now = Float64Array.of(1);
  let n = 0;
  for (const goal of ns) {
    for (; n < goal; n++) {
      const next = new Float64Array(now.length + top);
      for (let i = 0; i < now.length; i++) if (now[i] > 0) p.values.forEach((v, k) => (next[i + v] += now[i] * p.chances[k]));
      now = next;
    }
    out.push(now);
  }
  return out;
}

/** Chance that the sum is larger than `limit`. */
export function above(pmf: Float64Array, limit: number): number {
  let s = 0;
  for (let k = Math.floor(limit + 1e-9) + 1; k < pmf.length; k++) s += pmf[k];
  return s;
}

/** Largest distance between the exact distribution function and the normal one. */
export function worstError(pmf: Float64Array, mean: number, sd: number): number {
  let below = 0;
  let worst = 0;
  for (let k = 0; k < pmf.length; k++) {
    const phi = normCdf((k - mean) / sd);
    worst = Math.max(worst, Math.abs(below - phi));
    below += pmf[k];
    worst = Math.max(worst, Math.abs(below - phi));
  }
  return worst;
}
