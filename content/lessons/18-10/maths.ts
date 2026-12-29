import { normInv, normPdf } from "@/lib/quant/normal";
import { createRng } from "@/lib/quant/rng";

/** Limit of a list of losses at the level: the smallest one that is not passed on that share of days (lesson 18.9). */
export function limit(losses: ArrayLike<number>, level: number): number {
  return Float64Array.from(losses).sort()[Math.ceil(level * losses.length - 1e-9) - 1];
}
/** Average of the worst part 1 − level. */
export function shortfall(losses: ArrayLike<number>, level: number): number {
  const q = limit(losses, level);
  let over = 0;
  for (let i = 0; i < losses.length; i++) over += Math.max(0, losses[i] - q);
  return q + over / losses.length / (1 - level);
}
export const normalShortfall = (level: number) => normPdf(normInv(level)) / (1 - level);

/** Everyday losses with a spread of 10 (thousand), and with a small chance one rare loss of the size `far` instead. */
export const DAILY = 10;
export function tailLoss(u: number, far: number, chance: number): number {
  return u > 1 - chance ? far : DAILY * normInv(Math.min(0.9999999, u / (1 - chance)));
}
/** Exact limit and shortfall at 99%, for a rare loss far beyond the everyday ones. */
export function rareWorld(far: number, chance: number): { limit: number; shortfall: number } {
  if (chance >= 0.01) return { limit: far, shortfall: far };
  const z = normInv(0.99 / (1 - chance));
  return { limit: DAILY * z, shortfall: ((1 - chance) * DAILY * normPdf(z) + chance * far) / 0.01 };
}

export const DAYS = 100;
export type Kind = "rare" | "shares";
/** One hundred days of two desks. */
export function twoDesks(kind: Kind, link: number, seed: number): { a: number[]; b: number[]; both: number[] } {
  const rng = createRng(seed);
  let a: number[];
  let b: number[];
  if (kind === "rare") {
    const days = [9, 23, 34, 41, 58, 67, 79, 92];
    a = Array.from({ length: DAYS }, (_, d) => (days.indexOf(d) % 2 === 0 ? 100 : 0));
    b = Array.from({ length: DAYS }, (_, d) => (days.indexOf(d) % 2 === 1 ? 100 : 0));
  } else {
    a = [];
    b = [];
    for (let d = 0; d < DAYS; d++) {
      const [x, y] = [rng.normal(), rng.normal()];
      a.push(40 * x);
      b.push(40 * (link * x + Math.sqrt(1 - link * link) * y));
    }
  }
  return { a, b, both: a.map((x, i) => x + b[i]) };
}
/** The days that a desk counts as its worst five. */
export function worstDays(losses: number[], n = 5): Set<number> {
  return new Set(losses.map((v, i) => [v, i]).sort((p, q) => q[0] - p[0] || p[1] - q[1]).slice(0, n).map(([, i]) => i));
}

/** Chances of 0, 1, 2, … breaks on n days, up to `top`. */
export function counts(n: number, p: number, top: number): Float64Array {
  const out = new Float64Array(top + 1);
  let log = n * Math.log(1 - p);
  for (let k = 0; k <= top; k++) {
    out[k] = k > n ? 0 : Math.exp(log);
    log += Math.log(Math.max(n - k, 1e-300)) - Math.log(k + 1) + Math.log(p) - Math.log(1 - p);
  }
  return out;
}
export const atLeast = (k: number, n: number, p: number) => 1 - counts(n, p, Math.max(k - 1, 0)).reduce((s, v) => s + v, k > 0 ? 0 : -1);
/** Fewest breaks that a test at 5% calls too many. */
export function alarmFrom(n: number, p: number): number {
  let below = 0;
  const c = counts(n, p, 200);
  for (let k = 0; k <= 200; k++) {
    if (1 - below <= 0.05) return k;
    below += c[k];
  }
  return 201;
}
export const power = (n: number, p: number, truth: number) => atLeast(alarmFrom(n, p), n, truth);

export const choose = (n: number, k: number) => {
  let c = 1;
  for (let i = 1; i <= k; i++) c = (c * (n - k + i)) / i;
  return k < 0 || k > n ? 0 : c;
};
/** Chance of at least j pairs of breaks on days in a row, if N breaks lie at random on n days. */
export function pairsChance(n: number, N: number, j: number): number {
  let good = 0;
  for (let i = j; i < N; i++) good += choose(N - 1, i) * choose(n - N + 1, N - i);
  return good / choose(n, N);
}
