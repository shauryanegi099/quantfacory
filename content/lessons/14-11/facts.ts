import type { Fact } from "@/lib/lesson-types";
import { exponent, factor, measuredSquare, simulatedSlope, slope, SPANS, strength } from "./maths";

const fitted = (nu: number, H: number, m: number) => exponent(SPANS.map(measuredSquare(nu, H, m)));
const neighbours = (H: number) => 2 ** (2 * H - 1) - 1;
const lake = (days: number, error: number) => Math.sqrt(days + 2 * error * error);
const between = (error: number) => Math.log(lake(64, error) / lake(1, error)) / Math.log(64);
const half = (nu: number, H: number, m: number) => (1 / (m * nu * nu)) ** (1 / (2 * H));
const rough = (days: number) => slope(0.1, 0.3, -0.7, days / 252);

/** Twice the variance of the log of a volatility from 2n normal returns: half the trigamma function at n. */
const errorSquares = (n: number) => {
  let sum = Math.PI ** 2 / 6;
  for (let k = 1; k < n; k++) sum -= 1 / (k * k);
  return sum / 2;
};

export const facts: Fact[] = [
  ["guess: one-day-and-a-hundred", 0.3 * 100 ** 0.14, 0.57, 0.005],
  ["guess: smooth-but-badly-measured", fitted(0.05, 0.5, 12), 0.09, 0.005],
  ["guess: steeper-every-week", rough(5), -0.47, 0.005],
  ["lake, 1 day", lake(1, 3), 4.4, 0.05],
  ["lake, 4 days", lake(4, 3), 4.7, 0.05],
  ["lake, 16 days", lake(16, 3), 5.8, 0.05],
  ["lake, 64 days", lake(64, 3), 9.1, 0.05],
  ["lake, exponent", between(3), 0.18, 0.005],
  ["lake, exponent with nine readings", between(1), 0.37, 0.005],
  ["neighbours, 0.1", neighbours(0.1), -0.43, 0.005],
  ["neighbours, 0.3", neighbours(0.3), -0.24, 0.005],
  ["neighbours, 0.7", neighbours(0.7), 0.32, 0.005],
  ["neighbours, 0.14", neighbours(0.14), -0.39, 0.005],
  ["neighbours, 0.2", neighbours(0.2), -0.34, 0.005],
  ["forecast", neighbours(0.14) * 0.3, -0.12, 0.005],
  ["100 days, H 0.7", 0.3 * 100 ** 0.7, 7.5, 0.05],
  ["sum of squares, H 0.1", 1000 ** 0.8, 251, 0.5],
  ["error with 12 returns, %", 100 / Math.sqrt(24), 20, 0.5],
  ["error with 78 returns, %", 100 / Math.sqrt(156), 8, 0.05],
  ["error with 390 returns, %", 100 / Math.sqrt(780), 3.6, 0.05],
  ["errors, 12 returns, exact", errorSquares(6), 0.091, 0.0005],
  ["taken out by 1/m", 1 / 12, 0.083, 0.0005],
  ["true daily square", 0.05 ** 2, 0.0025, 1e-9],
  ["left over against the true square", (errorSquares(6) - 1 / 12) / 0.0025, 3, 0.1],
  ["walk, 78 returns", fitted(0.05, 0.5, 78), 0.26, 0.005],
  ["walk, 390 returns", fitted(0.05, 0.5, 390), 0.41, 0.005],
  ["rough, 12 returns", fitted(0.3, 0.14, 12), 0.09, 0.005],
  ["rough, 78 returns", fitted(0.3, 0.14, 78), 0.13, 0.005],
  ["rough, 390 returns", fitted(0.3, 0.14, 390), 0.14, 0.005],
  ["factor for ½", factor(0.5), 0.5, 1e-12],
  ["slope at one year", rough(252), -0.1, 0.005],
  ["slope at three months", rough(63), -0.17, 0.005],
  ["slope at one month", rough(21), -0.26, 0.005],
  ["strength for ½", strength(0.5), 0.28, 0.005],
  ["slope from simulated prices", simulatedSlope(0.1, -0.7, 5 / 252, 3000, 70), -0.47, 0.015],
  ["growth from 63 to 5 days", (63 / 5) ** 0.4, 2.8, 0.05],
  ["put 4% below, three months", -4 * rough(63), 0.7, 0.05],
  ["put 4% below, one week", -4 * rough(5), 1.9, 0.05],
  ["problem 1, rough", 0.3 * 4 ** 0.14, 0.36, 0.005],
  ["problem 2, power", Math.log(0.47 / 0.26) / Math.log(5 / 21), -0.41, 0.005],
  ["problem 2, 63 days", -0.26 * 3 ** -0.41, -0.17, 0.005],
  ["problem 5, 12 returns", half(0.05, 0.5, 12), 33, 0.5],
  ["problem 5, 78 returns", half(0.05, 0.5, 78), 5.1, 0.05],
  ["problem 5, 390 returns", half(0.05, 0.5, 390), 1, 0.05],
  ["problem 5, rough", half(0.3, 0.14, 12), 0.76, 0.005],
  ["problem 5, returns needed", 1 / 0.05 ** 2, 400, 1e-9],
  ["problem 5, returns needed if rough", 1 / 0.3 ** 2, 12, 1],
  ["quiz, 8 days", 0.1 * (252 / 8) ** 0.4, 0.4, 0.005],
];
