import type { Fact } from "@/lib/lesson-types";
import { blackScholes } from "@/lib/quant/options";
import { createRng } from "@/lib/quant/rng";
import { mean, std, variance } from "@/lib/quant/stats";
import { call, farPrice, FIVE, KNOWN, line, moments, over, pays, reach, saving, varianceAt, weight } from "./maths";

function correlation(x: ArrayLike<number>, y: ArrayLike<number>) {
  const [mx, my] = [mean(x), mean(y)];
  return Float64Array.from(x, (v, i) => (v - mx) * (y[i] - my)).reduce((a, b) => a + b, 0) / (x.length - 1) / (std(x) * std(y));
}
const rng = createRng(152);
const z = Float64Array.from({ length: 400_000 }, () => rng.normal());
/** Savings of the moved bell from its second moment on a grid: a second way beside the formula in maths.ts. */
const second = (K: number, shift: number) => over((v) => call(K, v) ** 2 * weight(v, shift)) - over((v) => call(K, v)) ** 2;
const onGrid = (K: number, shift: number) => second(K, 0) / second(K, shift);
/** Where payoff times density is largest. */
const peak = (K: number) => {
  let [at, top] = [0, 0];
  for (let v = 0; v < 5; v += 0.001) {
    const f = call(K, v) * Math.exp((-v * v) / 2);
    if (f > top) [at, top] = [v, f];
  }
  return at;
};
const farm = line(FIVE.sheep, FIVE.wool);
const link = correlation(FIVE.sheep, FIVE.wool);
const share = z.map((v) => Math.exp(-0.05) * 100 * Math.exp(0.03 + 0.2 * v));
const paid = z.map((v) => call(100, v));
const rho = correlation(share, paid);
const best = (() => {
  let [at, top] = [0, 0];
  for (let s = 0; s < 5; s += 0.01) if (saving(160, s) > top) [at, top] = [s, saving(160, s)];
  return at;
})();

export const facts: Fact[] = [
  ["guess: wool-from-sheep", farm.my - farm.slope * (farm.mx - KNOWN), 180, 1e-9],
  ["guess: send-the-paths", onGrid(160, reach(160)), 101, 0.5],
  ["farms: average sheep", farm.mx, 70, 1e-9],
  ["farms: average wool", farm.my, 210, 1e-9],
  ["farms: slope", farm.slope, 3, 1e-9],
  ["farms: correlation", link, 0.995, 0.0005],
  ["farms: spread left at a correlation of 0.98", Math.sqrt(1 - 0.98 ** 2), 0.2, 0.002],
  ["farms: spread left at a correlation of 0.5", Math.sqrt(1 - 0.25), 0.87, 0.005],
  ["mirror: work, call 80", 2 * variance(z.map((v) => (pays("call80", v) + pays("call80", -v)) / 2)) / variance(z.map((v) => pays("call80", v))), 0.12, 0.006],
  ["mirror: work, straddle", 1 + moments("straddle").rho, 1.64, 0.006],
  ["mirror: work, call 100", 1 + moments("call100").rho, 0.5, 0.002],
  ["mirror: work, call 160", 1 + moments("call160").rho, 0.99, 0.004],
  ["price at strike 160", farPrice(160), blackScholes({ S: 100, K: 160, r: 0.05, sigma: 0.2, T: 1 }), 1e-8],
  ["price at strike 160, said", farPrice(160), 0.159, 0.0001],
  ["paths that pay at strike 160, in percent", (100 * z.filter((v) => v > reach(160)).length) / z.length, 1.4, 0.06],
  ["hits: half against 1.4%", 0.5 / 0.0139, 36, 0.05],
  ["millions of paths for 1% at strike 160", ((1.96 * Math.sqrt(varianceAt(160, 0))) / (0.01 * farPrice(160))) ** 2 / 1e6, 5.3, 0.03],
  ["the same with the moved bell, in thousands", ((1.96 * Math.sqrt(varianceAt(160, 2.2))) / (0.01 * farPrice(160))) ** 2 / 1e3, 52, 0.6],
  ["weight at 2.2", weight(2.2, 2.2), 0.089, 0.0005],
  ["shift 5 against shift 2.2", saving(160, 2.2) / saving(160, 5), 21.5, 0.1],
  ["best shift at strike 160", best, 2.75, 0.02],
  ["saving at the best shift", onGrid(160, 2.75), 138, 0.5],
  ["peak of payoff times density, strike 160", peak(160), 2.6, 0.01],
  ["saving there", saving(160, peak(160)), 134, 0.6],
  ["peak, strike 100", peak(100), 0.98, 0.01],
  ["saving there, strike 100", saving(100, peak(100)), 8.7, 0.05],
  ["middle at the strike, strike 100", 1 / saving(100, reach(100)), 1.45, 0.01],
  ["call 100 with a shift of 3", 1 / onGrid(100, 3), 5.1, 0.05],
  ["correlation of the share and the call at 100", rho, 0.92, 0.006],
  ["what the share saves", 1 / (1 - rho * rho), 6.9, 0.15],
  ["table: 0.5", 1 / (1 - 0.5 ** 2), 1.33, 0.005],
  ["table: 0.9", 1 / (1 - 0.9 ** 2), 5.3, 0.05],
  ["table: 0.99", 1 / (1 - 0.99 ** 2), 50, 0.3],
  ["table: 0.9996", 1 / (1 - 0.9996 ** 2) / 1000, 1.25, 0.001],
  ["Asian desk: paths with the geometric control", 713_598 / 1300, 550, 1.5],
  ["highest scale with infinite variance", 1 / Math.SQRT2, 0.707, 0.0005],
  ["problem 1: corrected price", 6.4 - 0.5 * (103 - 100), 4.9, 1e-9],
  ["problem 1: share of paths", 1 - 0.8 ** 2, 0.36, 1e-9],
  ["problem 2: standard error of the pairs", Math.sqrt((16 * (1 - 0.6)) / 2 / 5000), 0.0253, 0.00005],
  ["problem 2: independent", Math.sqrt(16 / 10_000), 0.04, 1e-9],
  ["problem 2: saving", 1 / (1 - 0.6), 2.5, 1e-9],
];
