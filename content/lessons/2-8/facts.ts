import type { Fact } from "@/lib/lesson-types";
import { average, JOINT, mix, spread } from "./maths";

const both = (u: number, s: number) => u + s;
const cov = (link: string) => average(link, (u, s) => u * s) - average(link, (u) => u) * average(link, (_, s) => s);
const corr = (link: string) => cov(link) / (spread(link, (u) => u) * spread(link, (_, s) => s));
const best = (a: number, b: number, r: number) => (a * a - r * a * b) / (a * a + b * b - 2 * r * a * b);
const pair = (r: number) => 100 * 0.3 * Math.sqrt(2 - 2 * r);
const many = (n: number, r: number) => 100 * 0.3 * Math.sqrt(r + (1 - r) / n);
const links = Object.keys(JOINT);

export const facts: Fact[] = [
  ["guess: umbrellas-and-sunscreen", spread("opposite", both), 178, 0.5],
  ["guess: adding-risk", 100 * mix(0.2, 0.15, 0.3, 0.1), 13.9, 0.05],
  ["chances add to one", links.reduce((s, l) => s + average(l, () => 1), 0), 3, 1e-9],
  ["same umbrellas in all three", Math.max(...links.map((l) => Math.abs(spread(l, (u) => u) - 245))), 0, 0.06],
  ["same sunscreen in all three", Math.max(...links.map((l) => Math.abs(spread(l, (_, s) => s) - 199))), 0, 0.01],
  ["average umbrellas", average("opposite", (u) => u), 300, 1e-9],
  ["average sunscreen", average("opposite", (_, s) => s), 320, 1e-9],
  ["average total, together", average("together", both), 620, 1e-9],
  ["average product", average("opposite", (u, s) => u * s), 62_000, 1e-6],
  ["covariance", cov("opposite"), -34_000, 1e-6],
  ["correlation, opposite", corr("opposite"), -0.7, 0.003],
  ["correlation, unrelated", cov("unrelated"), 0, 1e-6],
  ["correlation, together", corr("together"), 0.53, 0.004],
  ["variance umbrellas", spread("opposite", (u) => u) ** 2, 60_000, 1e-6],
  ["variance sunscreen", spread("opposite", (_, s) => s) ** 2, 39_600, 1e-6],
  ["variance total", spread("opposite", both) ** 2, 31_600, 1e-6],
  ["swing, unrelated", spread("unrelated", both), 316, 0.5],
  ["swing, together", spread("together", both), 389, 0.5],
  ["sum of the swings", 245 + 199, 444, 1e-9],
  ["days with both bad, opposite", 100 * JOINT.opposite.joint[0][0], 10, 1e-9],
  ["days with both bad, together", 100 * JOINT.together.joint[0][0], 40, 1e-9],
  ["risks added up", 0.8 * 15 + 0.2 * 30, 18, 1e-9],
  ["best share", 100 * best(0.15, 0.3, 0.1), 17, 0.4],
  ["risk back at the start", 200 * best(0.15, 0.3, 0.1), 35, 0.3],
  ["risk there", 100 * mix(2 * best(0.15, 0.3, 0.1), 0.15, 0.3, 0.1), 15, 1e-9],
  ["turning point", 0.15 / 0.3, 0.5, 1e-9],
  ["20% at correlation 0.8", 100 * mix(0.2, 0.15, 0.3, 0.8), 17.2, 0.05],
  ["a fifth helps below this correlation", (0.15 ** 2 - (0.8 * 0.15) ** 2 - (0.2 * 0.3) ** 2) / (2 * 0.2 * 0.8 * 0.15 * 0.3), 0.31, 0.003],
  ["20% at correlation -0.5", 100 * mix(0.2, 0.15, 0.3, -0.5), 10.4, 0.05],
  ["20% at correlation 0.9", 100 * mix(0.2, 0.15, 0.3, 0.9), 17.6, 0.05],
  ["cut position", 660 * 0.3, 198, 1e-9],
  ["pair at 0.9", pair(0.9), 13.4, 0.05],
  ["pair at 0.5", pair(0.5), 30, 1e-9],
  ["wild point", 8 * 8, 64, 1e-9],
  ["wild point, average of 60", 64 / 60, 1.07, 0.005],
  ["synthetic correlation", (0.9 * 0.1 + 0.1 * 0.8 * 6.25) / (0.9 + 0.1 * 6.25), 0.387, 0.0005],
  ["late: covariance", 0.12 - 0.2 * 0.3, 0.06, 1e-9],
  ["late: correlation", 0.06 / Math.sqrt(0.2 * 0.8 * 0.3 * 0.7), 0.33, 0.005],
  ["late: at least one", 100 * (0.2 + 0.3 - 0.12), 38, 1e-9],
  ["late: at least one if independent", 100 * (0.2 + 0.3 - 0.06), 44, 1e-9],
  ["exercise", 100 * mix(0.5, 0.2, 0.3, 0.25), 20.0, 0.005],
  ["square: covariance", (1 - 1) / 3 - 0 * (2 / 3), 0, 1e-9],
  ["10 assets", many(10, 0.3), 18.2, 0.06],
  ["100 assets", many(100, 0.3), 16.6, 0.05],
  ["floor", 100 * 0.3 * Math.sqrt(0.3), 16.4, 0.05],
  ["10 unrelated assets", many(10, 0), 9.5, 0.05],
  ["100 unrelated assets", many(100, 0), 3, 1e-9],
];
