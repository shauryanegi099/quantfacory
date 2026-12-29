import type { Fact } from "@/lib/lesson-types";
import { bend, edge, halve, instalments, monthly, onArctan, slope, tangents, value, YIELD, yieldOf, BOND } from "./maths";

const zero = (y: number) => slope(y, { coupon: 0, years: 10 });
const a = { coupon: 6, years: 10 };
const b = { coupon: 2, years: 10 };
const rate = monthly();
const root = (x: number) => x - (x * x - 10) / (2 * x);
const far = tangents(0.3, 3);
const steps = tangents(0, 5).map((v) => Math.abs(v - YIELD));
const need = (width: number, goal: number) => Math.ceil(Math.log2(width / goal));

export const facts: Fact[] = [
  ["guess: halving-the-range", need(1, 1e-4), 14, 0],
  ["guess: down-the-tangent", steps.findIndex((e) => e < 1e-9), 4, 0],
  ["guess: thrown-off-the-curve", Math.abs(onArctan(1.5, 4)[4]), 32, 0.5],
  ["halvings for nine decimals", need(1, 1e-9), 30, 0],
  ["2 to the 14", 2 ** 14, 16384, 0],
  ["tries for one more digit", Math.log2(10), 3.3, 0.05],
  ["yield at 95, percent", 100 * YIELD, 4.5319, 5e-5],
  ["price at 4%", value(0.04), 99.35, 0.005],
  ["price at 5%", value(0.05), 91.35, 0.005],
  ["all payments together", value(0), 140, 1e-9],
  ["yield at 150, percent", 100 * yieldOf(150), -0.79, 0.005],
  ["the halving with a wrong range ends at, percent", 100 * halve(150, BOND, 0, 1, 20)[20].high, 0, 1e-3],
  ["slope at the yield", slope(YIELD), -797, 0.5],
  ["loss for one basis point", -slope(YIELD) / 1e4, 0.0797, 5e-5],
  ["the same for 10 million", (-slope(YIELD) / 1e4) * (1e7 / 95), 8390, 5],
  ["bend at the yield", bend(YIELD), 7440, 5],
  ["constant in the error rule", bend(YIELD) / (2 * slope(YIELD)), -4.67, 0.005],
  ["error after 1 step", steps[1], 0.0084, 5e-5],
  ["error after 2 steps", steps[2], 0.00032, 5e-6],
  ["error after 3 steps", steps[3] * 1e7, 4.9, 0.05],
  ["error after 4 steps", steps[4] * 1e12, 1.1, 0.1],
  ["rule from step 2 to 3", 4.67 * steps[2] ** 2 * 1e7, 4.9, 0.15],
  ["first step from 30% lands at, percent", 100 * far[1], -62, 0.5],
  ["next step, points", 100 * (far[2] - far[1]), 10, 0.5],
  ["slope at 30%", slope(0.3), -86, 0.5],
  ["price at 30%", value(0.3), 16, 0.5],
  ["first step from 4.5, in percent", 100 * tangents(4.5, 1)[1], -208500, 100],
  ["arctan after six steps, millions", onArctan(1.5, 6)[6] / 1e6, 3.9, 0.05],
  ["arctan from 1.3 after five steps", Math.abs(onArctan(1.3, 5)[5]), 0.00003, 5e-6],
  ["arctan, the border", edge(), 1.39, 0.005],
  ["phone at 1%", instalments(0.01), 619.0, 0.05],
  ["phone at 2%", instalments(0.02), 581.6, 0.05],
  ["phone at 1.5%", instalments(0.015), 599.9, 0.05],
  ["phone, rate a month, percent", 100 * rate, 1.4977, 5e-5],
  ["phone, rate a year, percent", 100 * ((1 + rate) ** 12 - 1), 19.5, 0.05],
  ["phone, average debt share", (Array.from({ length: 12 }, (_, k) => 1 - k / 12).reduce((s, v) => s + v, 0) / 12), 0.54, 0.005],
  ["bond A, coupon over price", 600 / 113, 5.31, 0.005],
  ["bond B, coupon over price", 200 / 80, 2.5, 0],
  ["bond A, yield", 100 * yieldOf(113, a), 4.28, 0.005],
  ["bond B, yield", 100 * yieldOf(80, b), 4.43, 0.005],
  ["bill, price at 6%", 100 * Math.exp(-0.06 / 4), 98.51, 0.005],
  ["bill, true yield", -400 * Math.log(0.99), 4.02, 0.005],
  ["bill, slope", -0.25 * 99, -24.75, 1e-9],
  ["the same miss on the ten-year bond, basis points", (0.49 / 797) * 1e4, 6, 0.2],
  ["easy, first step", root(3), 3.1667, 5e-5],
  ["easy, second step", root(root(3)), 3.162281, 5e-7],
  ["easy, true value", Math.sqrt(10), 3.162278, 5e-7],
  ["easy, first error", root(3) - Math.sqrt(10), 0.0044, 5e-5],
  ["easy, second error, millionths", 1e6 * (root(root(3)) - Math.sqrt(10)), 3, 0.05],
  ["medium, price at 30%", 100 * Math.exp(-3), 4.98, 0.005],
  ["medium, price at 4%", 100 * Math.exp(-0.4), 67.03, 0.005],
  ["medium, first step", (100 * Math.exp(-3) - 100 * Math.exp(-0.4)) / -zero(0.3), -1.25, 0.005],
  ["interview, days to run", (0.05 / 0.008 / 100) * 365, 23, 0.5],
  ["bill in step 7, seven days", 0.01 / (7 / 365), 0.52, 0.005],
  ["quiz, tries from 1 to a millionth", need(1, 1e-6), 20, 0],
  ["quiz, error in the yield, basis points", (0.01 / 0.25 / 100) * 1e4, 4, 0.01],
];
