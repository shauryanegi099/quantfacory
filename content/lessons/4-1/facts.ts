import { binomialPmf } from "@/lib/quant/binomial";
import type { Fact } from "@/lib/lesson-types";
import { expectedChanges, expectedTies, level, linkedVariance, notAhead, oneLeads } from "./maths";

/** Average number of lead changes in a fair game, by following the score and the last leader. */
function changesByCounting(n: number): number {
  // state: score s and, at s = 0, who led last. chance[side][s + n]
  let up = new Float64Array(2 * n + 3);
  let down = new Float64Array(2 * n + 3);
  up[n + 2] = 0.5; // after the first game the score is +1 ...
  down[n] = 0.5; // ... or -1
  let changes = 0;
  for (let k = 2; k <= n; k++) {
    const u = new Float64Array(2 * n + 3);
    const d = new Float64Array(2 * n + 3);
    for (let s = -n; s <= n; s++) {
      const i = s + n + 1;
      for (const step of [-1, 1]) {
        const to = s + step;
        const a = up[i] / 2;
        const b = down[i] / 2;
        if (to > 0) {
          u[i + step] += a + b;
          changes += b;
        } else if (to < 0) {
          d[i + step] += a + b;
          changes += a;
        } else {
          u[i + step] += a;
          d[i + step] += b;
        }
      }
    }
    up = u;
    down = d;
  }
  return changes;
}

/** Chance that a fair walk goes further than `limit` from its start at some time during n steps. */
function everBeyond(limit: number, n: number): number {
  let at = new Float64Array(2 * limit + 3);
  at[limit + 1] = 1;
  let out = 0;
  for (let k = 0; k < n; k++) {
    const next = new Float64Array(2 * limit + 3);
    for (let i = 1; i <= 2 * limit + 1; i++) {
      next[i - 1] += at[i] / 2;
      next[i + 1] += at[i] / 2;
    }
    out += next[0] + next[2 * limit + 2];
    next[0] = next[2 * limit + 2] = 0;
    at = next;
  }
  return out;
}

const luck = (p: number, z: number) => (z * z * 4 * p * (1 - p)) / (2 * p - 1) ** 2;
const both = binomialPmf(10, 0.5).reduce((s, c) => s + c * c, 0);

export const facts: Fact[] = [
  ["guess: score-on-the-door", changesByCounting(1000), 12, 0.2],
  ["guess: edge-against-luck", 100 * notAhead(100, 0.52), 38, 0.5],
  ["guess: steps-that-remember", Math.sqrt(linkedVariance(400, 0.4)), 16.3, 0.05],
  ["formula for the lead changes", expectedChanges(1000), changesByCounting(1000), 1e-6],
  ["lead changes in 100 games", expectedChanges(100), 3.5, 0.05],
  ["one of two leads 85%", 100 * oneLeads(500, 0.85), 51, 0.2],
  ["a given player leads 15% or less", (100 * 2 * Math.asin(Math.sqrt(0.15))) / Math.PI, 25, 0.5],
  ["the same in a long game", (100 * 4 * Math.asin(Math.sqrt(0.15))) / Math.PI, 51, 0.5],
  ["one of two leads 95%", 100 * oneLeads(500, 0.95), 29, 0.2],
  ["typical gap after 10 games", Math.sqrt(10), 3.2, 0.05],
  ["typical gap after 1,000 games", Math.sqrt(1000), 31.6, 0.05],
  ["level after 1,000 games", 100 * level(500), 2.5, 0.05],
  ["level after 10,000 games", 100 * level(5000), 0.8, 0.005],
  ["average ties in 1,000 games", expectedTies(500), 24.25, 0.005],
  ["average ties in 10,000 games", expectedTies(5000), 78.8, 0.05],
  ["ties by adding up", Array.from({ length: 500 }, (_, k) => level(k + 1)).reduce((a, b) => a + b, 0), 24.25, 0.005],
  ["approximation of the ties", 2 * Math.sqrt(500 / Math.PI), 25.2, 0.05],
  ["average distance after 1,000 games", 1000 * level(500), 25.2, 0.05],
  ["edge meets luck at 52%", luck(0.52, 1.96), 2400, 5],
  ["edge meets luck at 55%", luck(0.55, 1.96), 380, 1],
  ["better player ahead after 2,500", 100 - 100 * notAhead(2500, 0.52), 98, 0.5],
  ["edge after 100 games at 52%", 100 * 0.04, 4, 1e-9],
  ["luck after 100 games", 1.96 * Math.sqrt(4 * 0.52 * 0.48 * 100), 20, 0.5],
  ["repeating steps after 400", Math.sqrt(linkedVariance(400, 0.6)), 24.5, 0.05],
  ["variance per step when 40% repeat", linkedVariance(400, 0.4) / 400, 2 / 3, 0.002],
  ["loss in ten days", 100_000 * Math.sqrt(10), 316_000, 300],
  ["95% cushion for 25 days", 1.96 * 100_000 * 5, 980_000, 1e-6],
  ["better fund not ahead, 52%, 1,000 days", notAhead(1000, 0.52), 0.109, 0.0005],
  ["better fund not ahead, 51%, 250 days", notAhead(250, 0.51), 0.4, 0.0005],
  ["better fund not ahead, 55%, 250 days", notAhead(250, 0.55), 0.064, 0.0005],
  ["days for 98% at 52%", luck(0.52, 2), 2496, 0.5],
  ["bikes: beyond 40 after 400", 200 * binomialPmf(400, 0.5).slice(221).reduce((s, c) => s + c, 0), 4.0, 0.05],
  ["bikes: beyond 40 at some time", 100 * everBeyond(40, 400), 8, 0.1],
  ["bikes: level after 400", 100 * level(200), 4.0, 0.02],
  ["games until 51% shows", luck(0.51, 2), 9996, 0.5],
  ["same number of heads", 100 * both, 17.6, 0.05],
  ["the same as a level walk", level(10), both, 1e-9],
  ["approximation for ten flips each", 100 / Math.sqrt(10 * Math.PI), 17.8, 0.05],
  ["biased walk: average number of ties", 1 / 0.04 - 1, 24, 1e-9],
  ["biased walk: ties, added up", Array.from({ length: 60_000 }, (_, i) => i + 1).reduce((s, _, i, a) => ((a[i] = (i ? a[i - 1] : 1) * ((2 * i + 1) / (2 * i + 2)) * 4 * 0.52 * 0.48), s + a[i]), 0), 24, 1e-3],
];
