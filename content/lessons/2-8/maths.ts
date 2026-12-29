/** The stall by the sea. Profit per day in each state, and three ways to join the same two margins. */
export const UMBRELLAS = [100, 600] as const;
export const SUNSCREEN = [100, 500] as const;
/** joint[u][s]: u = 1 for a good umbrella day, s = 1 for a good sunscreen day. Each has 40% good umbrella days and 55% good sunscreen days. */
export const JOINT: Record<string, { name: string; joint: readonly [readonly [number, number], readonly [number, number]] }> = {
  opposite: { name: "opposite: rain or sun", joint: [[0.1, 0.5], [0.35, 0.05]] },
  unrelated: { name: "unrelated", joint: [[0.27, 0.33], [0.18, 0.22]] },
  together: { name: "together: busy or empty beach", joint: [[0.4, 0.2], [0.05, 0.35]] },
};

/** Average of any function of the two profits. */
export function average(link: string, f: (u: number, s: number) => number) {
  let sum = 0;
  for (const i of [0, 1]) for (const j of [0, 1]) sum += JOINT[link].joint[i][j] * f(UMBRELLAS[i], SUNSCREEN[j]);
  return sum;
}
/** Standard deviation of a function of the two profits. */
export const spread = (link: string, f: (u: number, s: number) => number) => Math.sqrt(average(link, (u, s) => f(u, s) ** 2) - average(link, f) ** 2);

/** Volatility of a portfolio with a share w in B and the rest in A. */
export const mix = (w: number, a: number, b: number, rho: number) => Math.sqrt(((1 - w) * a) ** 2 + (w * b) ** 2 + 2 * w * (1 - w) * rho * a * b);
