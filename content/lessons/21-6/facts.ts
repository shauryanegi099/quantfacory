import type { Fact } from "@/lib/lesson-types";
import { normCdf } from "@/lib/quant/normal";
import { blackScholes, digital } from "@/lib/quant/options";
import { CANDIDATES, chance, exponent, power, prices } from "./maths";

const base = { S: 100, K: 100, T: 1, r: 0.02, sigma: 0.2 };
const digitalVega = (K: number) => digital({ ...base, r: 0, K, sigma: 0.205 }) - digital({ ...base, r: 0, K, sigma: 0.195 });

export const facts: Fact[] = [
  ["guess: half-a-share", 100 / 200, 0.5, 1e-9],
  ["guess: average-that-fools", CANDIDATES.cube.forecast(1, 1, 2), 4, 1e-9],
  ["guess: volatility-without-limit", prices(2, 100).digital, 16, 0.2],
  ["the corrected cube stays", CANDIDATES.fixed.forecast(1, 1), -2, 1e-9],
  ["call at 500%", prices(5, 100).call, 98.8, 0.05],
  ["call less put, strike 120", prices(5, 120).call - prices(5, 120).put, -20, 1e-9],
  ["doubling, 5%", Math.log(2) / 0.05, 13.9, 0.05],
  ["chance above the start", 100 * normCdf(-0.1), 46.0, 0.05],
  ["root", 100 * power(0.5, 0, 0.2, 1), 99.5, 0.005],
  ["one over", 100 * power(-1, 0, 0.2, 1), 104.08, 0.005],
  ["parity at 5%", 100 - 100 * Math.exp(-0.05), 4.88, 0.005],
  ["volatility from 20 to 30, call", blackScholes({ ...base, r: 0.05, sigma: 0.3 }) - blackScholes({ ...base, r: 0.05 }), 3.78, 0.005],
  ["volatility from 20 to 30, put", blackScholes({ ...base, r: 0.05, sigma: 0.3, kind: "put" }) - blackScholes({ ...base, r: 0.05, kind: "put" }), 3.78, 0.005],
  ["touch within ten years, 30%", chance(200, 0.3, 10), 0.31, 0.005],
  ["touch within ten years, 60%", chance(200, 0.6, 10), 0.45, 0.005],
  ["fund A", Math.log(2) / (0.08 - 0.02), 11.6, 0.05],
  ["fund B", Math.log(2) / (0.12 - 0.08), 17.3, 0.05],
  ["quiz, 4%", Math.log(2) / 0.04, 17.3, 0.05],
  ["touch of 1 by time 1", 2 * normCdf(-1), 0.317, 0.0005],
  ["end above 1", normCdf(-1), 0.159, 0.0005],
  ["average distance at time 4", 2 * Math.sqrt(2 / Math.PI), 1.6, 0.005],
  ["strike at which the digital ignores volatility", 100 * Math.exp(0.02), 102.02, 0.005],
  ["digital in the table", 100 * digital(base), 49.01, 0.005],
  ["digital in the table, one more point", 100 * (digital({ ...base, sigma: 0.21 }) - digital(base)), -0.38, 0.005],
  ["digital in the table, share up by 1", 100 * (digital({ ...base, S: 101 }) - digital(base)), 1.94, 0.005],
  ["digital, strike 100, one more point", digitalVega(100), -0.002, 0.0002],
  ["digital, strike 130, one more point", digitalVega(130), 0.0089, 0.0001],
  ["digital, strike 130", digital({ ...base, r: 0, K: 130 }), 0.079, 0.0005],
  ["exponent with a dividend yield of 2%", exponent(0.05, 0.02, 0.3), 1.234, 0.0005],
  ["price with a dividend yield of 2%", 0.5 ** exponent(0.05, 0.02, 0.3), 0.425, 0.0005],
  ["exponent with a dividend yield of 5%", exponent(0.05, 0.05, 0.3), 1.667, 0.0005],
  ["price with a dividend yield of 5%", 0.5 ** exponent(0.05, 0.05, 0.3), 0.315, 0.0005],
];
