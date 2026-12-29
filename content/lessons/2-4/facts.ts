import type { Fact } from "@/lib/lesson-types";
import { badDays, bakery, DEMAND, law, ownNames, parcels } from "./maths";

const plain = badDays(0.01);
const wild = badDays(0.15);
const wilder = badDays(0.2);
const late = parcels(12, 0.1);
const later = parcels(20, 0.1);
const goals = law([0, 1, 2, 3], [0.3, 0.35, 0.2, 0.15]);
const ownAverage = (n: number) => Array.from({ length: 21 }, (_, k) => k * ownNames(n, k)).reduce((s, v) => s + v, 0);

export const facts: Fact[] = [
  ["guess: own-name", ownAverage(100), 1, 1e-6],
  ["guess: balance-point", late.mean, 1.8, 1e-9],
  ["guess: good-limit", 100 * plain.atLeast(5), 11, 0.5],
  ["own names with 10 people", ownAverage(10), 1, 1e-9],
  ["own names with 2 people", ownAverage(2), 1, 1e-9],
  ["nobody, with 10 people", ownNames(10, 0), 0.368, 0.0005],
  ["variance of the parcels", late.variance, 12.2, 0.05],
  ["average with 20 days", later.mean, 2.6, 1e-9],
  ["variance with 20 days", later.variance, 34.2, 0.05],
  ["average without far parcels", parcels(12, 0).mean, 0.67, 0.005],
  ["variance without far parcels", parcels(12, 0).variance, 0.67, 0.005],
  ["average demand", DEMAND.mean, 55, 1e-9],
  ["variance of demand", DEMAND.variance, 105, 1e-9],
  ["standard deviation of demand", Math.sqrt(DEMAND.variance), 10.2, 0.05],
  ["bake 40", bakery(40), 80, 1e-9],
  ["bake 50", bakery(50), 94, 1e-9],
  ["bake 55", bakery(55), 96.5, 1e-9],
  ["bake 60", bakery(60), 99, 1e-9],
  ["bake 70", bakery(70), 95, 1e-9],
  ["bad days a year", plain.mean, 2.52, 1e-9],
  ["variance of independent bad days", 252 * 0.01 * 0.99, 2.495, 0.0005],
  ["standard deviation, independent", plain.sd, 1.58, 0.005],
  ["7 bad days, in standard deviations", (7 - plain.mean) / plain.sd, 2.8, 0.05],
  ["7 or more, independent", 100 * plain.atLeast(7), 1.4, 0.05],
  ["7 or more, one year in", 1 / plain.atLeast(7), 70, 0.5],
  ["chance on a calm day", 100 * wild.calm, 0.26, 0.005],
  ["average with clusters", wild.mean, 2.52, 1e-9],
  ["standard deviation with clusters", wild.sd, 2.77, 0.005],
  ["7 with clusters, in standard deviations", (7 - wild.mean) / wild.sd, 1.6, 0.05],
  ["7 or more, with clusters", 100 * wild.atLeast(7), 9.6, 0.05],
  ["7 or more with clusters, one year in", 1 / wild.atLeast(7), 10, 0.5],
  ["no wild month in a year", 100 * 0.95 ** 12, 54, 0.05],
  ["average with the strongest clusters", wilder.mean, 2.52, 1e-9],
  ["standard deviation with the strongest clusters", wilder.sd, 3.47, 0.005],
  ["no bad day in a year", 100 * plain.pmf[0], 7.9, 0.05],
  ["five independent strategies", Math.sqrt(5) * 10, 22.4, 0.05],
  ["goals, average", goals.mean, 1.2, 1e-9],
  ["goals, variance", goals.variance, 1.06, 1e-9],
  ["goals, standard deviation", Math.sqrt(goals.variance), 1.03, 0.005],
  ["sponsor, standard deviation", 200 * Math.sqrt(goals.variance), 206, 0.5],
  ["different faces in six rolls", 6 * (1 - (5 / 6) ** 6), 3.99, 0.005],
  ["different days in a bootstrap sample", 250 * (1 - (249 / 250) ** 250), 158.2, 0.05],
  ["the same as a share", 100 * (1 - (249 / 250) ** 250), 63.3, 0.05],
  ["one re-roll", 0.5 * 5 + 0.5 * 3.5, 4.25, 1e-9],
  ["two re-rolls", (2 / 6) * 5.5 + (4 / 6) * 4.25, 4.67, 0.005],
  ["variance of the number of own names", Array.from({ length: 21 }, (_, k) => (k - 1) ** 2 * ownNames(30, k)).reduce((s, v) => s + v, 0), 1, 1e-6],
];
