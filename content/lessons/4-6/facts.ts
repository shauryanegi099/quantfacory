import { binomialPmf } from "@/lib/quant/binomial";
import type { Fact } from "@/lib/lesson-types";
import { createRng } from "@/lib/quant/rng";
import { averageByListing, averageFrom, chanceOfMoment, evening, exactGains, PRIZES, STEPS, TICKETS } from "./maths";

const walk = (() => {
  const rng = createRng(25793);
  const x = [0];
  for (let i = 0; i < STEPS; i++) x.push(x[i] + (rng.uniform() < 0.5 ? 1 : -1));
  return x;
})();

/** Largest difference between the formula and a list of all futures. */
function miss(): number {
  let worst = 0;
  for (const watch of ["price", "square", "level"])
    for (const up of [0.4, 0.5, 0.58])
      for (const [x, t] of [[0, 0], [12, 40], [-6, 70]])
        for (const more of [1, 7, 30]) worst = Math.max(worst, Math.abs(averageFrom(watch, x, t, more, up) - averageByListing(watch, x, t, more, up)));
  return worst;
}

const wins = (level: number) => {
  const rng = createRng(1);
  let n = 0;
  for (let i = 0; i < 40_000; i++) if (evening(rng, level).win) n++;
  return (100 * n) / 40_000;
};

// The limit order: 100 steps of 1, and 10 below the start.
const ends = binomialPmf(STEPS, 0.5);
const at = (s: number) => ends[(STEPS + s) / 2];
let beyond = 0;
for (let s = 12; s <= STEPS; s += 2) beyond += at(s);
const filled = 2 * beyond + at(10);

/** Exact movement of the honest forecast over 21 weeks, by going back through the table. */
function movement(): number {
  let chance: number[] = Array.from({ length: 22 }, (_, j) => (2 * j > 21 ? 1 : 0));
  let ahead = chance.map(() => 0);
  for (let k = 21; k > 0; k--) {
    const now = Array.from({ length: k }, (_, j) => (chance[j] + chance[j + 1]) / 2);
    ahead = now.map((m, j) => ((chance[j] - m) ** 2 + (chance[j + 1] - m) ** 2) / 2 + (ahead[j] + ahead[j + 1]) / 2);
    chance = now;
  }
  return ahead[0];
}

const profit = exactGains("profit", 0.5);
const q = (102 - 98) / (107 - 98);

/** Buy one more share for each point below the start: the exact chances, by following place and gain together. */
const averagingDown = (() => {
  const LOW = 5100; // the worst possible gain is -5,050
  const WIDE = LOW + STEPS + 1;
  let at = Array.from({ length: 2 * STEPS + 1 }, () => new Float64Array(WIDE));
  at[STEPS][LOW] = 1;
  for (let k = 0; k < STEPS; k++) {
    const next = Array.from({ length: 2 * STEPS + 1 }, () => new Float64Array(WIDE));
    for (let s = -k; s <= k; s += 1) {
      const held = 1 + Math.max(0, -s);
      at[STEPS + s].forEach((chance, g) => {
        if (!chance) return;
        next[STEPS + s + 1][g + held] += chance / 2;
        next[STEPS + s - 1][g - held] += chance / 2;
      });
    }
    at = next;
  }
  let [won, large, mean] = [0, 0, 0];
  for (const row of at)
    row.forEach((chance, i) => {
      const g = i - LOW;
      if (g > 0) won += chance;
      if (g < -250) large += chance;
      mean += g * chance;
    });
  return { won: 100 * won, large: 100 * large, mean };
})();

export const facts: Fact[] = [
  ["guess: martingale-fan", averageFrom("price", walk[40], 40, 60, 0.5), 112, 1e-9],
  ["guess: waiting-for-the-moment", (100 * PRIZES) / TICKETS, 20, 1e-9],
  ["guess: rules-and-shapes", 100 * profit.won, 77, 0.5],
  ["fan: price at step 70", 100 + walk[70], 94, 0],
  ["signature: E[S_t | F_s] = S_s, by listing all futures", miss(), 0, 1e-9],
  ["tombola: wait for 25%", wins(0.25), 20, 0.7],
  ["tombola: wait for 40%", wins(0.4), 20, 0.7],
  ["tombola: 25% comes", 100 * chanceOfMoment(0.25), 80, 1e-6],
  ["tombola: 40% comes", 100 * chanceOfMoment(0.4), 46, 0.5],
  ["tombola: after a win and after a blank", 0.2 * (39 / 199) + 0.8 * (40 / 199), 0.2, 1e-12],
  ["take profit: average of the other runs", (100 * (3 * 0.76435 + 2 * (profit.won - 0.76435))) / (100 * (1 - profit.won)), 10, 0.1],
  ["take profit: average", profit.mean[STEPS], 0, 1e-12],
  ["take profit: 3 reached", 100 * (2 * (beyond + at(10) + at(8) + at(6) + at(4))), 76.4, 0.05],
  ["cut the loss: runs with a gain", 100 * exactGains("loss", 0.5).won, 32.5, 0.05],
  ["buy the fall: runs with a gain, exact", averagingDown.won, 77, 0.2],
  ["buy the fall: loses more than 250, exact", averagingDown.large, 1, 0.1],
  ["buy the fall: average, exact", averagingDown.mean, 0, 1e-9],
  ["small edge: hold", exactGains("hold", 0.51).mean[STEPS], 2, 1e-9],
  ["limit order: filled", 100 * filled, 32, 0.05],
  ["limit order: pays more otherwise", (10 * filled) / (1 - filled), 4.7, 0.01],
  ["one-step tree: q", 9 * q, 4, 1e-12],
  ["claim: fair price", (7 * q) / 1.02, 3.05, 0.001],
  ["claim: forecast", (7 * 0.7) / 1.02, 4.8, 0.005],
  ["hedge: cost of the shares", (7 / 9) * 100, 77.78, 0.005],
  ["hedge: loan", ((7 / 9) * 98) / 1.02, 74.73, 0.005],
  ["hedge: total", (7 / 9) * 100 - ((7 / 9) * 98) / 1.02, 3.05, 0.001],
  ["movement of the honest forecast", movement(), 0.25, 1e-12],
];
