import type { Fact } from "@/lib/lesson-types";
import { normCdf, normInv } from "@/lib/quant/normal";
import { beyond, bookLoss, breaking, farLoss, fatInv, fitTail, meanExcess, pareto, tenYears } from "./maths";

const TRUTH = fatInv(1e-4);
const answers = (share: number) => tenYears(share, 300, 1).map((r) => r.far);
const near = answers(0.05).filter((v) => Math.abs(v / TRUTH - 1) < 0.2).length / 3;
const low = answers(0.2).filter((v) => v < TRUTH).length / 3;
const plain = breaking(0.9, false);
const sold = breaking(0.9, true);
const volatility = (rho: number) => Math.sqrt(100 + 64 - 160 * rho);
/** Excesses at even steps of the exact curve, to test the fit. */
const exact = Float64Array.from({ length: 2000 }, (_, i) => (((i + 0.5) / 2000) ** -0.25 - 1) / 0.25);
/** The record of lesson 18.9: 9% restless days with a volatility of 25,000, the others 8,000. */
const mixed = (x: number) => 0.09 * normCdf(-x / 2.5) + 0.91 * normCdf(-x / 0.8);
const xp = farLoss(4e-4, 0.04, 20000, 0.25, 8000);

export const facts: Fact[] = [
  ["guess: how-much-worse", 10000 * meanExcess("fat", 6), 20700, 50],
  ["guess: three-hundred-answers", near, 53, 0.5],
  ["guess: which-move-breaks-us", plain.b, -1, 1e-3],
  ["extra loss at 10,000", 10000 * meanExcess("fat", 1), 6700, 50],
  ["bell curve, extra loss at 60,000", 10000 * meanExcess("bell", 6), 1600, 20],
  ["one day in forty years", 10000 * TRUTH, 92162, 1],
  ["fitted from 20%: too small in nine of ten, %", low, 90, 1.5],
  ["fat tail inverse", beyond("fat", TRUTH), 1e-4, 1e-10],
  ["fit finds the shape", fitTail(exact).xi, 0.25, 0.02],
  ["circus: average excess", (2 + 4 + 6 + 10 + 15 + 21 + 32 + 50) / 8, 17.5, 0],
  ["circus: average excess beyond 90", (5 + 11 + 22 + 40) / 4, 19.5, 0],
  ["circus: one day in 5,000", farLoss(1 / 5000, 8 / 1000, 80, 1 / 6, (17.5 * 5) / 6), 154, 0.5],
  ["circus: scale", (17.5 * 5) / 6, 14.6, 0.05],
  ["pareto tail and its inverse", 0.05 * pareto(farLoss(1e-3, 0.05, 0, 0.25, 1), 0.25, 1), 1e-3, 1e-12],
  ["breaking move A", plain.a, -2.8, 1e-3],
  ["distance", plain.distance, 4.47, 0.005],
  ["distance, correlation 0.5", breaking(0.5, false).distance, 2.18, 0.005],
  ["formula for the distance", 20 / volatility(0.9), plain.distance, 1e-4],
  ["with options: A", sold.a, -2.5, 0.05],
  ["with options: B", sold.b, -2, 0.05],
  ["with options: distance", sold.distance, 2.6, 0.005],
  ["99% limit of the desk", 1000 * volatility(0.9) * normInv(0.99), 10400, 10],
  ["both fall by 6%", bookLoss(-6, -6, true), 82, 1e-9],
  ["made-up market: one day in 2,000", mixed(6.348), 1 / 2000, 1e-6],
  ["problem 2: loss", xp, 89193, 1],
  ["problem 2: shortfall", (xp + 8000 - 5000) / 0.75, 122924, 1],
  ["problem 2: shape 0", farLoss(4e-4, 0.04, 20000, 0, 8000), 56841, 1],
  ["problem 5: chance, %", 100 * (1 - Math.exp(-0.25)), 22, 0.2],
  ["no jump in ten years, %", 100 * Math.exp(-1), 37, 0.3],
];
