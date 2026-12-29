import type { Fact } from "@/lib/lesson-types";
import { normCdf } from "@/lib/quant/normal";
import { createRng } from "@/lib/quant/rng";
import { averageVariance, diaryWeight, emptyAtSomePoint, halfOfWeight, pushOnW, wrongWorld } from "./maths";

/** Signature fact, simulated: the weights average 1, and B + theta t has the moments of a Brownian motion under them. */
const signature = (() => {
  const rng = createRng(1);
  const [theta, n] = [0.8, 200_000];
  let [one, first, second, link] = [0, 0, 0, 0];
  for (let i = 0; i < n; i++) {
    const half = Math.SQRT1_2 * rng.normal();
    const B = half + Math.SQRT1_2 * rng.normal();
    const L = Math.exp(-theta * B - (theta * theta) / 2);
    const [x, y] = [half + theta / 2, B + theta];
    one += L / n;
    first += (L * y) / n;
    second += (L * y * y) / n;
    link += (L * x * (y - x)) / n;
  }
  return { one, first, second, link };
})();

/** E exp(1/2 int_0^T B^2 dt), from the sum over the frequencies of a Brownian path. It is 1/sqrt(cos T) for T < pi/2. */
const novikov = (T: number) => {
  let log = 0;
  for (let k = 1; k < 400_000; k++) log -= 0.5 * Math.log(1 - (T / ((k - 0.5) * Math.PI)) ** 2);
  return Math.exp(log);
};

/** A guarantee that pays what the share falls short of 100, in today's money. */
const guarantee = (years: number) => 100 * (2 * normCdf((0.2 * Math.sqrt(years)) / 2) - 1);
/** Standard error of its price from n paths, by integration over the luck. */
const error = (years: number, weighted: boolean, n = 10_000) => {
  const [sigma, theta, root] = [0.2, 0.35, Math.sqrt(years)];
  let [a, b] = [0, 0];
  for (let z = -10; z < 10; z += 0.002) {
    const density = Math.exp((-z * z) / 2) / Math.sqrt(2 * Math.PI) * 0.002;
    const drift = weighted ? theta : 0;
    const L = weighted ? Math.exp(-theta * root * z - (theta * theta * years) / 2) : 1;
    const x = L * Math.max(100 - 100 * Math.exp(sigma * (root * z + drift * years) - (sigma * sigma * years) / 2), 0);
    a += x * density;
    b += x * x * density;
  }
  return Math.sqrt((b - a * a) / n);
};
/** Years until 95 of 100 decisions are right, by halving. */
const yearsToTell = (theta: number) => {
  let [low, high] = [1, 1000];
  for (let i = 0; i < 60; i++) {
    const middle = (low + high) / 2;
    if (wrongWorld(theta, middle) > 0.05) low = middle;
    else high = middle;
  }
  return low;
};
/** Average of 4 exp(push t) over one year, by adding up. */
const overTheYear = (push: number) => {
  let sum = 0;
  for (let i = 0; i < 1000; i++) sum += (4 * Math.exp((push * (i + 0.5)) / 1000)) / 1000;
  return sum;
};
const theta1 = (0.09 - 0.04) / 0.25;

export const facts: Fact[] = [
  ["guess: paths-never-move", 1000 * halfOfWeight(1), 1000 * (1 - normCdf(1)), 1e-9],
  ["guess: two-worlds-part", yearsToTell(0.35), ((2 * 1.6448536) / 0.35) ** 2, 0.001],
  ["guess: variance-counted-twice", overTheYear(0.7 * 0.35), 100 * averageVariance(1, -0.7, 0.35, 0), 0.0001],
  ["signature: average weight", signature.one, 1, 0.01],
  ["signature: mean of B + theta under Q", signature.first, 0, 0.012],
  ["signature: variance of B + theta under Q", signature.second, 1, 0.02],
  ["signature: the two halves are unrelated under Q", signature.link, 0, 0.01],
  ["half of the weight for theta = 2", 1000 * halfOfWeight(2), 23, 0.3],
  ["worlds: wrong after ten years", 100 * wrongWorld(0.35, 10), 29, 0.1],
  ["worlds: wrong after 88 years", 100 * wrongWorld(0.35, 88.344), 5, 0.01],
  ["worlds: years for theta = 1", (2 * 1.6448536) ** 2, 10.8, 0.05],
  ["jars: volunteers run empty", 100 * emptyAtSomePoint(0.6), 10.2, 0.05],
  ["jars: everybody else runs empty", 100 * emptyAtSomePoint(0.5), 26.7, 0.05],
  ["jars: weight of a good week", 0.5 / 0.6, 0.833, 0.0005],
  ["jars: weight of a bad week", 0.5 / 0.4, 1.25, 1e-12],
  ["jars: 8 good and 4 bad", diaryWeight(8, 4), 0.57, 0.005],
  ["jars: 4 good and 8 bad", diaryWeight(4, 8), 2.87, 0.005],
  ["jars: average weight of a week", 0.6 * (0.5 / 0.6) + 0.4 * 1.25, 1, 1e-12],
  ["share: theta", (0.12 - 0.05) / 0.2, 0.35, 1e-12],
  ["variance under Q, both risks", 100 * averageVariance(1, -0.7, 0.35, -0.4), 5.28, 0.005],
  ["the same as a volatility", 100 * Math.sqrt(averageVariance(1, -0.7, 0.35, -0.4)), 23, 0.05],
  ["share risk only, as a volatility", 100 * Math.sqrt(averageVariance(1, -0.7, 0.35, 0)), 21.3, 0.05],
  ["push on the volatility noise", pushOnW(-0.7, 0.35, -0.4), 0.531, 0.0005],
  ["no gap for this lambda", pushOnW(-0.7, 0.35, (0.7 * 0.35) / Math.sqrt(1 - 0.49)), 0, 1e-12],
  ["and it is", (0.7 * 0.35) / Math.sqrt(0.51), 0.343, 0.0005],
  ["cut of the position", 100 * (1 - 20 / 23), 13, 0.05],
  ["Novikov's average for theta = B, one year", novikov(1), 1 / Math.sqrt(Math.cos(1)), 1e-5],
  ["and its value", novikov(1), 1.36, 0.001],
  ["Novikov's limit in years", Math.PI / 2, 1.57, 0.001],
  ["guarantee: price", guarantee(30), 41.6, 0.05],
  ["guarantee: error with weighted paths", error(30, true), 5.6, 0.05],
  ["guarantee: error with paths under Q", error(30, false), 0.34, 0.005],
  ["guarantee: useful paths", 10_000 * Math.exp(-(0.35 ** 2) * 30), 253, 0.5],
  ["problem 1: theta", theta1, 0.2, 1e-12],
  ["problem 1: weight of a bad year", Math.exp(theta1 * 1.5 - theta1 ** 2 / 2), 1.32, 0.005],
  ["problem 1: weight of a good year", Math.exp(-theta1 * 1.5 - theta1 ** 2 / 2), 0.73, 0.005],
  ["problem 2: weights per week", 0.5 / 0.55 + 0.5 / 0.45, 0.909 + 1.111, 0.0005],
  ["problem 2: a diary with 7 good and 5 bad", diaryWeight(7, 5, 0.55), 0.87, 0.005],
  ["problem 3: B squared under Q", (1 - Math.exp(-4)) / 2, 0.491, 0.0005],
];
