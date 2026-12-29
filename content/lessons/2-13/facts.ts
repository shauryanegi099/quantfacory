import type { Fact } from "@/lib/lesson-types";

export const facts: Fact[] = [
  ["standard deviation of one claim", 40_000 * Math.sqrt(0.05 * 0.95), 8718, 0.5],
  ["error with 100 policies", 8717.8 / 10, 872, 0.5],
  ["error with 100,000 policies", 8717.8 / Math.sqrt(1e5), 27.57, 0.01],
  ["roulette bets", 1.96 ** 2 * (1 - 1 / 37 ** 2) * 37 ** 2, 5255, 1],
  ["paths for ±0.05", ((1.96 * 25) / 0.05) ** 2, 960_400, 1],
  ["paths for ±0.01", ((1.96 * 14.72) / 0.01) ** 2, 8_300_000, 30_000],
  ["years until belief", ((1.96 * 0.15) / 0.1) ** 2, 8.6, 0.05],
  ["Chebyshev cap", 76_000_000 / (1e5 * 100 ** 2), 0.076, 1e-9],
];
