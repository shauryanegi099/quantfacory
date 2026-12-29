import type { Fact } from "@/lib/lesson-types";
import { bondSpread } from "./maths";

const survive = (rate: number, years: number) => Math.exp(-rate * years);
const bond = survive(0.02, 5) + 0.4 * (1 - survive(0.02, 5));
/** Weight of a bad year in prices, if money there is worth m times as much. */
const weight = (m: number) => (0.1 * m) / (0.1 * m + 0.9);

export const facts: Fact[] = [
  ["guess: mugs-in-the-kitchen", 100 * 0.9 ** 12, 28, 0.5],
  ["guess: spread-and-losses", (30 - 9 * 0.6) / 1, 24.6, 1e-9],
  ["loss in a bad year from the rate", 1000 * 0.6 * 0.041, 24.6, 1e-9],
  ["loss in a good year", 1000 * 0.6 * 0.001, 0.6, 1e-9],
  ["real yearly rate", 100 * (0.9 * 0.001 + 0.1 * 0.041), 0.5, 1e-9],
  ["mugs after 3 months", 100 * 0.9 ** 3, 72.9, 1e-9],
  ["mugs after 6 months", 100 * 0.9 ** 6, 53.1, 0.05],
  ["mugs after 24 months", 100 * 0.9 ** 24, 8.0, 0.05],
  ["hazard per month of the mugs", -100 * Math.log(0.9), 10.5, 0.05],
  ["area over the year", -12 * Math.log(0.9), 1.264, 0.0005],
  ["steady firms alive after 10 years", 100 * survive(0.1, 10), 37, 0.3],
  ["yearly chance at 0.5%", 100 * (1 - survive(0.005, 1)), 0.499, 0.0005],
  ["yearly chance at 2%", 100 * (1 - survive(0.02, 1)), 1.98, 0.005],
  ["yearly chance at 10%", 100 * (1 - survive(0.1, 1)), 9.52, 0.005],
  ["yearly chance at 30%", 100 * (1 - survive(0.3, 1)), 25.9, 0.05],
  ["ten years at 2%", 100 * (1 - survive(0.02, 10)), 18.1, 0.05],
  ["ten years at 30%", 100 * (1 - survive(0.3, 10)), 95.0, 0.05],
  ["survival of five years at 2%", 100 * survive(0.02, 5), 90.48, 0.005],
  ["promised payment", bond, 0.9429, 5e-5],
  ["five-year spread at 2%", 100 * bondSpread(0.02, 0.4, 5), 1.176, 0.0005],
  ["five-year spread at 30%", 100 * bondSpread(0.3, 0.4, 5), 12.55, 0.005],
  ["thirty-year spread at 10%", 100 * bondSpread(0.1, 0.4, 30), 2.81, 0.005],
  ["one-year spread at 10%", 100 * bondSpread(0.1, 0.4, 1), 5.88, 0.005],
  ["error of the rule at 2%, five years, second order", 100 * 0.6 * 0.4 * 0.02 ** 2 * 5 / 2, 0.024, 5e-5],
  ["weight of a bad year in prices", 100 * weight(3), 25, 1e-9],
  ["default rate in those prices", 100 * (0.001 * (1 - weight(3)) + 0.041 * weight(3)), 1.1, 1e-9],
  ["weight needed for 2%", 100 * ((0.02 - 0.001) / 0.04), 47.5, 1e-9],
  ["worth of money needed for 2%", (0.475 / 0.1) / (0.525 / 0.9), 8.1, 0.05],
  ["suppliers failing in five years, prices", 1000 * (1 - survive(0.02, 5)), 95, 0.2],
  ["suppliers failing in five years, records", 1000 * (1 - survive(0.005, 5)), 25, 0.5],
  ["suppliers failing in a bad year", 1000 * 0.041, 41, 1e-9],
  ["guarantee, average loss", 1e7 * 0.6 * (1 - survive(0.005, 5)), 148_000, 200],
  ["guarantee, value in prices", 1e7 * 0.6 * (1 - survive(0.02, 5)) * Math.exp(-0.15), 491_000, 500],
  ["exercise: recovered 20%", 100 * 0.018 / 0.8, 2.25, 1e-9],
  ["exercise: recovered 60%", 100 * 0.018 / 0.4, 4.5, 1e-9],
  ["exercise: alive after three years", 100 * Math.exp(-0.01 - 0.03 - 0.08), 88.7, 0.05],
  ["exercise: fails in year three, given alive", 100 * (1 - Math.exp(-0.08)), 7.69, 0.005],
  ["exercise: mean time at 2%", 1 / 0.02, 50, 1e-9],
  ["exercise: median time at 2%", Math.log(2) / 0.02, 34.7, 0.05],
  ["exercise: two types, first year", 100 * (1 - (0.5 * survive(0.01, 1) + 0.5 * survive(0.09, 1))), 4.80, 0.005],
  ["exercise: two types, hazard after 10 years", 100 * ((0.01 * survive(0.01, 10) + 0.09 * survive(0.09, 10)) / (survive(0.01, 10) + survive(0.09, 10))), 3.48, 0.005],
  ["exercise: share of weak firms after 10 years", 100 * (survive(0.09, 10) / (survive(0.01, 10) + survive(0.09, 10))), 31, 0.05],
];
