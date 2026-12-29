import { black76, impliedVol76 } from "@/lib/quant/options";
import { createRng, type Rng } from "@/lib/quant/rng";

/** The lower triangle L with LLᵀ = the covariances of n moves of a fractional Brownian motion. */
function root(n: number, H: number) {
  const c = Array.from({ length: n }, (_, j) => ((j + 1) ** (2 * H) + Math.abs(j - 1) ** (2 * H) - 2 * j ** (2 * H)) / 2);
  const L = Array.from({ length: n }, () => new Float64Array(n));
  for (let i = 0; i < n; i++)
    for (let j = 0; j <= i; j++) {
      let s = c[i - j];
      for (let k = 0; k < j; k++) s -= L[i][k] * L[j][k];
      L[i][j] = i === j ? Math.sqrt(s) : s / L[j][j];
    }
  return L;
}
const roots = new Map<string, Float64Array[]>();
/** A path of n moves; the first value is 0. */
export function roughPath(n: number, H: number, rng: Rng) {
  const key = `${n} ${H}`;
  if (!roots.has(key)) roots.set(key, root(n, H));
  const L = roots.get(key)!;
  const z = Float64Array.from({ length: n }, () => rng.normal());
  const path = new Float64Array(n + 1);
  for (let i = 0; i < n; i++) {
    let s = 0;
    for (let k = 0; k <= i; k++) s += L[i][k] * z[k];
    path[i + 1] = path[i] + s;
  }
  return path;
}

export const SPANS = [1, 2, 4, 8, 16, 32];
export const meanSquares = (x: ArrayLike<number>, spans = SPANS) =>
  spans.map((d) => {
    let s = 0;
    for (let i = d; i < x.length; i++) s += (x[i] - x[i - d]) ** 2;
    return s / (x.length - d);
  });
/** Half the slope of log mean squares against log span. */
export function exponent(squares: number[], spans = SPANS) {
  const a = spans.map(Math.log);
  const b = squares.map(Math.log);
  const [ma, mb] = [a, b].map((v) => v.reduce((s, x) => s + x, 0) / v.length);
  return a.reduce((s, x, i) => s + (x - ma) * (b[i] - mb), 0) / a.reduce((s, x) => s + (x - ma) ** 2, 0) / 2;
}
/** Mean squared move of log volatility that is measured from m returns a day. */
export const measuredSquare = (nu: number, H: number, m: number) => (d: number) => nu * nu * d ** (2 * H) + 1 / m;

/** The two volatilities of the lesson: a random walk, and a rough path. */
export const TRUE = { walk: { H: 0.5, nu: 0.05 }, rough: { H: 0.14, nu: 0.3 } } as const;
export type Truth = keyof typeof TRUE;
export function measured(truth: Truth, m: number, n: number, seed: number) {
  const rng = createRng(seed);
  const { H, nu } = TRUE[truth];
  const real = roughPath(n, H, rng).map((x) => nu * x);
  const seen = real.map((x) => {
    let s = 0;
    for (let i = 0; i < m; i++) s += rng.normal() ** 2;
    return x + Math.log(s / m) / 2;
  });
  return { real, seen };
}

/* ---- the slope of the smile at the forward ---- */
export const factor = (H: number) => Math.sqrt(2 * H) / ((H + 0.5) * (H + 1.5));
export const slope = (H: number, nu: number, rho: number, T: number) => rho * nu * factor(H) * T ** (H - 0.5);
/** The strength for which every H has the slope −0.098 at one year with ρ = −0.7. */
export const strength = (H: number) => (0.3 * factor(0.1)) / factor(H);
/**
 * The same slope from simulated prices with a volatility of 20%, turned into implied volatilities.
 * Only the volatility is simulated: given its whole path, the price is log-normal, and the average over the rest is exact.
 */
export function simulatedSlope(H: number, rho: number, T: number, runs: number, seed: number, n = 40) {
  const rng = createRng(seed);
  const nu = strength(H);
  const dt = T / n;
  const w = Float64Array.from({ length: n }, (_, j) => (Math.sqrt(2 * H) * (((j + 1) * dt) ** (H + 0.5) - (j * dt) ** (H + 0.5))) / ((H + 0.5) * dt));
  const v = new Float64Array(n);
  for (let i = 1; i < n; i++) v[i] = v[i - 1] + w[i - 1] ** 2 * dt;
  const h = 0.25 * 0.2 * Math.sqrt(T);
  const [low, high] = [Math.exp(-h), Math.exp(h)];
  let [puts, calls, drift] = [0, 0, 0];
  const dW = new Float64Array(n);
  for (let r = 0; r < runs; r++) {
    for (let i = 0; i < n; i++) dW[i] = rng.normal() * Math.sqrt(dt);
    const sum = [0, 0]; // of σ dW, for the path and its mirror image
    const square = [0, 0];
    for (let i = 0; i < n; i++) {
      let W = 0;
      for (let j = 0; j < i; j++) W += w[i - 1 - j] * dW[j];
      for (const s of [0, 1]) {
        const sigma = 0.2 * Math.exp((s ? -nu : nu) * W - nu * nu * v[i]);
        sum[s] += (s ? -sigma : sigma) * dW[i];
        square[s] += sigma * sigma * dt;
      }
    }
    const all = dW.reduce((s, x) => s + x, 0);
    for (const s of [0, 1]) {
      // The same luck with a constant volatility: its average price is known, so only the difference is simulated.
      const F0 = Math.exp((s ? -0.2 : 0.2) * rho * all - rho * rho * 0.02 * T);
      const own0 = 0.2 * Math.sqrt(1 - rho * rho);
      const F = Math.exp(rho * sum[s] - (rho * rho * square[s]) / 2);
      const own = Math.sqrt(((1 - rho * rho) * square[s]) / T);
      puts += (black76(F, low, T, own, 1, "put") - black76(F0, low, T, own0, 1, "put")) / (2 * runs);
      calls += (black76(F, high, T, own, 1, "call") - black76(F0, high, T, own0, 1, "call")) / (2 * runs);
      drift += (F - F0) / (2 * runs);
    }
  }
  // The forward is exactly 1. What the paths miss of it is taken out of both prices (delta about ±0.4).
  calls += black76(1, high, T, 0.2, 1, "call") - 0.4 * drift;
  puts += black76(1, low, T, 0.2, 1, "put") + 0.4 * drift;
  return (impliedVol76(calls, 1, high, T, 1, "call") - impliedVol76(puts, 1, low, T, 1, "put")) / (2 * h);
}
