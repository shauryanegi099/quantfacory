import type { Fact } from "@/lib/lesson-types";
import { arithmetic, BASE, even, geometric, lastMonths, law, meanA, meanG, monthEnds, plain } from "./maths";

const D = Math.exp(-0.05);
const year = law(monthEnds);
const asian = arithmetic(monthEnds, BASE, 20_000).price;
const low = geometric(monthEnds).price;
const calls = monthEnds.reduce((a, t) => a + (Math.exp(-0.05 * (1 - t)) * plain({ T: t })) / 12, 0);
const four = [100, 125, 80, 95];

export const facts: Fact[] = [
  ["guess: average-swings-less", 100 * year.sd, 12.3, 0.05],
  ["spread if independent", 20 / Math.sqrt(12), 5.8, 0.05],
  ["120 prices", 100 * law(even(120)).sd, 11.6, 0.05],
  ["limit", 20 / Math.sqrt(3), 11.5, 0.05],
  ["table by hand, 12 dates", (13 * 25) / (6 * 144), (year.sd / 0.2) ** 2, 1e-9],
  ["months that count, 12", (12 * year.sd ** 2) / 0.04, 4.5, 0.05],
  ["months that count, 3", (12 * law(lastMonths(3)).sd ** 2) / 0.04, 10.6, 0.05],
  ["ten full months and two stairs", 10 + 4 / 9 + 1 / 9, 10.56, 0.005],
  ["centre", 100 * year.mean, 1.625, 1e-6],
  ["mean of A", meanA(monthEnds), 102.76, 0.005],
  ["mean of G", meanG(monthEnds), 102.41, 0.005],
  ["mean of the last price", 100 / D, 105.13, 0.005],
  ["geometric, 12 dates", low, 5.94, 0.0005],
  ["geometric, every moment", geometric(even(20_000 / 10)).price, 5.5468, 0.003],
  ["arithmetic, 12 dates", asian, 6.156, 0.004],
  ["upper bound", low + D * (meanA(monthEnds) - meanG(monthEnds)), 6.273, 0.0005],
  ["calls on each month end", calls, 6.84, 0.005],
  ["ordinary call", plain(), 10.4506, 5e-5],
  ["shortcut 20/root 3", plain({ sigma: 0.2 / Math.sqrt(3) }), 7.34, 0.005],
  ["shortcut 12.3%", plain({ sigma: year.sd }), 7.6, 0.005],
  ["loss at 6.60", 10_000 * (6.6 - asian), 4_400, 60],
  ["believed gain at 6.60", 10_000 * (7.34 - 6.6), 7_400, 1e-6],
  ["last 3 month ends", arithmetic(lastMonths(3), BASE, 20_000).price, 9.72, 0.01],
  ["four purchases, average", four.reduce((a, b) => a + b, 0) / 4, 100, 1e-9],
  ["four purchases, geometric", four.reduce((a, b) => a * b, 1) ** 0.25, 98.7, 0.05],
  ["one option for each purchase", four.reduce((a, b) => a + Math.max(b - 100, 0), 0) / 4, 6.25, 1e-9],
  ["the other year, average", (110 + 130 + 115 + 90) / 4, 111.25, 1e-9],
  ["the other year, bill without help", 1000 * (110 + 130 + 115 + 90), 445_000, 1e-9],
  ["four dates, price", arithmetic(even(4), BASE, 20_000).price, 6.94, 0.005],
  ["cost of the average calls", 4000 * 6.94, 27_760, 1e-6],
  ["paths saved by the gap", (0.118 / 0.005) ** 2, 557, 1],
  ["weight of the first tenth", 100 * (1 - 0.9 ** 3), 27, 0.2],
  ["cost of the ordinary calls", 4000 * 10.45, 41_800, 1e-6],
  ["fixed three of four, new strike", (400 - 355) / 1, 45, 1e-9],
  ["one hour of six, time that counts", 6 - 2 / 3, 5.33, 0.005],
  ["one hour of six, volatility read too low", 20 * Math.sqrt((6 - 2 / 3) / 6), 18.9, 0.05],
  ["problem 2, spread", 100 * law([0.5, 1], { ...BASE, sigma: 0.3 }).sd, 23.7, 0.05],
  ["problem 2, table", (0.5 + 0.5 + 0.5 + 1) / 4, 0.625, 1e-9],
  ["window of three months, every moment", 12 - (2 / 3) * 3, 10, 1e-9],
  ["loud half, weight", (1 - 0.5 ** 3) / 3, 0.292, 0.0005],
  ["quiet half, weight", 0.5 ** 3 / 3, 0.042, 0.0005],
];
