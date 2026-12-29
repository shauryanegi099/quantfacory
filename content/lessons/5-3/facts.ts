import type { Fact } from "@/lib/lesson-types";
import { blackScholes } from "@/lib/quant/options";
import { above, averageHeight, coinLayers, COINS, coinTotal, dayCost, DEMAND, hoursAbove, sums } from "./maths";

const call = (K: number, sigma = 0.2) => blackScholes({ S: 100, K, T: 1, r: 0.05, sigma, q: 0, kind: "call" });
const factorial = (n: number): number => (n < 2 ? 1 : n * factorial(n - 1));

export const facts: Fact[] = [
  ["guess: sort-the-coins", coinTotal / COINS.reduce((s, [, n]) => s + n, 0), 3, 1e-12],
  ["guess: strips-or-layers", 100 * averageHeight("square"), 33, 0.4],
  ["guess: call-in-layers", call(120), 3.25, 0.005],
  ["coins by layers", coinLayers().reduce((s, l) => s + (l.to - l.from) * l.count, 0), 300, 0],
  ["coins above 2", coinLayers()[2].count, 30, 0],
  ["town, energy by hours", DEMAND.reduce((s, [mw, h]) => s + mw * h, 0), 80, 0],
  ["town, energy by layers", 2 * hoursAbove(0) + 1 * hoursAbove(2) + 2 * hoursAbove(3) + 3 * hoursAbove(5), 80, 0],
  ["town, layer 1", 2 * hoursAbove(0), 48, 0],
  ["town, layer 2", hoursAbove(2), 14, 0],
  ["town, layer 3", 2 * hoursAbove(3), 12, 0],
  ["town, layer 4", 3 * hoursAbove(5), 6, 0],
  ["hours at which both engines cost the same", (600 - 150) / (70 - 10), 7.5, 1e-12],
  ["day cost, all steady", dayCost(8), 5600, 1e-9],
  ["day cost, 3 steady and 5 peak", dayCost(3), 4430, 1e-9],
  ["day cost, all peak", dayCost(0), 6800, 1e-9],
  ["best size of the steady plant", [0, 1, 2, 3, 4, 5, 6, 7, 8].reduce((b, m) => (dayCost(m) < dayCost(b) ? m : b), 0), 3, 0],
  ["layers of the two hills", sums("hills", 72).layers.low, averageHeight("hills"), 0.0075],
  ["whole call", call(100), 10.45, 0.005],
  ["layers above 120, share", (100 * call(120)) / call(100), 31, 0.1],
  ["layers 100 to 130", call(100) - call(130), 8.81, 0.005],
  ["layers 100 to 120", call(100) - call(120), 7.2, 0.005],
  ["layers 100 to 120, share", (100 * (call(100) - call(120))) / call(100), 69, 0.1],
  ["layers up to 150, share", (100 * (call(100) - call(150))) / call(100), 97, 0.5],
  ["call at 30% volatility", call(100, 0.3), 14.23, 0.005],
  ["above 120 at 30% volatility, share", (100 * call(120, 0.3)) / call(100, 0.3), 49, 0.5],
  ["above 150 at 20%", 100 * above(150, 0.2), 3, 0.05],
  ["above 150 at 30%", 100 * above(150, 0.3), 9, 0.1],
  ["rain, mean by layers", 0.4 * 8, 3.2, 1e-12],
  ["staircase of 2.718 at n = 3", Math.min(Math.floor(8 * 2.718) / 8, 3), 2.625, 0],
  ["staircase of 2.718 at n = 4", Math.min(Math.floor(16 * 2.718) / 16, 4), 2.6875, 0],
  ["book B, average loss", 0.1 * 40, 4, 1e-12],
  ["book B, layer above 10", 0.1 * (40 - 10), 3, 1e-12],
  ["prize by layers", 10 * 0.5 + 40 * 0.2, 13, 1e-12],
  ["draws until the sum passes 1", Array.from({ length: 18 }, (_, n) => 1 / factorial(n)).reduce((a, b) => a + b, 0), 2.718, 0.0005],
];
