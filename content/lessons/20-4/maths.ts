/** Rows 0, 1, … n − 1. The label of row i adds up the returns of the days i + 1 to i + h. */
export type Scheme = "blocks" | "shuffled" | "purged" | "embargo" | "walk";

/** May row i train a model that is tested on the rows first … last? */
export const clean = (i: number, first: number, last: number, h: number, embargo = 0) => i <= first - h || i >= last + h + embargo;

/** Days that the labels of two rows share. */
export const shared = (i: number, j: number, h: number) => Math.max(0, h - Math.abs(i - j));

/** Score of the average of the two labels d rows before and after, for independent returns. */
export function copyScore(d: number, h: number): number {
  const link = (k: number) => Math.max(0, 1 - k / h);
  return 2 * link(d) - (1 + link(2 * d)) / 2;
}

/** Correlation of the labels of two rows that are d rows apart, if each return keeps the share phi of the last one. */
export function labelLink(d: number, h: number, phi: number): number {
  const at = (lag: number) => {
    let sum = 0;
    for (let k = -(h - 1); k < h; k++) sum += (h - Math.abs(k)) * (lag + k === 0 ? 1 : phi ** Math.abs(lag + k));
    return sum;
  };
  return at(d) / at(0);
}
