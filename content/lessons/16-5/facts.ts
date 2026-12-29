import { cirZero, vasicekZero } from "@/lib/quant/rates";
import type { Fact } from "@/lib/lesson-types";
import { luck, normalBelow, phi, reach, vasicekRate } from "./maths";

const v = (T: number, r0 = 0.03, kappa = 0.5, theta = 0.04, sigma = 0.01) => vasicekZero(T, { r0, kappa, theta, sigma });
const B = (T: number, kappa = 0.5) => reach(T, kappa) * T;
const p10 = v(10, 0.04);
const p2 = v(2, 0.04);
const dv01 = (10 * p10) / (2 * p2);
const model = (B(10) * p10) / (B(2) * p2);
const jump = (m: number, ratio: number) => 100 * (v(10, 0.04 + m) - p10 - ratio * (v(2, 0.04 + m) - p2));
const parallel = (m: number, ratio: number) => 100 * (p10 * (Math.exp(-10 * m) - 1) - ratio * p2 * (Math.exp(-2 * m) - 1));
const w10 = (B(5) - B(1)) / (B(10) - B(1));
const bend = 100 * ((1 - w10) * B(1) ** 2 + w10 * B(10) ** 2 - B(5) ** 2);
/** What a bond gains in a year at a rate that stands still: its forward rate at the far end. */
const still = (T: number) => (Math.log(v(T, 0.04)) - Math.log(v(T + 1e-5, 0.04))) / 1e-5;

export const facts: Fact[] = [
  ["guess: two-rates-near-zero", 100 * normalBelow(0, 100, 0.01, 0.01, luck(0.01, 0.01).sigma), 15.9, 0.05],
  ["guess: flat-average-falling-curve", 100 * vasicekRate(30, 0.04, 0.1, 0.04, 0.015), 3.4, 0.005],
  ["guess: one-rate-moves-all", reach(10, 0.5), 0.2, 0.005],
  ["strong pull: below 4% by", 4 - 100 * vasicekRate(30, 0.04, 0.5, 0.04, 0.015), 0.04, 0.005],
  ["weak pull: ten years", reach(10, 0.1), 0.63, 0.005],
  ["half-life", Math.LN2 / 0.5, 1.4, 0.05],
  ["Vasicek, five years", v(5), 0.834287, 5e-7],
  ["CIR, five years", cirZero(5, { r0: 0.03, kappa: 0.5, theta: 0.04, sigma: 0.1 }), 0.835234, 5e-7],
  ["difference of the two, %", 100 * (cirZero(5, { r0: 0.03, kappa: 0.5, theta: 0.04, sigma: 0.1 }) / v(5) - 1), 0.11, 0.005],
  ["Vasicek limit", 100 * vasicekRate(5000, 0.03, 0.5, 0.04, 0.01), 3.98, 0.001],
  ["CIR limit", (100 * 0.04) / (0.5 + Math.sqrt(0.27)), 3.923, 0.0005],
  ["B(10)", B(10), 1.99, 0.005],
  ["two-year rate for each point", reach(2, 0.5), 0.63, 0.005],
  ["hedge by DV01, millions", 100 * dv01, 364, 0.5],
  ["hedge by the model, millions", 100 * model, 114, 0.5],
  ["hedge ratio, DV01", dv01, 3.636, 0.0005],
  ["hedge ratio, model", model, 1.143, 0.0005],
  ["rate down one point, large hedge", jump(-0.01, dv01), -2.9, 0.05],
  ["rate down one point, no hedge", jump(-0.01, 0), 1.3, 0.05],
  ["all rates up one point, small hedge", parallel(0.01, model), -4.3, 0.05],
  ["account: 0.30 of 100 on 2 billion, millions", (0.3 / 100) * 2000, 6, 1e-9],
  ["days in ten years", 3650, 3650, 0],
  ["problem 1: average", 3 - 2 * Math.exp(-0.8), 2.1, 0.005],
  ["problem 1: standard deviation", 100 * Math.sqrt((0.012 ** 2 / 0.8) * (1 - Math.exp(-1.6))), 1.2, 0.005],
  ["problem 1: chance", 100 * normalBelow(0, 2, 0.01, 0.03, 0.012, 0.4), 4, 0.05],
  ["problem 1: z", -(3 - 2 * Math.exp(-0.8)) / (100 * Math.sqrt((0.012 ** 2 / 0.8) * (1 - Math.exp(-1.6)))), -1.75, 0.005],
  ["phi(-1)", 100 * phi(-1), 15.87, 0.005],
  ["problem 1: B", B(2, 0.4), 1.3767, 0.00005],
  ["problem 1: price", v(2, 0.01, 0.4, 0.03, 0.012), 0.9682, 0.00005],
  ["problem 1: zero rate", 100 * vasicekRate(2, 0.01, 0.4, 0.03, 0.012), 1.62, 0.005],
  ["problem 2: degrees of freedom", (4 * 0.3 * 0.02) / 0.12 ** 2, 1.67, 0.005],
  ["problem 2: level", (100 * 0.12 ** 2) / 0.6, 2.4, 1e-9],
  ["problem 2: long rate", (100 * 0.012) / (0.3 + Math.sqrt(0.09 + 2 * 0.0144)), 1.86, 0.005],
  ["problem 5: one-year bond", 100 * (1 - w10), 12.6, 0.05],
  ["problem 5: ten-year bond", 100 * w10, 87.4, 0.05],
  ["problem 5: bend, millions", bend, 15.8, 0.05],
  ["problem 5: convexity, a year", 0.5 * 0.01 ** 2 * bend * 1e6, 790, 1],
  ["problem 5: time, a year", 1e8 * ((1 - w10) * still(1) + w10 * still(10) - still(5)), -790, 2],
];
