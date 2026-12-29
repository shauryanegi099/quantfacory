import type { Fact } from "@/lib/lesson-types";
import { normCdf, normPdf } from "@/lib/quant/normal";
import { blackScholes, greeks } from "@/lib/quant/options";
import { mean, std } from "@/lib/quant/stats";
import { CALL, clockAndBend, DAYS, MONTH_PRICE, POINTS, RENT, stall, straddleSellers, YEAR_PRICE } from "./maths";

const inside = 2 * normCdf(1) - 1;
const lost = 2 * normPdf(1);
const seasons = (swing: number) => Array.from({ length: 3000 }, (_, s) => stall(swing, s + 1).total[DAYS] / DAYS);
const ends = (x: Float64Array[]) => x.map((p) => p[POINTS]);
const crowd = (real: number) => straddleSellers(real, 9, 4000);
const [fair, calm, wild] = [crowd(0.2), crowd(0.18), crowd(0.22)];
const noRate = (S: number, T: number) => clockAndBend(S, T, 0, "call").value;
const rate = (S: number, kind: "call" | "put") => clockAndBend(S, 1, 0.05, kind);
const deep = greeks({ ...CALL, S: 60, kind: "put" });
const deepValue = rate(60, "put").value;
const rentPerDay = (T: number) => (1000 * clockAndBend(100, T, 0.05, "call").bend) / 252;
const square = 1.26 ** 2;
/** One day of a hedged owner of a one-week call with strike 105, priced again, bank account included. */
const lastWeek = (move: number) => {
  const c = { ...CALL, K: 105, T: 1 / 52 };
  const bank = 100 * greeks(c).delta - blackScholes(c);
  return blackScholes({ ...c, S: 100 * (1 + move), T: c.T - 1 / 252 }) - blackScholes(c) - 100 * greeks(c).delta * move + bank * (Math.exp(0.05 / 252) - 1);
};
/** The move at which this result is zero, between a loss at `a` and a gain at `b`. */
const evenAt = (a: number, b: number): number => {
  for (let i = 0; i < 40; i++) {
    const m = (a + b) / 2;
    if (lastWeek(m) < 0) a = m;
    else b = m;
  }
  return a;
};

export const facts: Fact[] = [
  ["guess: soup-and-ice", 100 * inside, 68, 0.5],
  ["guess: mirror-of-the-bend", noRate(100, 0.25), 3.99, 0.005],
  ["guess: twelve-rents-or-one", mean(ends(fair.month)), 0, 0.15],
  ["average loss on a losing day", (RENT * lost) / inside, 70.9, 0.05],
  ["average gain on a winning day", (RENT * lost) / (1 - inside), 152.5, 0.05],
  ["both sides", inside * 70.9, 48.4, 0.05],
  ["stall with 6 degrees", mean(seasons(6)), 44, 2],
  ["stall with 4 degrees", mean(seasons(4)), -36, 2],
  ["season in the picture, losing days", stall(5, 13).losing[DAYS], 84, 0],
  ["price at the start", noRate(100, 1), 7.97, 0.005],
  ["half is left", noRate(100, 0.25) / noRate(100, 1), 0.5, 0.005],
  ["share at 80, a year", noRate(80, 1), 1.19, 0.005],
  ["share at 80, six months", noRate(80, 0.5), 0.31, 0.005],
  ["share at 80, three months", noRate(80, 0.25), 0.04, 0.005],
  ["straddle, one year", YEAR_PRICE, 15.93, 0.005],
  ["straddle, one month", MONTH_PRICE, 4.61, 0.005],
  ["twelve straddles", 12 * MONTH_PRICE, 55.3, 0.05],
  ["ratio of the rents", (12 * MONTH_PRICE) / YEAR_PRICE, 3.5, 0.05],
  ["A at 20%", mean(ends(fair.year)), 0, 0.05],
  ["swing of B against A", std(ends(fair.month)) / std(ends(fair.year)), 3.3, 0.25],
  ["A at 18%", mean(ends(calm.year)), 1.6, 0.06],
  ["B at 18%", mean(ends(calm.month)), 5.5, 0.15],
  ["A at 22%", mean(ends(wild.year)), -1.6, 0.06],
  ["B at 22%", mean(ends(wild.month)), -5.5, 0.15],
  ["rent of the call", -rate(100, "call").bend, -3.75, 0.005],
  ["interest of the call", rate(100, "call").clock + rate(100, "call").bend, -2.66, 0.005],
  ["theta of the call", rate(100, "call").clock, -6.41, 0.005],
  ["theta of the call, a day", rate(100, "call").clock / 252, -0.0255, 0.00005],
  ["interest of the put", rate(100, "put").clock + rate(100, "put").bend, 2.09, 0.006],
  ["theta of the put", rate(100, "put").clock, -1.66, 0.005],
  ["theta of the put, a day", rate(100, "put").clock / 252, -0.0066, 0.00005],
  ["put at 60, rent", rate(60, "put").bend, 0.21, 0.005],
  ["put at 60, interest", rate(60, "put").clock + rate(60, "put").bend, 4.72, 0.005],
  ["put at 60, theta", rate(60, "put").clock, 4.51, 0.005],
  ["put at 60, a day", rate(60, "put").clock / 252, 0.0179, 0.00005],
  ["put at 60, value", deepValue, 35.18, 0.005],
  ["put at 60, delta", deep.delta, -0.986, 0.0005],
  ["put at 60, gamma", deep.gamma, 0.0029, 0.00005],
  ["put at 60, bank", deepValue - 60 * deep.delta, 94.3, 0.06],
  ["strike today", 100 * Math.exp(-0.05), 95.12, 0.005],
  ["break-even at 20%", 20 / Math.sqrt(252), 1.26, 0.005],
  ["one-week call at 105, up", 100 * evenAt(0, 0.1), 1.6, 0.05],
  ["one-week call at 105, down", 100 * evenAt(0, -0.1), -0.9, 0.05],
  ["spread of a fair season", 100 * Math.SQRT2 * Math.sqrt(DAYS), 1500, 60],
  ["break-even at 16%", 16 / Math.sqrt(252), 1.01, 0.005],
  ["break-even at 24%", 24 / Math.sqrt(252), 1.51, 0.005],
  ["rent, a year", rentPerDay(1), 14.9, 0.05],
  ["rent, a month", rentPerDay(1 / 12), 54.6, 0.05],
  ["rent, a week", rentPerDay(1 / 52), 114, 0.05],
  ["rent per gamma", (0.5 * 0.04 * 1e4) / 252, 0.79, 0.005],
  ["cash gamma", 1e4 * greeks(CALL).gamma, 187.6, 0.05],
  ["squares paid in 20 days", 20 * square, 31.7, 0.06],
  ["losing days of 20", 20 * inside, 14, 0.5],
  ["last day, value", blackScholes({ ...CALL, T: 1 / 252 }), 0.51, 0.005],
  ["last day, theta", greeks({ ...CALL, T: 1 / 252 }).theta / 252, -0.26, 0.005],
  ["1% every day", 9.38 * (1 - 1.587), -5.5, 0.05],
  ["the uneven week", 9.38 * (13 - 5 * 1.587), 47.5, 0.05],
  ["problem 5, losing", -lost / inside, -0.709, 0.0005],
  ["problem 5, winning", lost / (1 - inside), 1.525, 0.0005],
  ["problem 5, twice the bell at 1", lost, 0.4839, 0.0001],
  ["fit, truth", (27 / 24) ** 2, 1.27, 0.005],
  ["quiz 1", -0.5 * 0.04 * 1e4 * 0.02, -4, 1e-9],
];
