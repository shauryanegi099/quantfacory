import type { Fact } from "@/lib/lesson-types";
import { aimShare, billOfOneGap, FAST, K, longRun, part, SLOW, yearly } from "./maths";

const a = part(K);
const both = [FAST, SLOW];
const ahead = both.map((s) => aimShare(a, s.keep));
const all = longRun(both, [1, 1], 1, K);
const target = longRun(both, [1, 1], a, K);
const aim = longRun(both, ahead, a, K);
const ratio = (l: { size: number }, mean: number) => yearly(mean, l.size, 40);

/** Long-run bill for a target with spread 1. */
function bill(x: number, share: number, keep: number, k: number) {
  const b = 1 - x;
  const mixed = (x * share) / (1 - b * keep);
  const square = ((x * share) ** 2 * (1 + b * keep)) / ((1 - b * b) * (1 - b * keep));
  return square - 2 * mixed + 1 + k * (2 * square - 2 * (b * square + x * share * keep * mixed));
}

/** IC of the best mix of two signals. */
const mix = (r1: number, r2: number, c: number) => Math.sqrt((r1 * r1 + r2 * r2 - 2 * c * r1 * r2) / (1 - c * c));

/** Lowest point of a function on a fine grid. */
function lowest(f: (x: number) => number) {
  let best = 0.001;
  for (let x = 0.001; x < 1; x += 0.0005) if (f(x) < f(best)) best = x;
  return best;
}

/** The exact root with a discount factor. */
function withDiscount(k: number, beta: number) {
  const b = 1 + k + beta * k;
  return 1 - (b - Math.sqrt(b * b - 4 * beta * k * k)) / (2 * beta * k);
}

/** Formula (9) of Gârleanu and Pedersen, divided by λ, for a discount rate of 0 and γ = 1. */
const paper = (k: number) => (-1 + Math.sqrt(1 + 4 * k)) / 2 / k;

const held = both.map(({ keep }) => {
  let h = 0;
  return Array.from({ length: 200 }, (_, j) => (h = (1 - a) * h + a * 100 * aimShare(a, keep) * keep ** j));
});

export const facts: Fact[] = [
  ["guess: close-part-of-the-gap", 100 * part(6), 33, 0.5],
  ["guess: aim-ahead", 100 * ahead[0], 32, 0.5],
  ["guess: what-costs-leave", (100 * target.net) / target.gross, 30, 0.5],
  ["best part by search, k = 6", lowest((x) => billOfOneGap(x, 6)), part(6), 0.001],
  ["best part by search, k = 20", lowest((x) => billOfOneGap(x, 20)), 0.2, 0.001],
  ["bill of the whole gap over the lowest, k = 6", billOfOneGap(1, 6) / billOfOneGap(part(6), 6), 3, 1e-9],
  ["a part of 15% at k = 20", billOfOneGap(0.15, 20) / billOfOneGap(0.2, 20), 1.06, 0.005],
  ["a part of 27% at k = 20", billOfOneGap(0.27, 20) / billOfOneGap(0.2, 20), 1.07, 0.005],
  ["slow aim", 100 * ahead[1], 88, 0.5],
  ["fast aim with k = 2", 100 * aimShare(part(2), 0.7), 77, 0.5],
  ["slow aim with k = 2", 100 * aimShare(part(2), 0.98), 98, 0.5],
  ["k = 380 is one twentieth", part(380), 0.05, 1e-9],
  ["slow holding against its target, much later", held[1][199] / (100 * 0.98 ** 199), 1.02, 0.005],
  ["fast holding against its target, after 20 days", held[0][20] / (100 * 0.7 ** 20) > 3 ? 1 : 0, 1, 0],
  ["left of 100 when aiming ahead", (100 * aim.net) / aim.gross, 83, 0.5],
  ["ratio, all the way, before costs", ratio(all, all.gross), 3.4, 0.05],
  ["ratio, all the way, after costs", ratio(all, all.net), -42.6, 0.05],
  ["ratio, target, after costs", ratio(target, target.net), 0.7, 0.005],
  ["ratio, aim, after costs", ratio(aim, aim.net), 1.68, 0.006],
  ["order without costs", all.gross / Math.sqrt(all.size) > target.gross / Math.sqrt(target.size) && target.gross / Math.sqrt(target.size) > aim.gross / Math.sqrt(aim.size) ? 1 : 0, 1, 0],
  ["the grey line leaves the picture, weeks", (6 / 42.6) * 52, 7.3, 0.1],
  ["roster: at once", 144 * billOfOneGap(1, 2), 288, 1e-9],
  ["roster: a third", 144 * billOfOneGap(1 / 3, 2), 172.8, 1e-9],
  ["roster: half", 144 * billOfOneGap(0.5, 2), 144, 1e-9],
  ["roster: first day of half", 36 + 2 * 36, 108, 0],
  ["roster: a third, day 2", 22 - 12 * (2 / 3) ** 2, 16.7, 0.05],
  ["roster: a third, day 3", 22 - 12 * (2 / 3) ** 3, 18.4, 0.05],
  ["roster: aim while the heat fades", 10 + 12 * aimShare(0.5, 0.5), 18, 1e-9],
  ["mix without correlation", mix(0.03, 0.04, 0), 0.05, 1e-9],
  ["mix with 0.5", mix(0.03, 0.04, 0.5), 0.042, 0.0005],
  ["mix with 0.75", mix(0.03, 0.04, 0.75), 0.04, 1e-9],
  ["weight of the echo", 0.03 - 0.75 * 0.04, 0, 1e-9],
  ["part, k = 56", a, 0.125, 1e-9],
  ["part, k = 56, with discount", withDiscount(56, 0.9999), 0.12496, 5e-6],
  ["the paper's rate, k = 56", paper(56), a, 1e-9],
  ["the paper's weight of today's target", 1 / (1 + 6 * part(6)), part(6), 1e-9],
  ["desk: lambda", (2 * 0.0005) / 0.0004, 2.5, 1e-9],
  ["desk: k", 2.5 / 0.04, 62.5, 1e-9],
  ["desk: part", part(62.5), 0.119, 0.0005],
  ["desk: days for half", Math.log(0.5) / Math.log(1 - part(62.5)), 5.5, 0.05],
  ["large desk: part", part(625), 0.039, 0.0005],
  ["large desk: days for half", Math.log(0.5) / Math.log(1 - part(625)), 17, 0.4],
  ["large desk: fast signal", aimShare(part(625), 0.7), 0.12, 0.005],
  ["desk: fast signal", aimShare(part(62.5), 0.7), 0.31, 0.005],
  ["weight of the fast forecast", 0.03 * ahead[0], 0.0097, 5e-5],
  ["weight of the slow forecast", 0.015 * ahead[1], 0.0132, 5e-5],
  ["forecast added up", 0.02 / (1 - 0.98), 1, 1e-9],
  ["fast signal treated as permanent", bill(a, 1, 0.7, K), 1.35, 0.005],
  ["all the way against nothing, keep 0.9, k = 20", bill(1, 1, 0.9, 20), 4, 0.01],
  ["slow signal taken for a fast one, saving left", (100 * (1 - bill(a, ahead[0], 0.98, K))) / (1 - bill(a, ahead[1], 0.98, K)), 60, 0.5],
  ["wrong by four, saving left", (100 * (1 - bill(part(K * 4), aimShare(part(K * 4), 0.98), 0.98, K))) / (1 - bill(a, ahead[1], 0.98, K)), 92, 0.5],
  ["problem 1: whole bill", 400 * billOfOneGap(0.25, 12), 1200, 1e-9],
  ["problem 1: at once", 400 * billOfOneGap(1, 12), 4800, 1e-9],
  ["problem 1: third day", 11.25 / 4, 2.8, 0.05],
  ["problem 2: limit", 0.02 / 0.05, 0.4, 1e-9],
  ["problem 2: useless signal helps", mix(0, 0.05, 0.6), 0.05 / Math.sqrt(1 - 0.36), 1e-9],
  ["problem 3: slow against fast", ahead[1] / ahead[0], 2.7, 0.05],
  ["problem 4: slower by", part(56) / part(560), 3, 0.05],
  ["problem 5: lowest bill", billOfOneGap(part(9.3), 9.3), 9.3 * part(9.3), 1e-9],
  ["quiz: fast signal after two days", 0.7 ** 2, 0.5, 0.02],
];
