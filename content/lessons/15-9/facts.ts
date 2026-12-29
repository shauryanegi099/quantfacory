import type { Fact } from "@/lib/lesson-types";
import { heston76 } from "@/lib/quant/heston";
import { errorOf, errorOfPull, EXPIRIES, FEE, halfway, missAt, quantile, RATE, refits, slope, solve3, stiffness, total, TRUTH, vol } from "./maths";

const many = refits(1, 1500, EXPIRIES, 0.2);
const pulls = many.map((p) => p[1]);
/** Typical error of the fitted volatility until T, in points. */
const errorAt = (T: number) => {
  const a = slope(T, TRUTH);
  const x = solve3(stiffness(EXPIRIES, EXPIRIES.map((t) => errorOf(t, 0.2))), a);
  return (100 * Math.sqrt(a.reduce((sum, v, i) => sum + v * x[i], 0))) / (2 * Math.sqrt(total(T, TRUTH) * T));
};

/** Largest price gap at three months between the real set and a twin, for nine strikes. */
const gap = (months: number[], v0: number, kappa: number, theta: number, volOfVol: number, rho: number) => {
  let worst = 0;
  for (const m of months)
    for (let i = 0; i < 9; i++) {
      const T = m / 12;
      const K = 100 * Math.exp((-2.2 + (3.4 * i) / 8) * 0.2 * Math.sqrt(T));
      const real = heston76(100, K, T, 1, "put", { v0: 0.0225, kappa: 2, theta: 0.0484, volOfVol: 0.6, rho: -0.7 });
      worst = Math.max(worst, Math.abs(real - heston76(100, K, T, 1, "put", { v0, kappa, theta, volOfVol, rho })));
    }
  return worst;
};

/** Total variance of problem 1. */
const two = (pull: number, difference: number, T: number) => total(T, [0.0225, pull, 0.0225 + difference]);
/** The remembered fit of problem 3, by hand. */
const remembered = (() => {
  const [a, b, d] = [3 / 25 + 0.01, 9 / 25, 27.5 / 25];
  const [y1, y2] = [540 / 25 + 0.6, (2.5 * 165 + 3 * 180 + 3.5 * 195) / 25];
  const det = a * d - b * b;
  return [(d * y1 - b * y2) / det, (a * y2 - b * y1) / det];
})();

export const facts: Fact[] = [
  ["guess: line-on-a-pivot", missAt(0, 0.5, 5), 21, 0.5],
  ["guess: valley-of-good-fits", quantile(pulls, 0.95), 4, 0.2],
  ["guess: fit-with-a-memory", halfway(0.3), 8, 0.5],
  ["fee with errors of 2.5", missAt(0, 0.5, 2.5), 11, 0.5],
  ["fee with jobs far apart", missAt(0, 2.5, 5), 5, 0.2],
  ["job of 3 hours", missAt(3, 0.5, 5), 2.9, 0.05],
  ["job of 8 hours", missAt(8, 0.5, 5), 35.5, 0.05],
  ["list A at 8 hours", FEE + 8 * RATE, 380, 1e-9],
  ["list B at 8 hours", 90 + 8 * 30, 330, 1e-9],
  ["list A for a quarter of an hour", FEE + RATE / 4, 70, 1e-9],
  ["list B for a quarter of an hour", 90 + 30 / 4, 97.5, 1e-9],
  ["fitted price of an hour from 163, 179, 198", 198 - 163, 35, 1e-9],
  ["fitted fee", (163 + 179 + 198) / 3 - 3 * 35, 75, 1e-9],
  ["fits with a pull below 0.2, %", (100 * pulls.filter((k) => k < 0.2).length) / pulls.length, 2, 0.7],
  ["typical error of the pull", errorOfPull(EXPIRIES, 0.2), 1.02, 0.005],
  ["difference of two days", Math.SQRT2 * errorOfPull(EXPIRIES, 0.2), 1.4, 0.05],
  ["with half the errors", errorOfPull(EXPIRIES, 0.1), 0.51, 0.005],
  ["with a quote at 2 years", errorOfPull([...EXPIRIES, 2], 0.2), 0.43, 0.005],
  ["with a quote at 5 years", errorOfPull([...EXPIRIES, 5], 0.2), 0.26, 0.005],
  ["with a memory of 0.5", errorOfPull(EXPIRIES, 0.2, 4), 0.45, 0.01],
  ["volatility for six months", vol(0.5, TRUTH), 17.9, 0.05],
  ["its typical error", errorAt(0.5), 0.13, 0.01],
  ["fits at six months, low", quantile(many.map((p) => vol(0.5, p)), 0.05), 17.7, 0.05],
  ["fits at six months, high", quantile(many.map((p) => vol(0.5, p)), 0.95), 18.1, 0.05],
  ["fits at three years, low", quantile(many.map((p) => vol(3, p)), 0.05), 20, 0.2],
  ["true volatility for three years", vol(3, TRUTH), 21, 0.05],
  ["half of the jump with changes of 1", halfway(1), 1, 1],
  ["twin with a pull of 0.5, three months", gap([3], 0.0147718, 0.5, 0.235952, 0.581584, -0.715706), 0.0009, 0.0002],
  ["twin with a pull of 4, three months", gap([3], 0.0363615, 4, 0.0136231, 0.62878, -0.681118), 0.0011, 0.0002],
  ["twin with a pull of 4, up to six months", gap([1, 3, 6], 0.0224925, 4, 0.0388303, 0.746662, -0.702438), 0.033, 0.001],
  ["twin with a pull of 4, up to a year", gap([1, 3, 6, 12], 0.0219041, 4, 0.0412471, 0.83094, -0.702353), 0.073, 0.001],
  ["error of an average miss over 60 days, points", 0.2 / Math.sqrt(60), 0.026, 0.0005],
  ["five of them", 5 * 0.2 / Math.sqrt(60), 0.13, 0.001],
  ["problem 1, one month, pull 1", 100 * Math.sqrt(12 * two(1, 0.05, 1 / 12)), 15.66, 0.005],
  ["problem 1, one month, pull 4", 100 * Math.sqrt(12 * two(4, 0.0125, 1 / 12)), 15.61, 0.005],
  ["problem 1, one year, pull 1", 100 * Math.sqrt(two(1, 0.05, 1)), 20.2, 0.05],
  ["problem 1, one year, pull 4", 100 * Math.sqrt(two(4, 0.0125, 1)), 17.9, 0.05],
  ["problem 2, soft direction", 1 / Math.sqrt(0.25), 2, 1e-9],
  ["problem 2, soft with penalty", 1 / Math.sqrt(4.25), 0.49, 0.005],
  ["problem 2, stiff with penalty", 1 / Math.sqrt(104), 0.098, 0.0005],
  ["problem 3, fee", remembered[0], 65.37, 0.005],
  ["problem 3, price of an hour", remembered[1], 38.06, 0.005],
  ["problem 5, size of the weights", Math.hypot(1 / 3 - 5, 1 / 3, 1 / 3 + 5), 7.1, 0.05],
];
