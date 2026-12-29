import { binomialPmf } from "@/lib/quant/binomial";
import { mixSeed, type Rng } from "@/lib/quant/rng";

/** The game of this lesson: stake a share of your money on a fair coin. Heads pays 1.2 times the stake on top. */
export const START = 100;
export const ODDS = 1.2;
export const ROUNDS = 50;

export const factors = (share: number) => ({ up: 1 + ODDS * share, down: 1 - share });
/** Money after `heads` good and `n - heads` bad rounds. */
export const money = (heads: number, n: number, share: number) => START * factors(share).up ** heads * factors(share).down ** (n - heads);
export const average = (n: number, share: number) => START * (1 + ((ODDS - 1) / 2) * share) ** n;
/** Money of the player in the middle, for an even number of rounds. */
export const middle = (n: number, share: number) => START * (factors(share).up * factors(share).down) ** (n / 2);

/** Exact share of losers, average, and standard deviation of the money after n rounds. */
export function exact(n = ROUNDS, share = 0.25) {
  const chance = binomialPmf(n, 0.5);
  const end = Float64Array.from({ length: n + 1 }, (_, k) => money(k, n, share));
  const mean = chance.reduce((s, c, k) => s + c * end[k], 0);
  const lose = chance.reduce((s, c, k) => s + (end[k] < START - 1e-9 ? c : 0), 0);
  const sd = Math.sqrt(chance.reduce((s, c, k) => s + c * (end[k] - mean) ** 2, 0));
  return { mean, lose, sd, sdLose: Math.sqrt(lose * (1 - lose)), end, chance };
}

/** Half of a 95% range for an average of `runs` results. */
export const margin = (sd: number, runs: number) => (1.96 * sd) / Math.sqrt(runs);

const ones = (x: number) => {
  let v = x - ((x >>> 1) & 0x55555555);
  v = (v & 0x33333333) + ((v >>> 2) & 0x33333333);
  return Math.imul((v + (v >>> 4)) & 0x0f0f0f0f, 0x01010101) >>> 24;
};
/** Number of heads in 50 tosses, counted from 50 random bits. */
export const heads50 = (rng: Rng) => ones(rng.bits()) + ones(rng.bits() >>> 14);

/** A seed of its own for every simulation of a scene. */
export const streamSeed = (seed: number, i: number) => mixSeed(seed, 1000 + i);

/** The toy generator of the text: five times the state plus three, modulo 16. */
export const toy = (seed: number, n: number) => {
  const list = [seed];
  while (list.length < n) list.push((5 * list[list.length - 1] + 3) % 16);
  return list;
};
