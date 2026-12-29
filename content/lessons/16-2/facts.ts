import type { Fact } from "@/lib/lesson-types";
import { AVERAGES, bootstrap, discount, HOURS, kilometres, QUOTES, rateAt, speed, TERMS, valueOf, yearly, type Rule } from "./maths";

const flat = bootstrap(QUOTES, "flat");
const zero = bootstrap(QUOTES, "zero");
const bumped = (k: number, rule: Rule) => bootstrap(QUOTES.map((q, i) => (i === k ? q + 0.001 : q)), rule);
const moved = (year: number, k: number, rule: Rule) => 1e4 * (yearly(year, bumped(k, rule), rule) - yearly(year, bootstrap(QUOTES, rule), rule));
const sum = (n: number, known: number[], rule: Rule) => Array.from({ length: n }, (_, i) => discount(i + 1, known, rule)).reduce((a, b) => a + b, 0);
const par = (n: number, known: number[], rule: Rule) => (1 - discount(n, known, rule)) / sum(n, known, rule);
const worst = (known: number[], rule: Rule) => Math.max(...QUOTES.map((q, i) => Math.abs(valueOf(q, TERMS[i], known, rule) - 1)));

// Three years by hand
const d1 = 1 / 1.02;
const d2 = (1 - 0.024 * d1) / 1.024;
const d3 = (1 - 0.028 * (d1 + d2)) / 1.028;
const A3 = d1 + d2 + d3;
const rest = 1 - 0.034 * A3;
// Without negative forward rates: year four earns nothing, or year five earns nothing
const lowest5 = (rest - 0.034 * d3) / 1.034;
const lowest4 = rest / 1.068;
const x = (-0.034 * d3 + Math.sqrt((0.034 * d3) ** 2 + 4 * 1.034 * d3 * rest)) / (2 * 1.034 * d3);

// A quote for every year, read from the straight lines between ours. How much does year ten move with its quote?
const every = [2, 2.4, 2.8, 3.1, 3.4, 3.5, 3.6, 3.6 + 0.1 / 3, 3.6 + 0.2 / 3, 3.7].map((s) => s / 100);
const yearTen = (quotes: number[]) => {
  const D: number[] = [];
  for (const s of quotes) D.push((1 - s * D.reduce((a, b) => a + b, 0)) / (1 + s));
  return D[8] / D[9] - 1;
};

export const facts: Fact[] = [
  ["guess: ruler-through-averages", speed(5, AVERAGES, true) - speed(5.000001, AVERAGES, true), 12, 1e-4],
  ["guess: six-quotes-one-curve", 100 * yearly(4, flat, "flat"), 4.39, 0.005],
  ["guess: who-notices-a-quote", moved(5, 3, "flat"), 27, 0.5],
  ["train: distance after 2 hours", AVERAGES[1] * HOURS[1], 126, 1e-9],
  ["train: distance after 5 hours", AVERAGES[2] * HOURS[2], 360, 1e-9],
  ["train: hours 2 to 5", (360 - 126) / 3, 78, 1e-9],
  ["train: hours 5 to 10", (750 - 360) / 5, 78, 1e-9],
  ["train: ruler, start of hour 3", speed(2.0000001, AVERAGES, true), 69, 1e-4],
  ["train: ruler, end of hour 5", speed(5, AVERAGES, true), 87, 1e-9],
  ["train: ruler, end", speed(10, AVERAGES, true), 81, 1e-9],
  ["train: both arrive", kilometres(10, AVERAGES, true) - kilometres(10, AVERAGES, false), 0, 1e-9],
  ["train without a kink, end", speed(10, [60, 63, 67.5, 75], true), 90, 1e-9],
  ["D1", d1, 0.980392, 5e-7],
  ["D2", d2, 0.953585, 5e-7],
  ["D3", d3, 0.920086, 5e-7],
  ["D3 from the curve", discount(3, flat, "flat"), d3, 1e-9],
  ["quotes given back, flat", worst(flat, "flat"), 0, 1e-12],
  ["quotes given back, straight zeros", worst(zero, "zero"), 0, 1e-12],
  ["forward year 4, flat", 100 * yearly(4, flat, "flat"), 4.392, 0.0005],
  ["forward year 4, zeros", 100 * yearly(4, zero, "zero"), 4.079, 0.0005],
  ["forward year 5, zeros", 100 * yearly(5, zero, "zero"), 4.717, 0.0005],
  ["forward year 6, flat", 100 * yearly(6, flat, "flat"), 4.177, 0.0005],
  ["zeros: rate just after year 3", 100 * rateAt(3.0000001, zero, "zero"), 3.69, 0.005],
  ["zeros: rate just before year 5", 100 * rateAt(5, zero, "zero"), 4.91, 0.005],
  ["zeros: rate just after year 5", 100 * rateAt(5.0000001, zero, "zero"), 3.89, 0.005],
  ["zero rate, 3 years", (100 * zero[2]) / 3, 2.776, 0.0005],
  ["zero rate, 5 years, straight zeros", (100 * zero[3]) / 5, 3.387, 0.0005],
  ["zero rate, 7 years, straight zeros", (100 * zero[4]) / 7, 3.589, 0.0005],
  ["slope of z before year 5", (100 * (zero[3] / 5 - zero[2] / 3)) / 2, 0.3055, 0.0001],
  ["slope of z after year 5", (100 * (zero[4] / 7 - zero[3] / 5)) / 2, 0.101, 0.0005],
  ["drop at year 5", 5 * ((100 * (zero[4] / 7 - zero[3] / 5)) / 2 - (100 * (zero[3] / 5 - zero[2] / 3)) / 2), -1.02, 0.005],
  ["D4, flat", discount(4, flat, "flat"), 0.88137, 5e-6],
  ["D4, zeros", discount(4, zero, "zero"), 0.88402, 5e-6],
  ["payment of 100 million after 4 years", 1e8 * (discount(4, zero, "zero") - discount(4, flat, "flat")), 265_100, 50],
  ["four-year rate, flat", 100 * par(4, flat, "flat"), 3.176, 0.0005],
  ["four-year rate, zeros", 100 * par(4, zero, "zero"), 3.103, 0.0005],
  ["five-year quote up 10: year 6 falls", moved(6, 3, "flat"), -29, 0.5],
  ["five-year quote up 10: year 8", moved(8, 3, "flat"), -0.05, 0.01],
  ["straight zeros, year 5", moved(5, 3, "zero"), 33, 0.5],
  ["straight zeros, year 4", moved(4, 3, "zero"), 22, 0.5],
  ["spline, seven-year quote, year 4", moved(4, 4, "spline"), -7.4, 0.05],
  ["spline, seven-year quote, year 10", moved(10, 4, "spline"), -51.4, 0.05],
  ["typing error: zero rate, 5 years", (100 * bumped(3, "flat")[3]) / 5, 3.49, 0.005],
  ["right quote: zero rate, 5 years", (100 * flat[3]) / 5, 3.39, 0.005],
  ["typing error: year 5", 100 * yearly(5, bumped(3, "flat"), "flat"), 4.66, 0.005],
  ["typing error: year 6", 100 * yearly(6, bumped(3, "flat"), "flat"), 3.89, 0.005],
  ["rule against quote, four-year swap", 273_400 / 23_400, 12, 0.5],
  ["quotes for every year: error in year ten", 1e4 * (yearTen([...every.slice(0, 9), every[9] + 1e-4]) - yearTen(every)), 12, 0.2],
  ["problem 1: D2", (1 - 0.035 / 1.03) / 1.035, 0.933352, 5e-7],
  ["problem 1: year 2", 100 * (1 / 1.03 / ((1 - 0.035 / 1.03) / 1.035) - 1), 4.02, 0.005],
  ["problem 2: before year 6", 3.4 + 6 * 0.2, 4.6, 1e-9],
  ["problem 2: flat", (3.4 * 6 - 3 * 4) / 2, 4.2, 1e-9],
  ["problem 4: A3", A3, 2.854063, 5e-7],
  ["problem 4: the rest", rest, 0.902962, 5e-7],
  ["problem 4: smallest D5", lowest5, 0.843016, 5e-7],
  ["problem 4: smallest D4", lowest4, 0.84547, 5e-7],
  ["problem 4: highest rate of year 4", 100 * (d3 / lowest4 - 1), 8.8, 0.05],
  ["problem 4: five-year zero rate, high", (-100 * Math.log(lowest5)) / 5, 3.42, 0.005],
  ["problem 4: five-year zero rate, low", (-100 * Math.log(lowest4)) / 5, 3.36, 0.005],
  ["problem 5: x", x, 0.957925, 5e-7],
  ["problem 5: rate", 100 * (1 / x - 1), 4.392, 0.0005],
];
