/** Binomial trees. */
import { blackScholes, type Contract } from "./options";

interface TreeOptions {
  steps: number;
  american?: boolean;
  /** Replace the last step by the Black-Scholes formula, which removes the zig-zag in the error. */
  smooth?: boolean;
}

export function crrTree(c: Contract, { steps, american = false, smooth = false }: TreeOptions): number {
  const { S, K, T, r, sigma, q = 0, kind = "call" } = c;
  const dt = T / steps;
  const u = Math.exp(sigma * Math.sqrt(dt));
  const p = (Math.exp((r - q) * dt) - 1 / u) / (u - 1 / u);
  const disc = Math.exp(-r * dt);
  const sign = kind === "call" ? 1 : -1;
  const payoff = (s: number) => Math.max(sign * (s - K), 0);
  const last = smooth ? steps - 1 : steps;
  const v = new Float64Array(last + 1);
  for (let j = 0; j <= last; j++) {
    const s = S * u ** (2 * j - last);
    v[j] = smooth ? blackScholes({ ...c, S: s, T: dt }) : payoff(s);
    if (american && smooth) v[j] = Math.max(v[j], payoff(s));
  }
  for (let i = last - 1; i >= 0; i--) {
    for (let j = 0; j <= i; j++) {
      v[j] = disc * (p * v[j + 1] + (1 - p) * v[j]);
      if (american) v[j] = Math.max(v[j], payoff(S * u ** (2 * j - i)));
    }
  }
  return v[0];
}

/** American price: smoothed trees at two sizes, extrapolated (Broadie and Detemple's BBSR). */
export function american(c: Contract, steps = 1000): number {
  const fine = crrTree(c, { steps, american: true, smooth: true });
  const coarse = crrTree(c, { steps: steps / 2, american: true, smooth: true });
  return 2 * fine - coarse;
}
