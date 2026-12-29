/** The city: taxis are numbered 1 to CITY. */
export const CITY = 500;

export const RULES: Record<string, { name: string; from: (max: number, mean: number, n: number) => number; mean: (n: number) => number; sd: (n: number) => number }> = {
  max: {
    name: "The largest number",
    from: (max) => max,
    mean: (n) => (n * (CITY + 1)) / (n + 1),
    sd: (n) => sdOfMax(n),
  },
  mean: {
    name: "Twice the average, minus 1",
    from: (_, mean) => 2 * mean - 1,
    mean: () => CITY,
    sd: (n) => 2 * Math.sqrt(((CITY + 1) * (CITY - n)) / (12 * n)),
  },
  scaled: {
    name: "The largest, scaled up",
    from: (max, _, n) => max * (1 + 1 / n) - 1,
    mean: () => CITY,
    sd: (n) => (1 + 1 / n) * sdOfMax(n),
  },
};

/** Spread of the largest of n different numbers from 1 to CITY. */
function sdOfMax(n: number): number {
  return Math.sqrt((n * (CITY - n) * (CITY + 1)) / ((n + 1) ** 2 * (n + 2)));
}

/** Errors, in the same units as mu, when only a share c of a measured average is believed. */
export function shrunk(c: number, mu: number, se: number): { bias: number; spread: number; error: number } {
  const bias = (c - 1) * mu;
  const spread = c * se;
  return { bias, spread, error: Math.hypot(bias, spread) };
}

/** The share that makes the total error smallest. */
export const bestShare = (mu: number, se: number) => mu ** 2 / (mu ** 2 + se ** 2);
