import type { Fact } from "@/lib/lesson-types";
import { convexity, duration, holdings, LONG, PAR, payments, PRICED, RATE, SHORT, value, wealth } from "./maths";

const bond = payments(10);
const D = duration(bond);
const C = convexity(bond);
const D2 = duration(payments(2));
const D30 = duration(payments(30));
const million = 1e6;
const FLAT = [RATE, RATE, RATE];
const gap = (kind: "parallel" | "steeper", s: number, wait = 0, rates: readonly number[] = FLAT) => {
  const h = holdings(kind, s, wait, rates);
  return 100 * (h.barbell - h.bullet);
};
/** Value of 100 million of a bond when the 2-, 10- and 30-year rates move by m basis points, with straight lines between. */
const moved = (years: number, m: [number, number, number]) => {
  const shift = (t: number) => (t <= 2 ? m[0] : t <= 10 ? m[0] + ((t - 2) / 8) * (m[1] - m[0]) : m[1] + ((t - 10) / 20) * (m[2] - m[1])) / 1e4;
  return 1e8 * (value(payments(years), (t) => RATE + shift(t)) - value(payments(years), RATE));
};
const breakEven = () => {
  let low = 0;
  let high = 0.015;
  for (let i = 0; i < 50; i++) {
    const s = (low + high) / 2;
    if (gap("parallel", s, 1, PRICED) < 0) low = s;
    else high = s;
  }
  return 100 * low;
};

export const facts: Fact[] = [
  ["guess: payments-on-a-plank", D, 8.4, 0.05],
  ["guess: roads-cross-at-duration", -Math.log(value(bond, 0.06)) / 0.02, 8.3, 0.05],
  ["guess: barbell-against-bullet", gap("parallel", 0.01), 0.7, 0.005],
  ["coupon", 100 * PAR, 4.081, 0.0005],
  ["duration, 2 years", D2, 1.96, 0.005],
  ["duration, 10 years", D, 8.41, 0.005],
  ["duration, 30 years", D30, 17.82, 0.005],
  ["convexity, 10 years", C, 78.5, 0.05],
  ["DV01, 10 years, 100 million", 1e4 * D, 84_079, 0.5],
  ["DV01, 2 years", 1e4 * D2, 19_608, 0.5],
  ["DV01, 30 years", 1e4 * D30, 178_219, 0.5],
  ["yearly yield: modified duration", D / (1 + PAR), 8.078, 0.0005],
  ["last payment against all the others", value([bond[9]], RATE) / (1 - value([bond[9]], RATE)), 2.3, 0.05],
  ["duration at 12%", duration(bond, 0.12), 7.7, 0.05],
  ["nine coupons", duration(bond.slice(0, 9)), 4.73, 0.005],
  ["fall at once", 100 * (1 - value(bond, 0.06)), 15.3, 0.05],
  ["log of the fall", -100 * Math.log(value(bond, 0.06)), 16.65, 0.005],
  ["mirror: plan", wealth(10, 0.04, 8.41), 1.4, 0.0005],
  ["mirror: account, 2%", Math.exp(0.02 * 8.41), 1.183, 0.0005],
  ["mirror: account, 6%", Math.exp(0.06 * 8.41), 1.656, 0.0005],
  ["mirror: ten years, 2%", wealth(10, 0.02, 8.41), 1.402, 0.0005],
  ["mirror: ten years, 6%", wealth(10, 0.06, 8.41), 1.402, 0.0005],
  ["mirror: thirty years, 2%", wealth(30, 0.02, 8.41), 1.728, 0.0005],
  ["mirror: thirty years, 6%", wealth(30, 0.06, 8.41), 1.186, 0.0005],
  ["twenty-year bond, duration", duration(payments(20)), 14, 0.05],
  ["twenty-year bond after 8.4 years at 6%", 100 * (wealth(20, 0.06, 8.41) / wealth(20, 0.04, 8.41) - 1), -9.8, 0.05],
  ["one point: exact", 100 * (value(bond, 0.05) - 1), -8.028, 0.0005],
  ["one point: line", -D, -8.408, 0.0005],
  ["one point: parabola", -D + (C * 0.01) / 2, -8.015, 0.0005],
  ["two points: exact", 100 * (value(bond, 0.06) - 1), -15.34, 0.005],
  ["two points: line", -2 * D, -16.82, 0.005],
  ["hedge: two-year bonds, millions", (100 * D) / D2, 428.8, 0.05],
  ["hedge: thirty-year bonds, millions", (100 * D) / D30, 47.2, 0.05],
  ["hedge, bad day", (moved(10, [2, 10, 14]) - (D / D2) * moved(2, [2, 10, 14])) / 1000, -614, 0.5],
  ["hedge, bad day, two bonds", (moved(10, [2, 10, 14]) - (D / D2 / 2) * moved(2, [2, 10, 14]) - (D / D30 / 2) * moved(30, [2, 10, 14])) / 1000, -178, 0.5],
  ["barbell: short share", 100 * SHORT, 71.4, 0.05],
  ["barbell: duration", 2 * SHORT + 30 * LONG, 10, 1e-9],
  ["barbell: convexity", 4 * SHORT + 900 * LONG, 260, 1e-9],
  ["barbell: rates down one point", gap("parallel", -0.01), 0.92, 0.005],
  ["barbell: steeper by half a point each way", gap("steeper", 0.01), -3.3, 0.05],
  ["barbell: yield", 100 * (SHORT * PRICED[0] + LONG * PRICED[2]), 3.67, 0.005],
  ["barbell: behind after a quiet year", gap("parallel", 0, 1, PRICED), -0.55, 0.005],
  ["barbell: break-even, points", breakEven(), 0.8, 0.06],
  ["barbell: break-even by the rule", 100 * Math.sqrt((2 * (PRICED[1] - SHORT * PRICED[0] - LONG * PRICED[2])) / 160), 0.81, 0.005],
  ["bank: loss for a basis point", ((55 * 6 + 45 * 1 - 90 * 0.5) * million) / 1e4, 33_000, 1e-6],
  ["bank: loss for two points, millions", ((55 * 6 + 45 * 1 - 90 * 0.5) * 200) / 1e4, 6.6, 1e-9],
  ["problem 1: value, millions", 50 * Math.exp(-0.21), 40.53, 0.005],
  ["problem 1: DV01", 50e6 * Math.exp(-0.21) * 7e-4, 28_370, 1],
  ["problem 1: 15 basis points", 50e6 * Math.exp(-0.21) * 7e-4 * 15, 425_557, 5],
  ["problem 2: duration", (12 * 3 + 5 * 20) / 17, 8, 1e-9],
  ["problem 2: convexity", (12 * 9 + 5 * 400) / 17, 124, 1e-9],
  ["problem 2: gain on 100 million", (1e8 * (124 - 64) * 0.005 ** 2) / 2, 75_000, 1e-6],
  ["problem 5: rates up one point", 1e8 * (value(bond, 0.05) - Math.exp(-0.01 * D)), 36_600, 50],
  ["problem 5: rates down one point", 1e8 * (value(bond, 0.03) - Math.exp(0.01 * D)), 42_100, 50],
];
