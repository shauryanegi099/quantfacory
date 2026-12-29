import type { Fact } from "@/lib/lesson-types";
import { descend, desk, dot, equalRisk, groupTable, hierarchical, hierarchicalWeights, inverseVol, PAIR, pairTable, riskShares, TABLE, times, total } from "./maths";

const vol = (w: number[], t: number[][]) => Math.sqrt(dot(w, times(t, w)));
const two = pairTable(0.1);
const usual = [0.6, 0.4];
const safe = equalRisk(two);
const size = (t: number[][], b?: number[]) => PAIR.target / vol(equalRisk(t, b), t);
const L = vol(usual, two) / vol(safe, two);
/** Ratio of bonds at which 60/40 and equal risk earn the same, if shares have 0.3. */
const even = (cost: number) => (0.6 * 4.8 - L * safe[0] * 4.8 + (L - 1) * cost) / (L * safe[1] * 6 - 0.4 * 6);
const four = hierarchicalWeights(groupTable("even"));
const five = hierarchicalWeights(groupTable("uneven"));
const hand = [
  [400, 320, 0, 0],
  [320, 400, 0, 0],
  [0, 0, 100, 0],
  [0, 0, 0, 25],
];
const byHand = hierarchical(hand);
const friends = [
  [1, 0.5, 0],
  [0.5, 1, 0],
  [0, 0, 1],
];

export const facts: Fact[] = [
  ["guess: equal-sliders-unequal-sound", 100 * riskShares([1, 1, 1], desk(0))[0], 73, 0.5],
  ["guess: bowl-with-two-walls", 100 * safe[0], 27, 0.5],
  ["guess: cutting-the-ordered-list", 100 * total(four.slice(0, 4)), 33, 0.5],
  ["sound: bass", riskShares([1, 1, 1], desk(0))[1], 0.18, 0.005],
  ["sound: flute", riskShares([1, 1, 1], desk(0))[2], 0.08, 0.005],
  ["sound: slider of the drums by loudness", inverseVol(desk(0))[0], 1 / 6, 1e-9],
  ["sound: same tune, drums", riskShares(inverseVol(desk(0.8)), desk(0.8))[0], 0.22, 0.005],
  ["sound: same tune, bass", riskShares(inverseVol(desk(0.8)), desk(0.8))[1], 0.39, 0.005],
  ["sound: slider of the drums for equal shares", equalRisk(desk(0.8))[0], 0.21, 0.005],
  ["60/40: risk from shares", riskShares(usual, two)[0], 0.92, 0.005],
  ["60/40: variance", dot(usual, times(two, usual)), 102.53, 0.005],
  ["60/40: contribution of shares", riskShares(usual, two)[0] * vol(usual, two), 9.3, 0.05],
  ["60/40: fall without the shares", vol(usual, two) - 0.4 * 6, 7.7, 0.05],
  ["position for the volatility of 60/40", L, 1.56, 0.005],
  ["whole position for 10%", size(two), 1.55, 0.006],
  ["end point, shares", descend([0.6, 0.4], two, [0.5, 0.5], 60)[60][0], 0.42, 0.005],
  ["end point, bonds", descend([0.6, 0.4], two, [0.5, 0.5], 60)[60][1], 1.12, 0.005],
  ["whole position, correlation 0.8", size(pairTable(0.8)), 1.21, 0.005],
  ["volatility if the correlation rises", size(two) * vol(safe, pairTable(0.8)), 12.8, 0.05],
  ["budget of 92%: shares", equalRisk(two, [0.92, 0.08])[0], 0.6, 0.005],
  ["bonds must have, loan +0", even(0), 0.19, 0.005],
  ["bonds must have, loan +1", even(1), 0.32, 0.005],
  ["bonds must have, loan +2", even(2), 0.44, 0.005],
  ["four funds: inverse volatility, shares", riskShares(inverseVol(TABLE), TABLE)[0], 0.303, 0.0005],
  ["tree: weight of A, four in a family", four[0], 0.083, 0.0005],
  ["tree: weight of A, five in a family", five[0], 0.09, 0.0005],
  ["tree: weight of E, five in a family", five[4], 0.19, 0.006],
  ["no families: A", hierarchicalWeights(groupTable("none"))[0], 0.05, 1e-9],
  ["no families: B", hierarchicalWeights(groupTable("none"))[1], 0.2, 1e-9],
  ["no families, equal risk: A", equalRisk(groupTable("none"))[0], 0.083, 0.0005],
  ["no families, equal risk: B", equalRisk(groupTable("none"))[1], 0.167, 0.0005],
  ["by hand: first half", byHand.stages[1][0] * 2, 0.053, 0.0005],
  ["by hand: C", hierarchicalWeights(hand)[2], 0.189, 0.0005],
  ["by hand: D", hierarchicalWeights(hand)[3], 0.758, 0.0005],
  ["problem 2: A", equalRisk(friends)[0], 0.31, 0.0005],
  ["problem 2: C", equalRisk(friends)[2], 0.38, 0.0005],
  ["a copy among ten", 2 / 11, 0.18, 0.005],
];
