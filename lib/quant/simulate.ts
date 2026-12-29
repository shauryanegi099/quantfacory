/** Simulations used by lessons and tests. */
import { greeks, blackScholes, type Contract } from "./options";
import { createRng } from "./rng";
import { mean, std } from "./stats";

export interface MonteCarloResult {
  price: number;
  /** standard deviation of one discounted payoff */
  payoffSd: number;
  standardError: number;
}

/** Call price as the average of simulated discounted payoffs under Q. */
export function monteCarloCall({ S, K, T, r, sigma, q = 0 }: Contract, paths: number, seed: number): MonteCarloResult {
  const rng = createRng(seed);
  const drift = (r - q - 0.5 * sigma * sigma) * T;
  const vol = sigma * Math.sqrt(T);
  const D = Math.exp(-r * T);
  let sum = 0;
  let sumSq = 0;
  for (let i = 0; i < paths; i++) {
    const x = D * Math.max(S * Math.exp(drift + vol * rng.normal()) - K, 0);
    sum += x;
    sumSq += x * x;
  }
  const price = sum / paths;
  const payoffSd = Math.sqrt((sumSq - paths * price * price) / (paths - 1));
  return { price, payoffSd, standardError: payoffSd / Math.sqrt(paths) };
}

/** Discounted profit from selling a call at its Black-Scholes price and delta-hedging it at equal intervals. */
export function hedgingErrors(c: Contract, rebalances: number, runs: number, seed: number, realDrift = c.r) {
  const rng = createRng(seed);
  const { S, K, T, r, sigma } = c;
  const dt = T / rebalances;
  const out = new Float64Array(runs);
  const premium = blackScholes(c);
  for (let i = 0; i < runs; i++) {
    let s = S;
    let delta = greeks(c).delta;
    let cash = premium - delta * s;
    for (let j = 1; j <= rebalances; j++) {
      s *= Math.exp((realDrift - 0.5 * sigma * sigma) * dt + sigma * Math.sqrt(dt) * rng.normal());
      cash *= Math.exp(r * dt);
      if (j < rebalances) {
        const next = greeks({ ...c, S: s, T: T - j * dt }).delta;
        cash -= (next - delta) * s;
        delta = next;
      }
    }
    out[i] = Math.exp(-r * T) * (cash + delta * s - Math.max(s - K, 0));
  }
  return { mean: mean(out), sd: std(out) };
}
