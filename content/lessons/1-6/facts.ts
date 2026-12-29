import type { Fact } from "@/lib/lesson-types";
import { createRng } from "@/lib/quant/rng";
import { average, exact, factors, heads50, margin, middle, toy } from "./maths";

const base = exact(50, 0.25);
const all = base.end.map((e, k) => e * base.chance[k]);
const sum = (x: ArrayLike<number>, from = 0) => Array.from(x).slice(from).reduce((a, b) => a + b, 0);

/** Average number of equal tosses of two generators with neighbouring seeds. */
let agree = 0;
for (let s = 1; s <= 2000; s++) {
  const [a, b] = [createRng(s), createRng(s + 1)];
  for (let k = 0; k < 50; k++) if (a.uniform() < 0.5 === b.uniform() < 0.5) agree++;
}

/** Growth of each round in logs: how far heads and tails lie from their middle. */
const swing = (f: number) => Math.log(factors(f).up / factors(f).down) / 2;
const own = Math.sqrt((swing(0.25) ** 2 + swing(0.2) ** 2) * 50);
const shared = (swing(0.25) - swing(0.2)) * Math.sqrt(50);
const gap = Math.log(middle(50, 0.2) / middle(50, 0.25));
const states = toy(7, 17);

/** In how many of `repeats` simulations does the reported 95% range hold the true average? In per cent. */
function honest(players: number, repeats: number) {
  const rng = createRng(606);
  let hits = 0;
  for (let r = 0; r < repeats; r++) {
    let [m, squares] = [0, 0];
    for (let i = 0; i < players; i++) {
      const x = base.end[heads50(rng)];
      m += x / players;
      squares += (x * x) / players;
    }
    if (Math.abs(m - base.mean) < margin(Math.sqrt(squares - m * m), players)) hits++;
  }
  return (100 * hits) / repeats;
}

export const facts: Fact[] = [
  ["guess: most-players-lose", middle(50, 0.25), 53, 0.5],
  ["guess: one-seed-one-list", agree / 2000, 25, 0.5],
  ["guess: two-questions-one-run", (100 * margin(base.sd, 10_000)) / base.mean, 11, 0.5],
  ["share of losers, relative error", (100 * margin(base.sdLose, 10_000)) / base.lose, 1.4, 0.05],
  ["average after 50 rounds", base.mean, 343.71, 0.005],
  ["average by the formula", average(50, 0.25), 343.71, 0.005],
  ["middle after 50 rounds", middle(50, 0.25), 53.1, 0.05],
  ["share of losers", 100 * base.lose, 66.41, 0.005],
  ["standard deviation of one run", base.sd, 1923, 0.5],
  ["standard deviation of a yes or no", base.sdLose, 0.47, 0.005],
  ["average, stake 10%", average(50, 0.1), 164, 0.5],
  ["middle, stake 10%", middle(50, 0.1), 122, 0.5],
  ["pair of rounds, stake 10%", 1.12 * 0.9, 1.008, 1e-9],
  ["average, stake 40%", average(50, 0.4), 711, 0.5],
  ["losers, stake 40%", 100 * exact(50, 0.4).lose, 84, 0.5],
  ["stalls: dry", 75 + 2.2 * 25, 130, 1e-9],
  ["stalls: dry, dry", 1.3 ** 2 * 100, 169, 1e-9],
  ["stalls: one of each", 130 * 0.75, 97.5, 1e-9],
  ["stalls: wet, wet", 0.75 ** 2 * 100, 56.25, 1e-9],
  ["stalls: average", (169 + 2 * 97.5 + 56.25) / 4, 105.06, 0.005],
  ["stories of 50 weekends, in million billions", 2 ** 50 / 1e15, 1.1, 0.05],
  ["middle per round", Math.sqrt(0.975), 0.987, 0.0005],
  ["range for the share of losers, points", 100 * margin(base.sdLose, 10_000), 0.9, 0.05],
  ["range for the average", margin(base.sd, 10_000), 38, 0.5],
  ["range for the average at 100,000, %", (100 * margin(base.sd, 100_000)) / base.mean, 3.5, 0.05],
  ["ranges that hold the average, 10,000 players, %", honest(10_000, 1000), 93, 1.6],
  ["runs for 1% of the share", ((1.96 * base.sdLose) / (0.01 * base.lose)) ** 2, 19_400, 50],
  ["runs for 1% of the average, millions", ((1.96 * base.sd) / (0.01 * base.mean)) ** 2 / 1e6, 1.2, 0.05],
  ["20% against 25%", gap, 0.432, 0.0005],
  ["the same, as a factor", Math.exp(gap), 1.54, 0.005],
  ["error with own luck, 100 players", (1.96 * own) / 10, 0.49, 0.005],
  ["error on the same luck", (1.96 * shared) / 10, 0.08, 0.005],
  ["players needed with own luck", 100 * (own / shared) ** 2, 4000, 60],
  ["richest players, %", 100 * sum(base.chance, 33), 1.6, 0.05],
  ["what they own, %", (100 * sum(all, 33)) / base.mean, 41, 0.5],
  ["half at stake: average", (256 + 80 + 80 + 25) / 4, 110.25, 1e-9],
  ["toy generator, 5th state", states[4], 11, 0],
  ["toy generator, different states", new Set(states).size, 16, 0],
  ["toy generator, back at the start", states[16], 7, 0],
  ["toy generator, odd and even take turns", states.slice(1).filter((s, i) => (s + states[i]) % 2 === 1).length, 16, 0],
  ["colleagues: error of the difference", Math.hypot(25, 59), 64, 0.1],
  ["colleagues: pooled", (309 + 393) / 2, 351, 0],
  ["best stake", 0.2 / 2.4, 1 / 12, 1e-12],
  ["middle at the best stake", middle(50, 1 / 12), 123, 0.5],
  ["middle at one sixth", middle(50, 1 / 6), 100, 1e-9],
];
