import type { Fact } from "@/lib/lesson-types";
import { averageWorth, bestScale, dot, FAIR, histories, holdings, MARKET, oneView, RATIO2, river, solve, TABLE } from "./maths";

const S = Math.sqrt(RATIO2);
const mean = (x: number[]) => x.reduce((s, v) => s + v, 0) / x.length;
const four = histories(60000, 4, 10, S, 1);
const twelve = histories(30000, 12, 10, S, 2);
const long = histories(30000, 4, 50, S, 3);
const alone = oneView([0, 0, 1, 0], 8, 0.5);
const full = oneView([0, 0, 1, 0], 8, 1);
const pair = oneView([-1, 0, 1, 0], 1, 0.5);
const typed = holdings(FAIR.map((v, i) => (i === 2 ? 8 : v)));
const sa = dot(FAIR, solve(TABLE, FAIR));

export const facts: Fact[] = [
  ["guess: promise-and-truth", mean(four.map((d) => d.promised)), 0.71, 0.006],
  ["guess: one-opinion-moves-all", alone.excess[0], 7.4, 0.05],
  ["guess: how-much-to-believe", 100 * bestScale(RATIO2, 4, 10), 29, 0.5],
  ["real ratio, four funds", mean(four.map((d) => d.real)), 0.21, 0.006],
  ["promise, twelve funds", mean(twelve.map((d) => d.promised)), 1.13, 0.03],
  ["real ratio, twelve funds", mean(twelve.map((d) => d.real)), 0.14, 0.01],
  ["promise, fifty years", mean(long.map((d) => d.promised)), 0.47, 0.01],
  ["real ratio, fifty years", mean(long.map((d) => d.real)), 0.33, 0.01],
  ["river: weight", river().weight, 0.8, 1e-9],
  ["river: upstream", river().up, 220, 1e-9],
  ["river: downstream", river().down, 162, 1e-9],
  ["problem 1: upstream", river(100).up, 212.5, 1e-9],
  ["problem 1: downstream", river(100).down, 157.5, 1e-9],
  ["years until the plug-in mix beats cash", 4 / RATIO2, 25, 0.4],
  ["part of the promise that is luck", 0.4 / (0.4 + RATIO2), 0.71, 0.005],
  ["worth at the best part", averageWorth(bestScale(RATIO2, 4, 10), RATIO2, 4, 10), 0.6, 0.05],
  ["worth of the full mix", averageWorth(1, RATIO2, 4, 10), -3, 0.05],
  ["promise of the full mix", (100 * (RATIO2 + 0.4)) / 8, 7, 0.05],
  ["worth is zero again at", 2 * bestScale(RATIO2, 4, 10), 0.58, 0.005],
  ["best part after forty years, %", 100 * bestScale(RATIO2, 4, 40), 62, 0.5],
  ["market average of shares", FAIR[0], 5.9, 0.05],
  ["market average of property", FAIR[2], 4.7, 0.05],
  ["half way to 8", alone.excess[2], 6.3, 0.05],
  ["bonds move by", alone.excess[1] - FAIR[1], 0.1, 0.05],
  ["property held, half belief", alone.w[2], 0.36, 0.005],
  ["shares held stay", alone.w[0] - MARKET[0], 0, 1e-9],
  ["property held, full belief", full.w[2], 0.57, 0.005],
  ["pair: shares", pair.w[0], 0.16, 0.005],
  ["pair: property", pair.w[2], 0.44, 0.005],
  ["market says about the pair", FAIR[2] - FAIR[0], -1.2, 0.05],
  ["typed in: property", typed[2], 1.38, 0.005],
  ["typed in: shares", typed[0], -0.39, 0.005],
  ["world A: theory for the plug-in portfolio", (100 * (sa - 0.4)) / 8, -3.2, 0.05],
  ["problem 2: years", 10 / 0.25, 40, 1e-9],
  ["problem 2: part", bestScale(0.25, 10, 20), 1 / 3, 1e-9],
  ["problem 4: ratio by luck", Math.sqrt(30 / 10), 1.7, 0.05],
];
