import type { Fact } from "@/lib/lesson-types";
import { normCdf } from "@/lib/quant/normal";
import { floorPays, SEASON, seasonEffect, spread } from "./maths";

export const facts: Fact[] = [
  ["guess: two-ways-to-be-paid", 100 * (Math.exp(0.5) - Math.exp(0.4)), 15.7, 0.05],
  ["guess: season-in-the-breakeven", 2.5 + 100 * seasonEffect(4, 9), 1.3, 1e-9],
  ["season adds up to nothing", SEASON.reduce((a, b) => a + b, 0), 0, 1e-12],
  ["season: May to January", 100 * SEASON.slice(4).reduce((a, b) => a + b, 0) + 100 * SEASON[0], -0.9, 1e-9],
  ["season: February to April, a year", 2.5 + 100 * seasonEffect(1, 3), 6.1, 1e-9],
  ["pension after 24 years", 1000 / 1.03 ** 24, 492, 0.5],
  ["pension needed after 24 years", 1000 * 1.03 ** 24, 2033, 0.5],
  ["pension after 12 years", 1000 / 1.03 ** 12, 701, 0.5],
  ["swap rate from two prices", 100 * ((0.9 / 0.7) ** 0.1 - 1), 2.545, 0.0005],
  ["swap: growth agreed", 0.9 / 0.7, 1.2857, 0.0001],
  ["swap: notional of 10 million, linked bonds", 10 * 0.9, 9, 1e-9],
  ["swap: receipt if the index ends 40% up", 10 * (1.4 - 0.9 / 0.7), 1.143, 0.0005],
  ["swap: today's value of one basis point on K", 10e6 * 0.7 * ((1 + (0.9 / 0.7) ** 0.1 - 1 + 1e-4) ** 10 - 0.9 / 0.7), 8780, 10],
  ["fund: cost today", 1000 * Math.exp(-0.015 * 20), 741, 0.5],
  ["fund: ordinary bonds at the end", 1000 * Math.exp(0.025 * 20), 1649, 0.5],
  ["fund: needed at 4%", 1000 * Math.exp(0.8), 2226, 0.5],
  ["fund: missing at 4%", 1000 * (Math.exp(0.8) - Math.exp(0.5)), 577, 0.5],
  ["fund: needed at 1%", 1000 * Math.exp(0.2), 1221, 0.5],
  ["floor: spread of the index over 5 years", 100 * spread(5), 4.1, 0.05],
  ["floor: chance below 100", 100 * normCdf(-0.05 / spread(5)), 11.4, 0.05],
  ["floor: worth in a new bond", floorPays(1, 0.05, spread(5)), 0.22, 0.005],
  ["floor: worth after 10% growth", floorPays(1.1, 0.05, spread(5)), 0, 0.0005],
  ["floor: fall needed after 10% growth", 100 * (1 - 1 / 1.1), 9, 0.1],
  ["floor: worth when prices fall", floorPays(1, -0.05, spread(5)), 5, 0.05],
  ["problem 1: breakeven", 3.2 - 0.9, 2.3, 1e-9],
  ["problem 2: swap value", 1.1 * 0.95 - 1.025 ** 10 * 0.8, 0.0209, 0.0001],
  ["problem 5: ratio, in basis points", 1e4 * (Math.exp(0.5 * 0.02 * 0.02) - 1), 2, 0.01],
];
