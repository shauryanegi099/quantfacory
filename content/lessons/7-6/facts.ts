import type { Fact } from "@/lib/lesson-types";
import { createRng } from "@/lib/quant/rng";
import { eulerAverage, gapInPercent, heunAverage, middleStake, pondAverage } from "./maths";

/** Average over all numbers of good weeks, with binomial weights. */
const overWeeks = (n: number, value: (good: number) => number) => {
  let [weight, sum] = [0.5 ** n, 0];
  for (let k = 0; k <= n; k++) {
    sum += weight * value(k);
    weight *= (n - k) / (k + 1);
  }
  return sum;
};
const lake = (s: number, drift = 0) => overWeeks(24, (k) => 100 * Math.exp(s * (2 * k - 24) + 24 * drift));
const stake = (s: number) => overWeeks(24, (k) => 100 * (1 + s) ** k * (1 - s) ** (24 - k));

/** Average factor of one Heun step for dS = mu S dt + sigma S dB, from a two-point noise with the right mean and variance. */
const heunStep = (mu: number, sigma: number, h: number) => {
  let sum = 0;
  for (const d of [-1, 1]) {
    const move = (x: number) => mu * x * h + sigma * x * d * Math.sqrt(h);
    const trial = 1 + move(1);
    sum += (1 + (move(1) + move(trial)) / 2) / 2;
  }
  return sum;
};

/** Steps and smooth noise on one path of 200,000 pieces: the smooth solution over the stepwise one. */
const onePath = (() => {
  const rng = createRng(76);
  const n = 200_000;
  let [x, b, itoCube, mid] = [1, 0, 0, 0];
  let timeB = 0;
  for (let i = 0; i < n; i++) {
    const d = rng.normal() / Math.sqrt(n);
    x *= 1 + 0.8 * d;
    itoCube += b * b * d;
    mid += ((b * b + (b + d) ** 2) / 2) * d;
    timeB += b / n;
    b += d;
  }
  return { ratio: Math.exp(0.8 * b) / x, gap: mid - itoCube, timeB, mid, cube: b ** 3 / 3 };
})();

/** Problem 6: drift of S when the volatility has its own, linked noise. Midpoint minus Itô for V S against B, simulated in small steps. */
const linked = (() => {
  const rng = createRng(6);
  const [n, rho, eta] = [400_000, -0.6, 0.5];
  const h = 1e-6;
  let sum = 0;
  for (let i = 0; i < n; i++) {
    const dB = Math.sqrt(h) * rng.normal();
    const dW = rho * dB + Math.sqrt(1 - rho * rho) * Math.sqrt(h) * rng.normal();
    const S = 1 + 0.2 * dB;
    const V = 0.2 * (1 + eta * dW);
    sum += (0.5 * (V * S - 0.2) * dB) / h / n;
  }
  return sum;
})();

export const facts: Fact[] = [
  ["guess: pond-and-stakes", lake(0.2), pondAverage(0.2, 24), 1e-6],
  ["guess: smooth-noise", 100 * (onePath.ratio - 1), gapInPercent(0.8), 0.8],
  ["guess: better-scheme", 100 * heunStep(0.03, 0.4, 1 / 12) ** 12 - 100 * Math.exp(0.03), heunAverage(0.03, 0.4, 12) - 100 * Math.exp(0.03), 1e-6],
  ["average factor of a week", (Math.exp(0.2) + Math.exp(-0.2)) / 2, 1.02, 0.0002],
  ["lake with swing 10%", lake(0.1), 113, 0.5],
  ["average stake", stake(0.2), 100, 1e-6],
  ["middle stake", 100 * 1.2 ** 12 * 0.8 ** 12, middleStake(0.2, 24), 1e-9],
  ["middle stake, rounded", middleStake(0.2, 24), 61, 0.5],
  ["middle stake, 10%", middleStake(0.1, 24), 89, 0.5],
  ["one good week", 100 * Math.exp(0.2), 122.1, 0.05],
  ["B squared: midpoint minus Ito", onePath.gap, onePath.timeB, 0.01],
  ["B squared: school rule", onePath.mid, onePath.cube, 0.001],
  ["average price, exact", 100 * Math.exp(0.03), 103.0, 0.05],
  ["average price, Heun", 100 * heunStep(0.03, 0.4, 1 / 250) ** 250, 111.6, 0.05],
  ["Euler with 250 steps", eulerAverage(0.03, 250), 103.05, 0.005],
  ["gap at 20%", heunAverage(0.03, 0.2, 250) - 100 * Math.exp(0.03), 2.1, 0.05],
  ["gap at 10%", heunAverage(0.03, 0.1, 250) - 100 * Math.exp(0.03), 0.52, 0.005],
  ["root of 21", Math.sqrt(252 / 12), 4.6, 0.05],
  ["problem 3: average", lake(0.2, -0.01), 126.7, 0.05],
  ["problem 3: middle", 100 * Math.exp(-0.24), 78.7, 0.05],
  ["problem 3: a week", Math.exp(-0.01) * Math.cosh(0.2), 1.0099, 0.0001],
  ["problem 6: drift", 100 * linked, -1, 0.15],
];
