import type { Fact } from "@/lib/lesson-types";
import { createRng } from "@/lib/quant/rng";
import { mean, std } from "@/lib/quant/stats";
import { endless, FLOCK, follow, meeting, next, RINGS, SETTLED, shareError, step, stormShare, swing, type Table } from "./maths";

const rng = createRng(43);
const barn = follow([0, 0, 1], FLOCK, 24);
const settled = step(SETTLED, FLOCK);

/** One long walk of a sheep: share of time in the barn, and time between two visits. */
const walk = (P: Table, n: number, from: number) => {
  const out = [from];
  for (let k = 0; k < n; k++) out.push(next(rng, P[out[k]]));
  return out;
};
const sheep = walk(FLOCK, 200_000, 2);
const visits = sheep.flatMap((v, i) => (v === 2 ? [i] : []));

const MARKET: Table = [
  [0.99, 0.01],
  [0.05, 0.95],
];
const market = walk(MARKET, 400_000, 0);
/** Shares of stormy days in many separate records of 500 days. */
const records = Array.from({ length: 1500 }, () => mean(walk(MARKET, 500, rng.uniform() < 1 / 6 ? 1 : 0).slice(1)));

const RATINGS: Table = [
  [0.95, 0.04, 0.01],
  [0.1, 0.8, 0.1],
  [0, 0, 1],
];

/** A knight on an empty board: moves from every square, and the walk home from a corner. */
const jumps = [1, 2, -1, -2].flatMap((a) => [1, 2, -1, -2].filter((b) => Math.abs(a) !== Math.abs(b)).map((b) => [a, b]));
const reach = (s: number) => jumps.map(([a, b]) => [(s >> 3) + a, (s & 7) + b]).filter(([x, y]) => x >= 0 && x < 8 && y >= 0 && y < 8).map(([x, y]) => 8 * x + y);
const board = Array.from({ length: 64 }, (_, s) => reach(s));
const trips = Array.from({ length: 20_000 }, () => {
  let s = 0;
  for (let k = 1; ; k++) {
    s = board[s][Math.floor(rng.uniform() * board[s].length)];
    if (s === 0) return k;
  }
});

/** Orders in a queue: one more with chance p, one fewer with 1 − p, never below zero. Average length. */
const queue = (p: number) => p / (1 - 2 * p);
let q = 0;
let total = 0;
for (let k = 0; k < 2_000_000; k++) {
  q = rng.uniform() < 0.4 ? q + 1 : Math.max(0, q - 1);
  total += q;
}

const far = endless(0, 1000, 160);

export const facts: Fact[] = [
  ["guess: flock-settles", 500 * barn[24][2], 100, 0.01],
  ["flock: stationary, hill", settled[0], 0.4, 1e-12],
  ["flock: stationary, river", settled[1], 0.4, 1e-12],
  ["flock: stationary, barn", settled[2], 0.2, 1e-12],
  ["barn after one hour", 500 * barn[1][2], 200, 1e-9],
  ["barn after two hours", 500 * barn[2][2], 120, 1e-9],
  ["hill after two hours", 500 * barn[2][0], 220, 1e-9],
  ["changes of place per hour", 500 * SETTLED.reduce((a, m, i) => a + m * (1 - FLOCK[i][i]), 0), 220, 1e-9],
  ["share of time in the barn, one sheep", visits.length / sheep.length, 0.2, 0.005],
  ["hours between two visits", (visits[visits.length - 1] - visits[0]) / (visits.length - 1), 5, 0.12],
  ["chance to meet within an hour", meeting(FLOCK), 0.5, 1e-12],
  ["ring, all conditions", follow([1, 0, 0, 0], RINGS.good, 24)[24][0], 0.25, 1e-4],
  ["halves, began at A", follow([1, 0, 0, 0], RINGS.split, 24)[24][0], 0.5, 1e-4],
  ["halves, began at D", follow([0, 0, 0, 1], RINGS.split, 24)[24][0], 0, 1e-12],
  ["changing sides, even step", follow([1, 0, 0, 0], RINGS.back, 24)[24][0], 0.5, 1e-12],
  ["changing sides, odd step", follow([1, 0, 0, 0], RINGS.back, 23)[23][0], 0, 1e-12],
  ["no end, 24 steps", 100 * far[24][160], 11, 0.5],
  ["no end, 1000 steps", 100 * far[1000][160], 1.8, 0.05],
  ["guess: calm-and-storm", 100 * stormShare(0.01, 0.05), 16.7, 0.05],
  ["stormy days in one long record", 100 * mean(market), 16.7, 1.6],
  ["shorter storms", 100 * stormShare(0.01, 0.2), 4.8, 0.05],
  ["more and shorter storms", stormShare(0.05, 0.25), 1 / 6, 1e-12],
  ["half-life in days", Math.log(2) / -Math.log(0.94), 11.2, 0.05],
  ["ten-day swing in money, calm", 10_000 * swing(0, 10), 37_007, 1],
  ["ten-day swing in money, storm", 10_000 * swing(1, 10), 84_571, 1],
  ["ten-day swing in money, long run", 10_000 * swing(1 / 6, 10), 48_305, 1],
  ["wrong error of a share, 500 days", 100 * Math.sqrt(5 / 36 / 500), 1.7, 0.05],
  ["right error of a share, 500 days", 100 * shareError(0.01, 0.05, 500), 9.5, 0.05],
  ["the same, simulated", 100 * std(records), 9.1, 0.6],
  ["factor for the link", 1.94 / 0.06, 32, 0.5],
  ["2,000 days count like", 2000 / (1.94 / 0.06), 62, 0.2],
  ["storms in 2,000 days", 2000 / 6 / 20, 17, 0.4],
  ["default within 5 years, good", 100 * follow([1, 0, 0], RATINGS, 5)[5][2], 7.7, 0.05],
  ["default within 5 years, weak", 100 * follow([0, 1, 0], RATINGS, 5)[5][2], 34.7, 0.05],
  ["default within 50 years, good", 100 * follow([1, 0, 0], RATINGS, 50)[50][2], 72, 0.5],
  ["printer: share of days out of order", 100 * stormShare(0.05, 0.45), 10, 1e-9],
  ["knight: moves on the whole board", board.reduce((a, r) => a + r.length, 0), 336, 0],
  ["knight: average way home", mean(trips), 168, 5],
  ["queue at 0.40, simulated", total / 2_000_000, queue(0.4), 0.06],
  ["queue at 0.45", queue(0.45), 4.5, 1e-9],
  ["queue at 0.49", queue(0.49), 24.5, 1e-9],
  ["queue at 0.499", queue(0.499), 249.5, 1e-6],
];
