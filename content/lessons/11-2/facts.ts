import type { Fact } from "@/lib/lesson-types";
import { blackScholes, greeks } from "@/lib/quant/options";
import { std } from "@/lib/quant/stats";
import { createRng } from "@/lib/quant/rng";
import { CALL } from "../11-1/maths";
import { fromOutside, hedgedBuyer, income, PLANTS, runCopy } from "./maths";

const v = blackScholes(CALL);
const g = greeks(CALL);
const put = { ...CALL, kind: "put" as const };
const gp = greeks(put);
const bend = 0.5 * CALL.sigma ** 2 * CALL.S ** 2 * g.gamma;
const clock = bend / 252;
const sum = (x: number[]) => x.reduce((a, b) => a + b, 0);
const year = (steps: number, real: number) => {
  const d = hedgedBuyer(steps, real, 176);
  return { earned: sum(d.map((x) => x.bend)), paid: sum(d.map((x) => x.clock)) };
};
const traded = (steps: number, sign: number) => sum(runCopy(steps, 3).rows.map((r) => Math.max(sign * (r.after.shares - r.before.shares), 0) * r.S));
const end = (steps: number) => runCopy(steps, 3).copy[252];
const day = (percent: number) => 1000 * (0.5 * g.gamma * percent ** 2 - clock);
const rng = createRng(5);
const naked = Array.from({ length: 200_000 }, () => Math.exp(-0.05) * Math.max(100 * Math.exp(0.03 + 0.2 * rng.normal()) - 100, 0));
const square = (S: number, left: number) => S * S * Math.exp((0.05 + 0.04) * left);

export const facts: Fact[] = [
  ["guess: rain-cancels", income(3, 3) / PLANTS.bank - 3 * PLANTS.gasPrice, 31, 1e-9],
  ["guess: swap-adds-nothing", fromOutside(runCopy(12, 3).rows), 0, 1e-9],
  ["guess: bend-against-clock", (100 * 0.2) / Math.sqrt(252), 1.26, 0.005],
  ["hydro alone, usual answer", PLANTS.hydro / PLANTS.bank, 28, 1e-9],
  ["dry year, hydro", income(-2, 0), 0.8, 1e-9],
  ["dry year, three gas plants", income(-2, 3) - income(-2, 0), 1.2, 1e-9],
  ["wet year, hydro", income(2, 0), 2.0, 1e-9],
  ["wet year, three gas plants", income(2, 3) - income(2, 0), 0, 1e-9],
  ["interest on 37", 37 * PLANTS.bank, 1.85, 1e-9],
  ["shares bought, monthly", traded(12, 1), 168, 0.5],
  ["shares sold, monthly", traded(12, -1), 91, 0.5],
  ["monthly copy at the end", end(12), 7.87, 0.005],
  ["daily copy at the end", end(252), 11.47, 0.005],
  ["payoff at the end", runCopy(12, 3).option[252], 12.05, 0.005],
  ["monthly, earned", year(12, 0.2).earned, 1.65, 0.005],
  ["monthly, paid", year(12, 0.2).paid, 4.34, 0.005],
  ["bend at 30% over clock", year(252, 0.3).earned / year(252, 0.3).paid, 2.1, 0.05],
  ["typical month, percent", 20 / Math.sqrt(12), 5.8, 0.05],
  ["price", v, 10.45, 0.005],
  ["theta", g.theta, -6.414, 0.0005],
  ["bend term", bend, 3.752, 0.0005],
  ["clock plus bend", g.theta + bend, -2.662, 0.0005],
  ["interest on the money tied up", 0.05 * (v - 100 * g.delta), -2.662, 0.0005],
  ["money tied up", v - 100 * g.delta, -53.23, 0.005],
  ["shares, value", 100 * g.delta, 63.68, 0.005],
  ["still day, 1,000 calls", 1000 * clock, 14.9, 0.05],
  ["still day, one call", clock, 0.015, 0.0005],
  ["0.6% day, bend", 1000 * 0.5 * g.gamma * 0.36, 3.4, 0.05],
  ["0.6% day", day(0.6), -11.5, 0.05],
  ["3% day", day(3), 69.5, 0.05],
  ["1.26% day", day(20 / Math.sqrt(252)), 0, 1e-9],
  ["0.8% day, bend", 1000 * 0.5 * g.gamma * 0.64, 6.0, 0.05],
  ["0.8% day, result", day(0.8), -8.9, 0.05],
  ["theta per day, 1,000 calls", (-1000 * g.theta) / 252, 25.5, 0.05],
  ["interest per day, 1,000 calls", (1000 * 0.05 * (100 * g.delta - v)) / 252, 10.6, 0.05],
  ["0.5% day, bend against clock", 0.25 / (400 / 252), 1 / 6, 0.01],
  ["spread without a copy", std(naked), 14.7, 0.1],
  ["jump of 10%, buyer", blackScholes({ ...CALL, S: 90 }) - v + 10 * g.delta, 1.01, 0.005],
  ["jump in days of clock", (blackScholes({ ...CALL, S: 90 }) - v + 10 * g.delta) / clock, 68, 0.5],
  ["put, theta from the others", 0.05 * 5.5735 + 0.05 * 100 * 0.3632 - bend, -1.66, 0.005],
  ["put, theta", gp.theta, -1.66, 0.005],
  ["put, theta per day", gp.theta / 252, -0.0066, 0.00005],
  ["quiet week, 1,000 calls", 5 * 1000 * clock, 74, 0.5],
  ["break-even move for a week", 20 * Math.sqrt(5 / 252), 2.82, 0.005],
  ["forgotten term", 0.04 * 1e4 * g.gamma, 7.5, 0.005],
  ["square claim, price", square(100, 1), 10941.74, 0.005],
  ["square claim, shares", (square(100.001, 1) - square(99.999, 1)) / 0.002, 218.83, 0.005],
];
