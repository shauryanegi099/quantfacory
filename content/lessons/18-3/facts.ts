import type { Fact } from "@/lib/lesson-types";
import { alphaAgainstX, alphaError, BARRELS, betas, cov3, fairExcess, fairFor, MARKET_EXCESS, mean3, riskShares, stakePrice, SUPPLY, table, trading, VALLEY, VINES } from "./maths";
import { dot, times, volatility } from "../18-2/maths";

const end = trading(4, 0.1, 60)[60];
const start = trading(4, 0.1, 60)[0];
const careful = trading(8, 0.1, 60)[60];
const tied = trading(4, 0.5, 60)[60];
const own = (x: number[]) => {
  const p = stakePrice(x);
  const whole = stakePrice(VALLEY);
  return (cov3(x, VALLEY) / p / whole / (cov3(VALLEY, VALLEY) / whole / whole)) as number;
};
const e = fairExcess();
const against = (w: number[]) => {
  const s = times(table(), w);
  const v = dot(w, s);
  const m = dot(w, e);
  return e.map((x, i) => x - (s[i] / v) * m);
};

export const facts: Fact[] = [
  ["guess: barrels-and-vines", stakePrice(VINES), 22, 1e-9],
  ["guess: prices-find-the-line", end.mean[3] - 2, 1, 0.05],
  ["guess: alpha-and-its-error", 2 * alphaError(15, 10, 0.4), 9.5, 0.06],
  ["price of the valley", stakePrice(VALLEY), 84, 1e-9],
  ["price of the barrel maker", stakePrice(BARRELS), 18, 1e-9],
  ["same average", mean3(BARRELS) - mean3(VINES), 0, 1e-9],
  ["covariance of barrels", cov3(BARRELS, VALLEY), 200, 1e-9],
  ["covariance of vines", cov3(VINES, VALLEY), -200, 1e-9],
  ["variance of the valley", cov3(VALLEY, VALLEY), 600, 1e-9],
  ["return of the valley, %", 100 * (90 / 84 - 1), 7.14, 0.005],
  ["return of barrels, %", 100 * (20 / 18 - 1), 11.1, 0.05],
  ["return of vines, %", 100 * (20 / 22 - 1), -9.1, 0.05],
  ["beta of barrels", own(BARRELS), 1.556, 0.0005],
  ["beta of vines", own(VINES), -1.273, 0.0005],
  ["line for barrels", own(BARRELS) * (90 / 84 - 1), 20 / 18 - 1, 1e-9],
  ["line for vines", own(VINES) * (90 / 84 - 1), 20 / 22 - 1, 1e-9],
  ["price of the clock maker", stakePrice(BARRELS, 0.01, BARRELS), 19.3, 0.05],
  ["prices with twice the aversion: barrels", stakePrice(BARRELS, 0.02), 16, 1e-9],
  ["prices with twice the aversion: vines", stakePrice(VINES, 0.02), 24, 1e-9],
  ["prices with twice the aversion: clocks", stakePrice(BARRELS, 0.02, BARRELS), 18.7, 0.05],
  ["beta of shares", betas()[0], 1.6, 0.005],
  ["beta of bonds", betas()[1], 0.21, 0.005],
  ["beta of metals", betas()[3], 0.28, 0.005],
  ["risk from shares, %", 100 * riskShares()[0], 72, 0.5],
  ["risk from metals, %", 100 * riskShares()[3], 1, 0.5],
  ["shares above cash", e[0], 5.87, 0.005],
  ["metals above cash", e[3], 1.01, 0.005],
  ["market above cash", dot(SUPPLY, e), 3.66, 0.005],
  ["volatility of the market", volatility(SUPPLY, table()), 9.57, 0.005],
  ["trading ends where demand meets supply", Math.max(...end.demand.map((v, i) => Math.abs(v - SUPPLY[i]))), 0, 0.002],
  ["bonds wanted at the start, times the supply", start.demand[1] / SUPPLY[1], 5.7, 0.1],
  ["metals wanted at the start, times the supply", start.demand[3] / SUPPLY[3], 6.1, 0.05],
  ["property wanted at the start, times the supply", start.demand[2] / SUPPLY[2], 0.09, 0.005],
  ["steeper line with twice the aversion", (careful.market - 2) / (end.market - 2), 2, 0.1],
  ["metals tied to shares: beta", tied.beta[3], 0.72, 0.005],
  ["metals tied to shares: above cash", tied.mean[3] - 2, 2.8, 0.05],
  ["shares only: alpha of bonds", against([1, 0, 0, 0])[1], 0.56, 0.005],
  ["shares only: alpha of metals", against([1, 0, 0, 0])[3], 0.46, 0.005],
  ["equal weights: largest error", against([0.25, 0.25, 0.25, 0.25])[3], -1.73, 0.005],
  ["premium of listed firms", fairFor(1, 0), 5.12, 1e-9],
  ["premium of the rest", fairFor(0, 1), 2.88, 1e-9],
  ["the whole market", MARKET_EXCESS, 4, 1e-9],
  ["largest true alpha against listed firms", alphaAgainstX(1, 1.2), 3.5, 0.05],
  ["error of the premium after 50 years", 16 / Math.sqrt(50), 2.3, 0.05],
  ["five years: error of alpha", alphaError(8, 5), 3.6, 0.05],
  ["five years: what the line asks", 2 + 1.4 * 5, 9, 1e-9],
  ["own risk of the trade A + B - C", 8 * Math.sqrt(3), 13.9, 0.05],
  ["most assets with an alpha of 5%", 1 / (5 / 20) ** 2, 16, 1e-9],
  ["problem 1", 108 / 1.04, 103.85, 0.005],
  ["problem 2", (1 - 0.6 * 1.4) / 0.4, 0.4, 1e-9],
];
