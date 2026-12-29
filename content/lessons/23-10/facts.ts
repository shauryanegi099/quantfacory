import type { Fact } from "@/lib/lesson-types";
import { learned, manyDays, signature, twoShares, walkUntil, type Walk } from "./maths";

const ends = (walk: Walk) => {
  const p = walkUntil(walk, 1);
  return signature(p.map((q) => q[0]), p.map((q) => q[1]), 2);
};
const average = learned("average").explained;

export const facts: Fact[] = [
  ["guess: a-straight-rule-for-a-crooked-payoff", 100 * average[2], 97, 0.5],
  ["call on the average, level 5", 100 * average[4], 99, 0.5],
  ["fall from the top, level 5", 100 * learned("fall").explained[4], 97, 0.5],
  ["east first: east then north", ends("east")[3], 6, 1e-9],
  ["east first: north then east", ends("east")[4], 0, 1e-9],
  ["north first: north then east", ends("north")[4], 6, 1e-9],
  ["stairs", ends("stairs")[3], 3, 1e-9],
  ["stairs, the other", ends("stairs")[4], 3, 1e-9],
  ["loop: east then north", ends("loop")[3], 12, 1e-9],
  ["loop: north then east", ends("loop")[4], -6, 1e-9],
  ["shares: 60 days, share 1 leads", manyDays(4, 23, 60)[59] / 60 > 0.2 ? 1 : 0, 1, 0],
  ["shares: 60 days, no leader", Math.abs(manyDays(0, 23, 60)[59] / 60), 0, 0.05],
  ["shares: 60 days, share 2 leads", manyDays(-4, 23, 60)[59] / 60 < -0.2 ? 1 : 0, 1, 0],
  ["shares: the day shown", twoShares(4, 23).area[78], 0.62, 0.01],
  ["numbers up to level 4 in 10 dimensions", 10 + 100 + 1000 + 10000, 11110, 0],
  ["problem 5: average area", 0.5 * 0.36 * (1 - 4 / 78), 0.171, 0.001],
];
