import type { Fact } from "@/lib/lesson-types";
import { digital } from "@/lib/quant/options";
import { normCdf } from "@/lib/quant/normal";
import { BASE, bell, corner, jumpTree, last, limit, move, pair, place, plain, smooth, tooLarge, tooLargeLimit, treeVol } from "./maths";

const nodes = (n: number) => ((n + 1) * (n + 2)) / 2;
/** Price of a payment of 1 above 100 with n steps, if the middle node counts with the given part. */
function step(n: number, middle: number) {
  const { x, w } = last(n, move("root", n));
  return Math.exp(-0.05) * w.reduce((sum, p, j) => sum + p * (Math.abs(x[j]) < 1e-9 ? middle : x[j] > 0 ? 1 : 0), 0);
}
/** The smallest even n from which on two smoothed trees stay within 0.001. */
let enough = 400;
while (Math.abs(pair(100, enough - 2) - limit(100)) < 0.001) enough -= 2;
const root = 0.2 / Math.sqrt(5000);
const hundred = Math.exp(0.03);
const strikes = Array.from({ length: 41 }, (_, i) => 80 + i);

export const facts: Fact[] = [
  ["guess: corner-between-nodes", 100 * (plain(100, 101) - limit(100)), 1.7, 0.05],
  ["guess: better-steps", enough, 48, 0],
  ["call in the limit", limit(100), 10.4506, 5e-5],
  ["put in the limit", limit(100, "put"), 5.5735, 5e-5],
  ["the limit that Python uses, strike 100", limit(100), 10.450584, 5e-7],
  ["the limit that Python uses, strike 110", limit(110), 6.040088, 5e-7],
  ["the limit that Python uses, strike 90", limit(90), 16.699448, 5e-7],
  ["the limit that Python uses, put", limit(100, "put"), 5.573526, 5e-7],
  ["copies: smallest", 1.1 ** -4, 0.68, 0.005],
  ["copies: one step down", 1.1 ** -2, 0.83, 0.005],
  ["copies: largest", 1.1 ** 4, 1.46, 0.005],
  ["16 copies: error of one, %", 100 * (1.1 ** 0.5 - 1), 4.9, 0.05],
  ["64 copies: error of one, %", 100 * (1.1 ** 0.25 - 1), 2.4, 0.05],
  ["too large after 4, %", 100 * tooLarge(4), 31, 0.5],
  ["too large after 16, %", 100 * tooLarge(16), 23, 0.5],
  ["too large after 64, %", 100 * tooLarge(64), 19, 0.5],
  ["too large in the limit, %", 100 * tooLargeLimit, 17, 0.5],
  ["lopsided tree: weight", 1 / (1 + 1.5 ** 2), 0.31, 0.005],
  ["lopsided tree: 5,000 steps", plain(100, 5000, 1.5 * root, -root / 1.5) - limit(100), 0.008, 0.0005],
  ["no risk", 100 - 100 * Math.exp(-0.05), 4.88, 0.005],
  ["moves like the step, 400 steps (Python has 5,000)", plain(100, 400, move("line", 400), -move("line", 400)), 4.88, 0.005],
  ["jumps: volatility, %", 100 * jumpTree(5000).vol, 20, 0.01],
  ["jumps: price", jumpTree(5000).price, 11.07, 0.005],
  ["size of a jump, %", 100 * (Math.exp(0.25) - 1), 28, 0.5],
  ["height of the bell at the strike", bell(0), 1.972, 0.0005],
  ["price of the triangle", corner(100, 0.5), 3.75, 0.005],
  ["place of the strike, even", place(100, 100), 0, 1e-9],
  ["place of the strike, odd", place(100, 101), 0.5, 1e-9],
  ["even trees, times n", 1000 * (plain(100, 1000) - limit(100)), -2, 0.005],
  ["odd trees, times n", 1001 * (plain(100, 1001) - limit(100)), 1.75, 0.005],
  ["100 steps", plain(100, 100), 10.4306, 5e-5],
  ["101 steps", plain(100, 101), 10.468, 5e-5],
  ["200 steps", plain(100, 200), 10.4406, 5e-5],
  ["even trees combined", 2 * 10.4406 - 10.4306, 10.4506, 1e-9],
  ["smoothed, 100 and 101 steps", 100 * (smooth(100, 100) - limit(100)) - 101 * (smooth(100, 101) - limit(100)), 0, 0.02],
  ["steps of the plain tree for 0.001", 2000 * (plain(100, 2000) - limit(100)), -2, 0.005],
  ["nodes, 2,000 steps, millions", nodes(2000) / 1e6, 2, 0.01],
  ["100 and 200 steps, largest error for strikes 80 to 120", Math.max(...strikes.map((K) => Math.abs(pair(K, 200) - limit(K)))), 0.0005, 0.0001],
  ["nodes, 100 and 200 steps", nodes(100) + nodes(200), 25_000, 500],
  ["times fewer", nodes(2000) / (nodes(100) + nodes(200)), 80, 2],
  ["strike 110, 28 steps, hundredths too high", 100 * (plain(110, 28) - limit(110)), 2, 0.2],
  ["strike 110, 54 steps, hundredths too high", 100 * (plain(110, 54) - limit(110)), 1, 0.2],
  ["how much more precise two trees are at 100 steps", (plain(100, 101) - limit(100)) / (pair(100, 100) - limit(100)), 126, 1],
  ["excess of q over one half, times 2 sigma / root dt", ((last(1000, move("root", 1000)).q - 0.5) * 2 * 0.2) / Math.sqrt(1 / 1000), 0.03, 0.0001],
  ["margin on 10,000 calls", 10_000 * 0.02, 200, 1e-9],
  ["fewest steps with volatility 2%", Math.ceil((0.05 / 0.02) ** 2 + 1e-9), 7, 0],
  ["problem 1: u", hundred, 1.0305, 5e-5],
  ["problem 1: d", 1 / hundred, 0.9704, 5e-5],
  ["problem 1: q", (Math.exp(0.0004) - 1 / hundred) / (hundred - 1 / hundred), 0.499, 0.0005],
  ["problem 3: volatility, %", 100 * treeVol(1.02, 0.985, 0.05, 1, 252), 27.5, 0.05],
  ["problem 5: limit", digital({ ...BASE, K: 100 }), 0.5323, 5e-5],
  ["problem 5: the limit is a weight", Math.exp(-0.05) * normCdf(0.15), 0.5323, 5e-5],
  ["problem 5: middle does not pay", step(100, 0), 0.4948, 5e-5],
  ["problem 5: middle pays", step(100, 1), 0.5696, 5e-5],
  ["problem 5: one node, by formula", Math.exp(-0.05) * Math.sqrt(2 / (100 * Math.PI)), 0.076, 0.0005],
  ["problem 5: with the cure", step(100, 0.5), 0.5322, 5e-5],
];
