/** Probabilities of k successes in n tries, from k = 0. Built outwards from the most likely count, so large n is safe. */
export function binomialPmf(n: number, p: number): Float64Array {
  const pmf = new Float64Array(n + 1);
  const mode = Math.min(n, Math.floor((n + 1) * p));
  pmf[mode] = 1;
  const odds = p / (1 - p);
  for (let k = mode; k < n && pmf[k] > 1e-18; k++) pmf[k + 1] = (pmf[k] * (n - k) * odds) / (k + 1);
  for (let k = mode; k > 0 && pmf[k] > 1e-18; k--) pmf[k - 1] = (pmf[k] * k) / ((n - k + 1) * odds);
  const total = pmf.reduce((s, v) => s + v, 0);
  return pmf.map((v) => v / total);
}

/** Chance that the average cost per policy misses its mean by at least eps. */
export function missChance(n: number, p: number, claim: number, eps: number): number {
  const pmf = binomialPmf(n, p);
  let out = 0;
  for (let k = 0; k <= n; k++) if (Math.abs((claim * k) / n - claim * p) >= eps - 1e-9) out += pmf[k];
  return out;
}
