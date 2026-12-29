import type { Fact } from "@/lib/lesson-types";
import { area, averageRefund, callPrice, chance, delayDensity, priceDensity, refund, TRIPS } from "./maths";

const later = (x: number, mean = 6) => Math.exp(-x / mean);
/** Refund by boxes: the probability of the box times the refund in its middle. */
const boxes = (width: number, from = 10, to = 200) => {
  let sum = 0;
  for (let a = from; a < to - 1e-9; a += width) sum += (later(a) - later(a + width)) * refund(a + width / 2, 10);
  return sum;
};
const inv = (u: number) => 1 / u;
const strips = (n: number, side: 0 | 1 | 0.5, x = 1) => {
  let sum = 0;
  for (let i = 0; i < n; i++) sum += (inv(1 + ((i + side) * x) / n) * x) / n;
  return sum;
};
const D = Math.exp(-0.05);
const beyond = (level: number) => D * area((S) => (S - 100) * priceDensity(S, 0.2), level, 700, 20_000);
const mixed = (x: number) => (0.95 * Math.exp(-x / 5)) / 5 + (0.05 * Math.exp(-x / 25)) / 25;

export const facts: Fact[] = [
  ["guess: area-grows", area(TRIPS.stops, 0, 40), 450, 0.01],
  ["guess: train-refund", area((x) => refund(x, 10) * delayDensity(x, 6), 10, 250, 20_000), 2.27, 0.005],
  ["guess: strips-squeeze", area(inv, 1, 2), 0.69, 0.005],
  ["bus that backs up, end", area(TRIPS.back, 0, 40, 40_000), 226, 0.01],
  ["bus that backs up, forwards", area(TRIPS.back, 0, 26, 26_000), 270, 0.01],
  ["bus that backs up, backwards", area(TRIPS.back, 26, 40, 14_000), -44, 1e-3],
  ["box 10 to 15", later(10) - later(15), 0.107, 0.0005],
  ["box 15 to 20", later(15) - later(20), 0.046, 0.0005],
  ["box 20 to 25", later(20) - later(25), 0.02, 0.0005],
  ["box 25 to 30", later(25) - later(30), 0.0088, 0.00005],
  ["box 30 to 35", later(30) - later(35), 0.0038, 0.00005],
  ["box 35 to 40", later(35) - later(40), 0.0017, 0.00005],
  ["10 to 15, product", (later(10) - later(15)) * 5, 0.53, 0.005],
  ["15 to 20, product", (later(15) - later(20)) * 15, 0.7, 0.005],
  ["20 to 25, product", (later(20) - later(25)) * 25, 0.5, 0.005],
  ["25 to 30, product", (later(25) - later(30)) * 35, 0.31, 0.005],
  ["30 to 35, product", (later(30) - later(35)) * 45, 0.17, 0.005],
  ["35 to 40, product", (later(35) - later(40)) * 55, 0.09, 0.005],
  ["beyond 40, products", boxes(5, 40), 0.09, 0.005],
  ["beyond 40, probability", later(40), 0.0013, 0.00005],
  ["five-minute boxes", boxes(5), 2.4, 0.005],
  ["one-minute boxes", boxes(1), 2.27, 0.005],
  ["no refund", 1 - later(10), 0.811, 0.0005],
  ["quiz: later than the average", later(6), 0.37, 0.005],
  ["mean 8", averageRefund(8, 10), 4.58, 0.005],
  ["more than 20 late", later(20), 0.036, 0.0005],
  ["refund from those more than 20 late", area((x) => refund(x, 10) * delayDensity(x, 6), 20, 250, 20_000) / averageRefund(6, 10), 0.5, 0.005],
  ["million tickets", 1e6 * averageRefund(6, 10), 2.27e6, 5000],
  ["log 1.18", Math.log(1.18), 0.1655, 5e-5],
  ["one strip, floor at 0.18", 0.18 / 1.18, 0.1525, 5e-5],
  ["gap with n strips is 1/(2n)", strips(40, 0) - strips(40, 1), 1 / 80, 1e-12],
  ["credit card, 8 strips, gap", strips(8, 0, 0.18) - strips(8, 1, 0.18), 0.003, 0.0005],
  ["128 strips, gap", strips(128, 0) - strips(128, 1), 0.004, 0.0001],
  ["128 strips, middle", Math.abs(strips(128, 0.5) - Math.log(2)), 0.000002, 0.0000001],
  ["x squared from 0 to 3", area((x) => x * x, 0, 3), 9, 1e-5],
  ["call as an area", D * area((S) => (S - 100) * priceDensity(S, 0.2), 100, 700, 20_000), 10.4506, 1e-4],
  ["chance that it pays", chance(100), 0.56, 0.0005],
  ["outcomes above 130", chance(130), 0.123, 0.0005],
  ["share of the price from above 130", beyond(130) / callPrice(100), 0.49, 0.005],
  ["average price in a year", area((S) => S * priceDensity(S, 0.2), 1, 900, 20_000), 105.13, 0.005],
  ["two kinds of days, mean", area((x) => x * mixed(x), 0, 900, 40_000), 6, 0.001],
  ["two kinds of days, refund", area((x) => refund(x, 10) * mixed(x), 10, 900, 40_000), 2.96, 0.005],
  ["two kinds of days, over 30 minutes", area(mixed, 30, 900, 40_000), 0.0174, 0.0001],
  ["one kind of day, over 30 minutes", later(30), 0.0067, 0.0001],
  ["rate that climbs, area", area((t) => 0.03 + 0.01 * t, 0, 2), 0.08, 1e-9],
  ["discount factor", Math.exp(-area((t) => 0.03 + 0.01 * t, 0, 2)), 0.9231, 5e-5],
  ["payment in two years", 100 * Math.exp(-0.08), 92.31, 0.005],
  ["cap at 20", averageRefund(6, 10) - averageRefund(6, 20), 1.84, 0.005],
  ["what the cap saves", averageRefund(6, 20) / averageRefund(6, 10), 0.19, 0.005],
  ["refund starting at 20", averageRefund(6, 20), 0.43, 0.005],
  ["bill at 3 minutes", averageRefund(3, 10), 0.21, 0.005],
  ["bill at 9 minutes", averageRefund(9, 10), 5.93, 0.005],
  ["free minutes from 10 to 15, less than half", averageRefund(6, 15) / averageRefund(6, 10), 0.43, 0.005],
  ["average gain put into the payoff", (100 * Math.exp(0.05) - 100) * D, 4.88, 0.005],
  ["given away at 6", callPrice(100) - 6, 4.45, 0.005],
  ["buses 5 and 15 apart", (area((x) => 5 - x, 0, 5) + area((x) => 15 - x, 0, 15)) / 20, 6.25, 1e-6],
  ["quiz: taxi", area((x) => 3 * Math.max(x - 12, 0) * (1 / 20), 0, 20, 20_000), 4.8, 1e-3],
  ["average excess delay", area((x) => later(x), 10, 250, 20_000), 1.13, 0.005],
  ["cut the picture at 20 minutes", area((x) => refund(x, 10) * delayDensity(x, 6), 10, 20), 1.12, 0.005],
];
