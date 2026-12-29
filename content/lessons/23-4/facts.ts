import type { Fact } from "@/lib/lesson-types";
import { clumping, counts, family, familySize, hawkes, independent } from "./maths";

const hour = hawkes(1, 0.8, 60, 10);
const kin = family(0.8, 9);
const long = counts(hawkes(1, 0.8, 100_000, 5).map((e) => e.time), 10, 100_000);
const mean = long.reduce((a, b) => a + b, 0) / long.length;
const variance = long.reduce((a, b) => a + (b - mean) ** 2, 0) / long.length;
let above = 0;
for (let k = 74; k < 200; k++) above += independent(k, 50);
let small = 0;
for (let k = 1; k <= 20; k++) small += familySize(k, 0.8);

export const facts: Fact[] = [
  ["guess: events-that-cause-events", 1 / (1 - 0.8), 5, 1e-9],
  ["orders a minute in the picture", hour.length / 60, 5, 0.2],
  ["share of echoes in the picture", hour.filter((e) => e.generation > 0).length / hour.length, 0.8, 0.02],
  ["half-life in seconds", (60 * Math.log(2)) / 2, 20, 1],
  ["family in the picture: members", kin.length, 17, 0],
  ["family in the picture: generations", Math.max(...kin.map((e) => e.generation)), 7, 0],
  ["family in the picture: minutes", Math.max(...kin.map((e) => e.time)), 3.6, 0.1],
  ["families with one member", 100 * familySize(1, 0.8), 45, 0.5],
  ["families above 20 members", 100 * (1 - small), 5, 0.5],
  ["average size at 0.4", 1 / 0.6, 1.7, 0.05],
  ["spread without echo", Math.sqrt(50), 7, 0.1],
  ["spread at 0.5", Math.sqrt(50 * clumping(10, 0.5)), 14, 0.5],
  ["spread at 0.8", Math.sqrt(50 * clumping(10, 0.8)), 31, 0.5],
  ["spread at 0.95", Math.sqrt(50 * clumping(10, 0.95)), 86, 0.5],
  ["simulated variance over formula", variance / mean / clumping(10, 0.8), 1, 0.08],
  ["independent orders above 73", above < 0.001 && above > 0.0005 ? 1 : 0, 1, 0],
  ["video: 0.9 passes", 1 / (1 - 0.9), 10, 1e-9],
  ["video: 0.95 passes", 1 / (1 - 0.95), 20, 1e-9],
  ["problem 1: rate", 3 / (1 - 0.6), 7.5, 1e-9],
  ["problem 5: all orders", 1 / (1 - 0.6 - 0.2), 5, 1e-9],
  ["problem 5: net", 1 / (1 - 0.6 + 0.2), 1.67, 0.005],
];
