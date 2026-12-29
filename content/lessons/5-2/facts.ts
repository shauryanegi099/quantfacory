import type { Fact } from "@/lib/lesson-types";
import { closedBy, closedEver, covered, DISTRICTS, fractions } from "./maths";

const total = (k: 1 | 2) => DISTRICTS.reduce((s, d) => s + d[k], 0);
const ofA = DISTRICTS.filter((d) => d[3] > 0.5);
const share = (k: 1 | 2) => ofA.reduce((s, d) => s + d[k], 0) / total(k);
const average = (k: 1 | 2) => DISTRICTS.reduce((s, d) => s + d[k] * d[3], 0) / total(k);
const by = closedBy(0.51, 20, 20_000);
/** Series of 7 flips with at least 5 heads, counted one by one. */
const five = Array.from({ length: 128 }, (_, i) => i.toString(2).replace(/0/g, "").length).filter((h) => h >= 5).length;
const se = Math.sqrt((0.51 * 0.49) / 2500);

export const facts: Fact[] = [
  ["guess: fractions-covered", 100 * covered(fractions(400).map(([p, q]) => p / q), 0.05)[399], 10, 1e-9],
  ["guess: flips-on-a-line", (100 * five) / 128, 23, 0.5],
  ["guess: ever-closed", 100 * closedEver(0.51, 20), 45, 0.1],
  ["land of the region", total(1), 1000, 0],
  ["voters of the region", total(2), 200_000, 0],
  ["A's districts, by land", 100 * share(1), 85, 1e-9],
  ["A's districts, by voters", 100 * share(2), 22.5, 1e-9],
  ["A's districts, by number", (100 * ofA.length) / DISTRICTS.length, 60, 1e-9],
  ["A's share of the vote", 100 * average(2), 42.9, 0.05],
  ["A's share averaged over land", 100 * average(1), 64.75, 1e-9],
  ["series with at least 5 heads", five, 29, 0],
  ["at least 5 heads of 7", (100 * five) / 128, 22.7, 0.05],
  ["piece after 7 flips", 100 / 128, 0.8, 0.02],
  ["piece after 20 flips", 1e6 / 2 ** 20, 1, 0.05],
  ["closed by trade 100", 100 * by[100], 3.0, 0.05],
  ["closed by trade 250", 100 * by[250], 13.4, 0.05],
  ["closed by trade 1,000", 100 * by[1000], 32.8, 0.05],
  ["closed by trade 5,000", 100 * by[5000], 43.6, 0.05],
  ["closed ever", 100 * closedEver(0.51, 20), 44.9, 0.05],
  ["limit reached from below", closedEver(0.51, 20) - by[20_000], 0.00013, 5e-6],
  ["no edge, closed by trade 5,000", 100 * closedBy(0.5, 20, 5000)[5000], 78, 0.5],
  ["twice the room", closedEver(0.51, 40), 0.2, 0.005],
  ["room for 1%", Math.ceil(Math.log(0.01) / Math.log(0.49 / 0.51)), 116, 0],
  ["chance with 53% wins", 100 * closedEver(0.53, 20), 9, 0.05],
  ["long-run wins with runs", 0.459 / (0.459 + 1 - 0.559), 0.51, 0.001],
  ["range of the win rate, half-width", 100 * 1.96 * se, 1.96, 0.005],
  ["half flat, half point mass", 0.5 * (3 / 10) + 0.5 * 1, 0.65, 1e-12],
  ["40 checks, cap", 100 * 40 * 0.001, 4, 1e-9],
  ["40 checks, independent", 100 * (1 - 0.999 ** 40), 3.92, 0.005],
];
