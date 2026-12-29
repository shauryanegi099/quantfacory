import type { Fact } from "@/lib/lesson-types";
import { atLeastOne, bornOn, choose, selections, sharedBirthday } from "./maths";

/** The first n for which a chance passes one half. */
const half = (f: (n: number) => number) => {
  let n = 1;
  while (f(n) <= 0.5) n++;
  return n;
};
const find = (k: number, faults = 2) => 1 - choose(12 - faults, k) / choose(12, k);
const listed = selections(12, 3).filter((s) => s.includes(2) || s.includes(7)).length;
const noOwn = (n: number) => {
  let [sum, term] = [1, 1];
  for (let k = 1; k <= n; k++) sum += term *= -1 / k;
  return sum;
};

export const facts: Fact[] = [
  ["guess: shared-birthdays", half((n) => sharedBirthday(n)), 23, 0],
  ["guess: every-selection", (100 * listed) / choose(12, 3), 45, 0.5],
  ["guess: ten-good-years", 100 * atLeastOne(1 / 1024, 1000), 62, 0.5],
  ["people for a match with you", half((n) => bornOn(n)), 253, 0],
  ["pairs among 23", choose(23, 2), 253, 0],
  ["birthday, 22 people", 100 * sharedBirthday(22), 47.6, 0.05],
  ["birthday, 23 people", 100 * sharedBirthday(23), 50.7, 0.05],
  ["birthday, 30 people", 100 * sharedBirthday(30), 71, 0.5],
  ["birthday, 60 people", 100 * sharedBirthday(60), 99.4, 0.05],
  ["birthday lower bound holds at 23", 1 - Math.exp(-(23 * 22) / 730), 0.5, 1e-5],
  ["square root rule", 1.2 * Math.sqrt(365), 23, 0.1],
  ["inspections of 3", choose(12, 3), 220, 0],
  ["inspections of 3 that miss", choose(10, 3), 120, 0],
  ["inspections of 3 that find both", choose(10, 1), 10, 0],
  ["both faults, percent", (100 * 10) / 220, 4.5, 0.05],
  ["3 stalls", 100 * find(3), 45.5, 0.05],
  ["one or the other", 100 * (0.25 + 0.25 - 10 / 220), 45.5, 0.05],
  ["6 stalls: ways", choose(12, 6), 924, 0],
  ["6 stalls: misses", choose(10, 6), 210, 0],
  ["6 stalls", 100 * find(6), 77.3, 0.05],
  ["8 stalls: ways", choose(12, 8), 495, 0],
  ["8 stalls: misses", choose(10, 8), 45, 0],
  ["8 stalls", 100 * find(8), 90.9, 0.05],
  ["3 stalls, one fault", find(3, 1), 0.25, 1e-12],
  ["somebody among 1,000", 100 * atLeastOne(1 / 1024, 1000), 62.4, 0.05],
  ["somebody among 100", 100 * atLeastOne(1 / 1024, 100), 9, 0.5],
  ["15 years", 100 * atLeastOne(1 / 2 ** 15, 1000), 3, 0.05],
  ["trade numbers: pairs", choose(1000, 2), 499_500, 0],
  ["trade numbers: a clash today", 100 * sharedBirthday(1000, 1e6), 39.3, 0.05],
  ["trade numbers: in ten days", 100 * atLeastOne(sharedBirthday(1000, 1e6), 10), 99.3, 0.05],
  ["trade numbers: twelve digits, one in", 1e12 / choose(1000, 2), 2_000_000, 5000],
  ["paths of 30 steps", 2 ** 30, 1_073_741_824, 0],
  ["paths to the middle", choose(30, 15), 155_117_520, 0],
  ["codes with different digits", 10 * 9 * 8 * 7, 5040, 0],
  ["teams", choose(16, 11), 4368, 0],
  ["teams with both friends", choose(14, 9), 2002, 0],
  ["both friends", (100 * choose(14, 9)) / choose(16, 11), 45.8, 0.05],
  ["both friends, quick guess", 100 * (11 / 16) ** 2, 47.3, 0.05],
  ["bet A", 100 * (1 - (5 / 6) ** 4), 51.8, 0.05],
  ["bet B", 100 * (1 - (35 / 36) ** 24), 49.1, 0.05],
  ["bet B with 25 rolls", 100 * (1 - (35 / 36) ** 25), 50.6, 0.05],
  ["tries for one half", 36 * Math.log(2), 24.95, 0.005],
  ["hats, 3 people", 100 * noOwn(3), 33.3, 0.05],
  ["hats, 4 people", 100 * noOwn(4), 37.5, 1e-9],
  ["hats, 5 people", 100 * noOwn(5), 36.7, 0.05],
  ["hats, the limit", 100 * Math.exp(-1), 36.8, 0.05],
  ["quiz: five parts", 100 * atLeastOne(0.1, 5), 41, 0.05],
  ["quiz: five good parts", 100 * 0.9 ** 5, 59, 0.05],
  ["quiz: right 8 times", 1000 / 256, 4, 0.1],
  ["quiz: 8 in a row, percent", 100 / 256, 0.4, 0.01],
  ["quiz: pairs of files", choose(500, 2), 124_750, 0],
  ["quiz: files clash", 100 * sharedBirthday(500, 100_000), 71, 0.5],
];
