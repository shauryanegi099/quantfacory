/** Average of 100 after n weeks if its growth rate is +s or -s each week, and it grows all the time. */
export const pondAverage = (s: number, n: number) => 100 * Math.cosh(s) ** n;

/** Middle result of 100 staked in full in each of n rounds (n even) that win or lose the share s. */
export const middleStake = (s: number, n: number) => 100 * (1 - s * s) ** (n / 2);

/** How far the midpoint reading of dX = sigma X dB ends above Itô's at time t, in per cent. */
export const gapInPercent = (sigma: number, t = 1) => 100 * (Math.exp((sigma * sigma * t) / 2) - 1);

/** Exact average after one year, from 100, of the two schemes for dS = mu S dt + sigma S dB with n steps. */
export const eulerAverage = (mu: number, n: number) => 100 * (1 + mu / n) ** n;
export const heunAverage = (mu: number, sigma: number, n: number) => 100 * (1 + mu / n + ((mu / n) ** 2 + (sigma * sigma) / n) / 2) ** n;
