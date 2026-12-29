import { normCdf, normPdf } from "@/lib/quant/normal";

/** A fire burns n^power with a chance of 1/n. The average is n^(power − 1). */
export const averageBurnt = (n: number, power: number) => n ** (power - 1);
/** Average of the largest of the first n amounts, when one number between 0 and 1 decides all of them. */
export function lidAverage(n: number, power: number) {
  let sum = 0;
  for (let k = 1; k <= n; k++) sum += (k ** power - (k - 1) ** power) / k;
  return sum;
}

/** The share and the bet of this lesson: pays 1 if the price ends above the strike. */
export const BET = { S: 100, K: 100, r: 0.05, sigma: 0.2, T: 1 };
/** Q-chance that a price that starts at s ends above k. */
export const endsAbove = (s: number, k = BET.K, sigma = BET.sigma, T = BET.T) => normCdf((Math.log(s / k) + (BET.r - sigma ** 2 / 2) * T) / (sigma * Math.sqrt(T)));
/** Chance that starting h higher changes the payout. */
export const reacts = (h: number) => endsAbove(BET.S + h) - endsAbove(BET.S);
/** Exact slope of the price of the bet: how many shares hedge it. */
export function betSlope(s = BET.S, sigma = BET.sigma, T = BET.T) {
  const spread = sigma * Math.sqrt(T);
  return (Math.exp(-BET.r * T) * normPdf((Math.log(s / BET.K) + (BET.r - sigma ** 2 / 2) * T) / spread)) / (s * spread);
}
/** Exact slope of the price of the call with the same strike. */
export const callSlope = () => normCdf((BET.r + BET.sigma ** 2 / 2) * Math.sqrt(BET.T) / BET.sigma);
