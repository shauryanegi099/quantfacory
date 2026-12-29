import { normPdf } from "@/lib/quant/normal";
import { black76, impliedVol76 } from "@/lib/quant/options";
import type { Fact } from "@/lib/lesson-types";
import { CAP, chase, discount, F, fits, floor, perPoint, putPrice, QUOTES, sheetVol, TICK, withWrongForward } from "./maths";

const DAYS = [1, 2, 3, 5, 7, 10, 14, 21, 30, 45, 60, 91];
const count = (start: number, outcome: string) => DAYS.flatMap((d) => Array.from({ length: 25 }, (_, i) => chase(-0.12 + 0.01 * i, d, start))).filter((c) => c.outcome === outcome).length;
const vol = (q: number, below: number, days: number) => 100 * impliedVol76(q, F, F * (1 - below), days / 365, discount(days), "put");
const [q13, q14] = [vol(0.05, 0.06, 7), vol(0.1, 0.06, 7)];

export const facts: Fact[] = [
  ["guess: one-tick-other-axis", 100 * (fits(0.06, 7, 0.13).high - fits(0.06, 7, 0.13).low), 1.04, 0.005],
  ["scene: at the forward, one tick", TICK / perPoint(0, 7, 0.13), 0.004, 0.0004],
  ["scene: lowest volatility that fits at 6%", 100 * fits(0.06, 7, 0.13).low, 12.8, 0.05],
  ["scene: highest volatility that fits at 6%", 100 * fits(0.06, 7, 0.13).high, 13.8, 0.05],
  ["scene: fair price at 6%", putPrice(0.06, 7, 0.13), 0.03, 0.003],
  ["scene: slope at the forward", perPoint(0, 7, 0.13), 14, 0.25],
  ["scene: slope at 8%", perPoint(0.08, 7, 0.13), 0.0003, 0.00002],
  ["scene: quotes in reach", QUOTES.filter((q) => q.price > floor(q.K) && q.price < CAP).length, 3, 0],
  ["scene: quote below its floor", floor(90), 9.5, 1e-9],
  ["scene: a quarter of the time, twice the volatility", sheetVol(80, 24, 0.25) / sheetVol(80, 24, 1), 2, 1e-6],
  ["trial: thrown out from 10%", count(0.1, "thrown out"), 74, 0],
  ["trial: thrown out from 20%", count(0.2, "thrown out"), 0, 0],
  ["trial: still searching from 20%", count(0.2, "creeping"), 20, 0],
  ["trial: thrown out from 300%", count(3, "thrown out"), 82, 0],
  ["washers: one step of the scale", 5 / 0.4, 12.5, 1e-9],
  ["washers: half a step", 2.5 / 0.4, 6, 0.3],
  ["washers: reading 450 g", (450 - 50) / 0.4, 1000, 1e-9],
  ["bell curve three moves away, times smaller", Math.exp(4.5), 90, 0.05],
  ["bell curve four moves away, times smaller", Math.exp(8), 3000, 25],
  ["check cell: the formula at the forward, 30 days", perPoint(0, 30, 0.13), 28.436, 0.0001],
  ["table: 30 days, middle", TICK / perPoint(0, 30, 0.13), 0.002, 0.0003],
  ["table: 30 days, 3%", TICK / perPoint(0.03, 30, 0.13), 0.002, 0.0006],
  ["table: 30 days, 6%", TICK / perPoint(0.06, 30, 0.13), 0.007, 0.0003],
  ["table: 7 days, 3%", TICK / perPoint(0.03, 7, 0.13), 0.015, 0.0005],
  ["table: 2 days, middle", TICK / perPoint(0, 2, 0.13), 0.007, 0.0003],
  ["table: 2 days, 3%, both ends of the tick", 100 * (fits(0.03, 2, 0.13).high - fits(0.03, 2, 0.13).low), 1.1, 0.05],
  ["table: 0.05 with 2 days at 6%", vol(0.05, 0.06, 2), 25, 0.1],
  ["wrong forward: put", withWrongForward("put", 0.06, 7, -5), 12.96, 0.005],
  ["wrong forward: call", withWrongForward("call", 0.06, 7, -5), 21.49, 0.005],
  ["wrong forward: call has none if the forward is too high", Number.isNaN(withWrongForward("call", 0.06, 7, 5)) ? 1 : 0, 1, 0],
  ["wrong forward: price of the call", black76(F, 0.94 * F, 7 / 365, 0.13, discount(7), "call"), 1498.16, 0.005],
  ["wrong forward: 5 points in percent", (100 * 5) / F, 0.02, 1e-9],
  ["selection: price at 12%", putPrice(0.06, 7, 0.12), 0.009, 0.0005],
  ["selection: price at 13%", putPrice(0.06, 7, 0.13), 0.033, 0.0005],
  ["selection: price at 14%", putPrice(0.06, 7, 0.14), 0.09, 0.0005],
  ["selection: volatility of 0.05", q13, 13.4, 0.05],
  ["selection: volatility of 0.10", q14, 14.1, 0.05],
  ["selection: average of the rest", (q13 + q14) / 2, 13.8, 0.05],
  ["compare: share of defaults", 0.7 * 13 + 0.3 * 20, 15.1, 1e-9],
  ["easy: floor of the 80 call", 0.95 * 20, 19, 1e-9],
  ["easy: cap of the 80 put", 0.95 * 80, 76, 1e-9],
  ["medium: 0.004 is the bell curve at 0, per point", normPdf(0) / 100, 0.004, 0.00002],
  ["medium: vega with 30 days", 0.004 * F * Math.sqrt(30 / 365), 28.7, 0.05],
  ["medium: width with 30 days", 1.5 / 28.7, 0.05, 0.003],
  ["medium: vega with 1 day", 0.004 * F * Math.sqrt(1 / 365), 5.2, 0.05],
  ["medium: width with 1 day", 1.5 / 5.23, 0.29, 0.004],
  ["medium: far put", 28.7 * Math.exp(-8), 0.0096, 0.0001],
  ["medium: width of the far put", 0.1 / (28.7 * Math.exp(-8)), 10, 0.5],
  ["quiz: floor", 0.98 * 10, 9.8, 1e-9],
];
