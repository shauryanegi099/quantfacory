/** The ice cream kiosk. Temperatures vary by 5 degrees, 12 portions for each degree, and 25 portions of other luck. */
export const KIOSK = { usual: 300, perDegree: 12, luck: 25, heat: 5, forecastError: 3, keep: 0.7 };
export type Column = "measured" | "forecast" | "yesterday" | "none";

/** How far the best order made from this column typically misses the sales, in portions. */
export function typicalMiss(column: Column): number {
  const { perDegree, luck, heat, forecastError, keep } = KIOSK;
  const open = { measured: 0, forecast: forecastError ** 2, yesterday: heat ** 2 * (1 - keep ** 2), none: heat ** 2 }[column];
  return Math.sqrt(perDegree ** 2 * open + luck ** 2);
}
/** Correlation of the column with the sales of the day. */
export const linkWithSales = (column: Column) => Math.sqrt(1 - typicalMiss(column) ** 2 / typicalMiss("none") ** 2);

/** Calm and wild days: chance, and the usual size of a move in %. */
export const CALM = { share: 0.9, move: 0.8 };
export const WILD = { share: 0.1, move: 3 };
/** Share of all squared gains that comes from wild days, if the spread of a day's gain grows like the move to this power. */
export function wildShare(power: number): number {
  const wild = WILD.share * WILD.move ** (2 * power);
  return wild / (wild + CALM.share * CALM.move ** (2 * power));
}

/** Average over spread of one day's gain, when a standardised signal has this correlation with the next return. */
export const dayRatio = (rho: number) => rho / Math.sqrt(1 + rho * rho);
export const yearRatio = (rho: number, shares = 1) => dayRatio(rho) * Math.sqrt(252 * shares);
