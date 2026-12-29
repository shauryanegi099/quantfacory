/** Prices in a market where everybody holds the best mix of lesson 18.2. */
import { dot, solve, times, toTable, VOL } from "../18-2/maths";


/** Three equally likely harvests, and what the valley and two workshops take in. */
export const VALLEY = [120, 90, 60];
export const BARRELS = [30, 20, 10];
export const VINES = [10, 20, 30];
/** Price of one unit of covariance with the income of the valley. */
export const PRICE_OF_RISK = 0.01;

export const mean3 = (x: number[]) => x.reduce((s, v) => s + v, 0) / x.length;
export const cov3 = (x: number[], y: number[]) => mean3(x.map((v, i) => (v - mean3(x)) * (y[i] - mean3(y))));
/** Price of a stake, with cash at a rate of zero. */
export const stakePrice = (x: number[], k = PRICE_OF_RISK, total = VALLEY) => mean3(x) - k * cov3(x, total);

/** Four funds: amounts in the market, as shares of its value, and their covariances (%²). */
export const SUPPLY = [0.45, 0.35, 0.15, 0.05];
export const RATE = 2;
export const AVERSION = 4;
export function table(metalsShares = 0.1): number[][] {
  const link = [
    [1, 0.1, 0.8, metalsShares],
    [0.1, 1, 0.2, 0],
    [0.8, 0.2, 1, 0.1],
    [metalsShares, 0, 0.1, 1],
  ];
  return toTable(VOL, link);
}
/** Average returns above cash, in %, at which the market holds exactly what there is. */
export const fairExcess = (g = AVERSION, cov = table(), supply = SUPPLY) => times(cov, supply).map((v) => (g * v) / 100);
export const betas = (cov = table(), w = SUPPLY) => {
  const s = times(cov, w);
  const v = dot(w, s);
  return s.map((x) => x / v);
};
export const riskShares = (cov = table(), w = SUPPLY) => betas(cov, w).map((b, i) => b * w[i]);

export interface Round {
  price: number[];
  /** pieces that everybody together wants, as value at the final base prices */
  demand: number[];
  beta: number[];
  /** average return in % a year */
  mean: number[];
  market: number;
}

/** The funds pay fixed averages next year. Prices start where all average returns are 5% and
 *  move with excess demand. At a price of 1 each, with an aversion of 4, demand meets supply. */
export function trading(g: number, metalsShares: number, rounds: number): Round[] {
  const cov = table(metalsShares).map((row) => row.map((v) => v / 10000));
  const pay = fairExcess(AVERSION, table()).map((e) => 1 + (RATE + e) / 100);
  const R = 1 + RATE / 100;
  let price = pay.map((x) => x / 1.05);
  const out: Round[] = [];
  for (let k = 0; k <= rounds; k++) {
    const demand = solve(cov, pay.map((x, i) => (x - R * price[i]) / g));
    const value = SUPPLY.map((s, i) => s * price[i]);
    const whole = value.reduce((s, v) => s + v, 0);
    const w = value.map((v) => v / whole);
    const ret = cov.map((row, i) => row.map((v, j) => v / price[i] / price[j]));
    const mean = pay.map((x, i) => 100 * (x / price[i] - 1));
    out.push({ price: [...price], demand, beta: betas(ret, w), mean, market: dot(w, mean) });
    price = price.map((p, i) => p + 0.15 * g * cov[i][i] * (demand[i] - SUPPLY[i]));
  }
  return out;
}

/** Standard error of an alpha a year, from monthly data. The ratio of the market is per year. */
export const alphaError = (own: number, years: number, marketRatio = 5 / 16) => (own / Math.sqrt(years)) * Math.sqrt(1 + (marketRatio * marketRatio) / 12);

/** Two shocks move the made-up economy: listed firms (X) and everything else (Y), in % a year.
 *  The market that people hold is half of each. */
export const SHOCKS = { x: 16, y: 12 };
export const MARKET_EXCESS = (AVERSION * (0.25 * SHOCKS.x ** 2 + 0.25 * SHOCKS.y ** 2)) / 100;
export const MARKET_VOL = Math.sqrt(0.25 * SHOCKS.x ** 2 + 0.25 * SHOCKS.y ** 2);
/** Average above cash of a fund with exposures a and b, if the theory holds for that market. */
export const fairFor = (a: number, b: number) => (AVERSION * (0.5 * a * SHOCKS.x ** 2 + 0.5 * b * SHOCKS.y ** 2)) / 100;
/** Alpha that a perfect measurement against X alone would find. */
export const alphaAgainstX = (a: number, b: number) => fairFor(a, b) - a * fairFor(1, 0);
