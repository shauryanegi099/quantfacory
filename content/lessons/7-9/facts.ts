import type { Fact } from "@/lib/lesson-types";
import { normCdf } from "@/lib/quant/normal";
import { createRng } from "@/lib/quant/rng";
import { bet, holding, left, LEFT_HIGHEST, leftByJumps, leftByNoise, worth } from "./maths";

/** Copies the highest point of 40,000 paths with 250 trades. */
const highest = (() => {
  const rng = createRng(3);
  const [paths, n] = [40_000, 250];
  const h = 1 / n;
  let [sum, squares, held] = [0, 0, 0];
  for (let j = 0; j < paths; j++) {
    let [b, m, g] = [0, 0, 0];
    for (let i = 0; i < n; i++) {
      const H = holding("highest", b, m, 1 - i * h);
      const d = Math.sqrt(h) * rng.normal();
      m = Math.max(m, b + (d + Math.sqrt(d * d - 2 * h * Math.log(rng.uniform()))) / 2);
      b += d;
      g += H * d;
      held += (H * h) / paths;
    }
    const miss = m - Math.sqrt(2 / Math.PI) - g;
    sum += miss / paths;
    squares += (miss * miss) / paths;
  }
  return { left: Math.sqrt(squares - sum * sum) / Math.sqrt(1 - 2 / Math.PI), mean: sum, held };
})();

/** The best share left of W squared if only B is traded, by simulation. */
const noise = (() => {
  const rng = createRng(4);
  const [paths, n, rho] = [40_000, 200, 0.9];
  let squares = 0;
  for (let j = 0; j < paths; j++) {
    let [w, g] = [0, 0];
    for (let i = 0; i < n; i++) {
      const [x, y] = [rng.normal() / Math.sqrt(n), rng.normal() / Math.sqrt(n)];
      g += 2 * rho * w * x;
      w += rho * x + Math.sqrt(1 - rho * rho) * y;
    }
    squares += (w * w - 1 - g) ** 2 / paths;
  }
  return Math.sqrt(squares / 2);
})();

/** First bet of a series, by adding up all 128 courses of seven games: the average of prize times first result. */
const firstBet = (() => {
  let sum = 0;
  for (let k = 0; k < 128; k++) {
    let wins = 0;
    for (let i = 0; i < 7; i++) wins += (k >> i) & 1;
    sum += (wins >= 4 ? 100 : -100) * (k & 1 ? 1 : -1);
  }
  return sum / 128;
})();

const [S, r, sigma] = [100, 0.05, 0.2];
/** Discounted average of S squared over 100 under Q, by adding up over the bell. */
const power = (s: number) => {
  let sum = 0;
  for (let z = -10; z < 10; z += 0.001) sum += (Math.exp((-z * z) / 2) / Math.sqrt(2 * Math.PI)) * 0.001 * ((s * Math.exp(r - sigma ** 2 / 2 + sigma * z)) ** 2 / 100);
  return Math.exp(-r) * sum;
};

export const facts: Fact[] = [
  ["guess: bets-copy-a-series", firstBet, bet(4, 0, 0), 1e-9],
  ["guess: payoffs-climb-the-line", 100 * highest.left, 100 * LEFT_HIGHEST, 0.12],
  ["guess: one-asset-is-not-enough", 100 * noise, 100 * leftByNoise(0.9), 0.6],
  ["first bet", bet(4, 0, 0), 31.25, 1e-12],
  ["at 1 to 1", bet(4, 1, 1), 37.5, 1e-12],
  ["at 2 to 2", bet(4, 2, 2), 50, 1e-12],
  ["at 3 to 3", bet(4, 3, 3), 100, 1e-12],
  ["worth of 3 to 2", worth(4, 3, 2), 50, 1e-12],
  ["worth of 1 to 0", worth(4, 1, 0), 31.25, 1e-12],
  ["with rain, aim", 1.5 * 100, 150, 1e-12],
  ["the copy has no bias", highest.mean, 0, 0.001],
  ["average holding of the highest point", highest.held, 0.5, 0.03],
  ["highest point, 10,000 per unit: average", 10_000 * Math.sqrt(2 / Math.PI), 7979, 0.5],
  ["highest point, spread", 10_000 * Math.sqrt(1 - 2 / Math.PI), 6028, 0.5],
  ["two spreads", 20_000 * Math.sqrt(1 - 2 / Math.PI), 12_056, 0.5],
  ["what is left", 10_000 * Math.sqrt(1 - 2 / Math.PI) * LEFT_HIGHEST, 418, 0.5],
  ["two of these", 20_000 * Math.sqrt(1 - 2 / Math.PI) * LEFT_HIGHEST, 835, 0.5],
  ["above 0, 250 trades", 100 * left("above", 250), 20, 0.3],
  ["square, 250 trades", 100 * left("square", 250), 6.3, 0.05],
  ["holding of the two-valued payoff near the end", holding("above", 0, 0, 0.001), 12.6, 0.02],
  ["noise, 25 trades", 100 * leftByNoise(0.9, 25), 47, 0.2],
  ["jumps, 250 trades", 100 * leftByJumps(1, 0.7, 250), 33, 0.5],
  ["correlation 0.95", 100 * leftByNoise(0.95), 31, 0.3],
  ["volatility with correlation -0.7", 100 * leftByNoise(-0.7), 71, 0.5],
  ["brewery", 200_000 * leftByNoise(0.9), 87_178, 1],
  ["power claim: price", power(S), 109.42, 0.005],
  ["power claim: shares", (power(S + 0.01) - power(S - 0.01)) / 0.02, 2.188, 0.0005],
  ["power claim: money in shares", (S * (power(S + 0.01) - power(S - 0.01))) / 0.02, 218.83, 0.01],
  ["power claim: loan", (S * (power(S + 0.01) - power(S - 0.01))) / 0.02 - power(S), 109.42, 0.01],
  ["power claim: formula", 100 * Math.exp(r + sigma ** 2), 109.42, 0.005],
  ["half-way up a path below its maximum by one unit", 2 * normCdf(-1 / Math.sqrt(0.25)), 0.046, 0.0005],
  ["problem 1", (0.6 * worth(2, 1, 0) + 0) / 1, 30, 1e-12],
];
