import type { Fact } from "@/lib/lesson-types";
import { alarm, chain, found, MATRIX, nights, outside, pricer, TESTS } from "./maths";

const week = (bug: number) => pricer(bug, 4000)(100, 100, 0.05, 0.2, 7 / 365);
const letters = Array.from({ length: 12 }, (_, i) => `commit ${i}`);
const later = chain(letters.map((c, i) => (i === 3 ? "changed" : c)));
const changed = chain(letters).filter((f, i) => f !== later[i]).length;
/** The limit with a false alarm in 1% of the nights, found by trying. */
let limit = 3;
while (alarm(85, limit) > 0.01) limit += 0.0005;
const size = limit + 1.2816;

export const facts: Fact[] = [
  ["guess: bugs-against-tests", found(1), 4, 0],
  ["guess: tests-that-cry-wolf", 100 * alarm(85, 3), 20.5, 0.05],
  ["guess: chain-of-fingerprints", changed, 9, 0],
  ["the right pricer passes", TESTS.filter((t) => t.run(pricer(-1))).length, 6, 0],
  ["found by two tests", found(2), 7, 0],
  ["found by all tests", found(6), 8, 0],
  ["tests that find each mistake, at least", Math.min(...MATRIX.map((r) => r.filter(Boolean).length)), 2, 0],
  ["what the third test finds", MATRIX.filter((r) => r[2]).length, 0, 0],
  ["second known value", pricer(-1, 40_000)(100, 110, 0.03, 0.35, 0.25), 3.5999, 0.0002],
  ["weekly call", week(-1), 1.15, 0.005],
  ["weekly call, discounted for one year", week(5), 1.1, 0.005],
  ["one test at 3 errors, once in", 1 / outside(3), 370, 1],
  ["one test at 2 errors, %", 100 * outside(2), 4.6, 0.06],
  ["85 tests at 2 errors, %", 100 * alarm(85, 2), 98, 0.2],
  ["85 tests at 4 errors, once in", 1 / alarm(85, 4), 190, 5],
  ["20 analyses at 5%, %", 100 * (1 - 0.95 ** 20), 64, 0.2],
  ["40 tests at 1%", 1 - 0.99 ** 40, 0.33, 0.002],
  ["nights in the picture", nights(100, 85, 3, 3).filter((n) => n.length).length, 20.5, 4],
  ["60 evenings", Math.ceil(Math.log2(60)), 6, 0],
  ["500 commits", Math.ceil(Math.log2(500)), 9, 0],
  ["limit for 1% of the nights", limit, 3.85, 0.005],
  ["size that is found in 90%", size, 5.13, 0.005],
  ["paths, millions", (14.7 / (0.01045 / size)) ** 2 / 1e6, 52, 0.3],
  ["two readers", (20 * 22) / 17, 25.9, 0.05],
];
