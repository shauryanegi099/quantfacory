import type { Fact } from "@/lib/lesson-types";
import { mean, std } from "@/lib/quant/stats";
import { KILOS, KILOS_SPREAD, LEVELS, optionValue, pieces, PRICE, PRICE_SPREAD, season, totals } from "./maths";

const at = (x: ArrayLike<number>) => x[x.length - 1];
const seeds = (n: number) => Array.from({ length: n }, (_, i) => i + 1);
const ends = seeds(20000).map((s) => season(1, -0.8, s)).map((o) => at(o.kilos) * at(o.price));
const fine = seeds(40).map((s) => at(season(1024, -0.8, s).corners));
const boxes = seeds(40).map((s) => totals(0.6, s));
const equal = pieces(0.2, 100, 3);
const wild = pieces(0.3, 100, 3);
const quiet = pieces(0.1, 100, 3);
const vol = (a: number, b: number, rho: number) => Math.sqrt(a * a + b * b + 2 * rho * a * b);

export const facts: Fact[] = [
  ["guess: corner-that-remains", mean(ends) - KILOS * PRICE, -32, 5],
  ["corners by the formula", -0.8 * KILOS_SPREAD * PRICE_SPREAD, -32, 1e-9],
  ["corners, average over seasons", mean(fine), -32, 0.8],
  ["corners, spread between seasons with 1,024 steps", std(fine), 1.6, 0.4],
  ["corners with correlation 1", at(season(1024, 1, 5).corners), 40, 2.5],
  ["corners without correlation", at(season(1024, 0, 5).corners), 0, 3],
  ["one day: large catch", 110 * 9, 990, 1e-9],
  ["one day: small catch", 90 * 11, 990, 1e-9],
  ["one day: in three parts", KILOS * PRICE + PRICE * 10 + KILOS * -1 + 10 * -1, 990, 1e-9],
  ["one day: moving together", (110 * 11 + 90 * 9) / 2, 1010, 1e-9],
  ["box dt dt with 4,096 pieces", boxes[0].tt[LEVELS - 1], 0, 0.001],
  ["box dt dB with 4,096 pieces", std(boxes.map((b) => b.t1[LEVELS - 1])), 0, 0.001],
  ["box dB1 dB2", mean(boxes.map((b) => b["12"][LEVELS - 1])), 0.6, 0.01],
  ["box dB1 dB1", mean(boxes.map((b) => b["11"][LEVELS - 1])), 1, 0.02],
  ["option at the start", optionValue(0, 100), 7.97, 0.005],
  ["option after nine months", optionValue(0.75, 100), 3.99, 0.005],
  ["cost of time", at(equal.time), -3.87, 0.005],
  ["guess: three-pieces", at(equal.bend), 3.9, 0.05],
  ["piece from the slope", at(equal.slope), -4.02, 0.005],
  ["30%: time", at(wild.time), -3.76, 0.005],
  ["30%: bend", at(wild.bend), 8.54, 0.01],
  ["30%: left after the hedge", at(wild.time) + at(wild.bend), 4.8, 0.05],
  ["10%: bend", at(quiet.bend), 1, 0.01],
  ["10%: left after the hedge", at(quiet.time) + at(quiet.bend), -2.9, 0.06],
  ["volatility at home", vol(0.2, 0.1, -0.5), 0.1732, 5e-5],
  ["drift at home", 0.06 - 0.5 * 0.2 * 0.1, 0.05, 1e-12],
  ["ten years at 5% on 1,000", 1000 * Math.exp(0.5), 1649, 0.5],
  ["ten years at 6% on 1,000", 1000 * Math.exp(0.6), 1822, 0.5],
  ["volatility with half of the hedge", vol(0.2, 0.05, -0.5), 0.1803, 5e-5],
  ["quotient: drift", 0.2 ** 2 - 0.5 * 0.3 * 0.2, 0.01, 1e-12],
  ["quotient: volatility", vol(0.3, 0.2, -0.5), 0.265, 5e-4],
  ["pulled back: spread in the long run", 2 / Math.sqrt(2 * 8), 0.5, 1e-12],
  ["pulled back: half of a gap is gone after", (Math.log(2) / 8) * 252, 21.8, 0.05],
];
