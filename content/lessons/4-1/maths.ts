import { binomialPmf } from "@/lib/quant/binomial";

/** Chance that a fair walk is level again after 2m steps: C(2m, m) / 4^m, built up one factor at a time. */
export function level(m: number): number {
  let u = 1;
  for (let k = 1; k <= m; k++) u *= (2 * k - 1) / (2 * k);
  return u;
}

/** Average number of times a fair walk is level during the first 2m steps. */
export const expectedTies = (m: number) => (2 * m + 1) * level(m) - 1;

/** Average number of lead changes in n games (n even). A tie turns into a lead change half the time, if a game follows it. */
export const expectedChanges = (n: number) => 0.5 * expectedTies(n / 2 - 1);

/** Chance that a given player leads during 2k of 2m games. */
export const leadLaw = (m: number, k: number) => level(k) * level(m - k);

/** Chance that one of two equal players leads during at least `share` of 2m games. */
export function oneLeads(m: number, share: number): number {
  let sum = 0;
  for (let k = 0; k <= m; k++) if (k / m >= share - 1e-12) sum += 2 * leadLaw(m, k);
  return sum;
}

/** Limit of the share of time in the lead: density 1 / (pi sqrt(x (1 - x))). */
export const arcsine = (x: number) => 1 / (Math.PI * Math.sqrt(x * (1 - x)));

/** Chance that a player who wins each game with chance p is behind or level after n games. */
export function notAhead(n: number, p: number): number {
  const pmf = binomialPmf(n, p);
  let sum = 0;
  for (let w = 0; 2 * w <= n; w++) sum += pmf[w];
  return sum;
}

/** Variance of n steps of size 1 when each repeats the last one with chance r. */
export function linkedVariance(n: number, r: number): number {
  const c = 2 * r - 1;
  n = Math.round(n);
  return (n * (1 + c)) / (1 - c) - (2 * c * (1 - c ** n)) / (1 - c) ** 2;
}
