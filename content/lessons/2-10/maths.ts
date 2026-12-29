/** The claim on a price that moves up or down by 1 each day, starting at 100. */
export const LAST = 20;
export const pays = (kind: string, price: number, strike: number) => (kind === "ticket" ? (price > strike ? 10 : 0) : Math.max(price - strike, 0));

/** Fair price for every day k and every number of ups j: the average of the two prices one day later. */
export function fairPrices(kind: string, strike: number): Float64Array[] {
  const table: Float64Array[] = Array.from({ length: LAST + 1 }, (_, k) => new Float64Array(k + 1));
  for (let j = 0; j <= LAST; j++) table[LAST][j] = pays(kind, 100 + 2 * j - LAST, strike);
  for (let k = LAST - 1; k >= 0; k--) for (let j = 0; j <= k; j++) table[k][j] = (table[k + 1][j] + table[k + 1][j + 1]) / 2;
  return table;
}

/** What a day's move earns on average if the rule has already seen it, as one of n days in the signal. */
export const peekGain = (n: number) => Math.sqrt(2 / Math.PI) / Math.sqrt(n);
