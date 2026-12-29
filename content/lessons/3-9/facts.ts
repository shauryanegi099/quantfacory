import type { Fact } from "@/lib/lesson-types";
import { createRng, mixSeed } from "@/lib/quant/rng";
import { mean } from "@/lib/quant/stats";
import { forecastError, halfLife, inflation, measured, memory, worth } from "./maths";

/** The same factor for any list of correlations at distance 1, 2, … */
const factor = (rho: number[], n: number) => 1 + 2 * rho.reduce((s, r, i) => s + (1 - (i + 1) / n) * r, 0);
const year = Math.sqrt(12 * 4 * factor([0.5], 12));
/** First autocorrelation of random walks of 250 days, averaged over 4,000 of them. */
const walk = mean(
  Array.from({ length: 4000 }, (_, r) => {
    const rng = createRng(mixSeed(9, r));
    let s = 0;
    const x = Float64Array.from({ length: 250 }, () => (s += rng.normal()));
    const [a, b] = [x.subarray(0, 249), x.subarray(1)];
    const [ma, mb] = [mean(a), mean(b)];
    let [ab, aa] = [0, 0];
    for (let i = 0; i < 249; i++) {
      ab += (a[i] - ma) * (b[i] - mb);
      aa += (a[i] - ma) ** 2;
    }
    return ab / aa;
  }),
);
/** Independent days whose level jumps by two spreads in the middle. */
const jump = (() => {
  const rng = createRng(4);
  const x = Float64Array.from({ length: 200000 }, (_, i) => rng.normal() + (i < 100000 ? 0 : 2));
  return measured(x, 5);
})();

export const facts: Fact[] = [
  ["guess: pond-with-a-memory", worth(0.9, 100), 6, 0.2],
  ["guess: shifted-copy", memory("keeps", 5), 0.33, 0.005],
  ["guess: will-it-come-back", halfLife(0.9), 6.6, 0.05],
  ["100 days at 0.9", worth(0.9, 100), 5.8, 0.05],
  ["variance factor at 0.9", inflation(0.9, 100), 17.2, 0.05],
  ["variance factor at 0.5", inflation(0.5, 100), 2.96, 0.005],
  ["100 days at 0.5", worth(0.5, 100), 34, 0.5],
  ["variance factor at 0.97", inflation(0.97, 100), 45, 0.5],
  ["100 days at 0.97", worth(0.97, 100), 2.2, 0.05],
  ["error of the average, cm", 5 / Math.sqrt(worth(0.9, 100)), 2.07, 0.005],
  ["times the plain error", Math.sqrt(inflation(0.9, 100)), 4.1, 0.05],
  ["long-record factor at 0.9", 1.9 / 0.1, 19, 1e-9],
  ["days for an error of 0.5 cm", worth(0.9, 1890), 100, 0.1],
  ["shock of the pond, cm", 5 * Math.sqrt(1 - 0.81), 2.18, 0.005],
  ["10 cm too high, after 10 days", 100 + 10 * 0.9 ** 10, 103.5, 0.05],
  ["error of that forecast", forecastError(0.9, 5 * Math.sqrt(0.19), 10), 4.69, 0.005],
  ["half-life at 0.97", halfLife(0.97), 22.8, 0.05],
  ["half-life, times as long", halfLife(0.97) / halfLife(0.9), 3.5, 0.05],
  ["largest first correlation of an MA(1)", 1 / 2, 0.5, 1e-9],
  ["MA(1): theta of 2 against 1/2", 2 / (1 + 2 ** 2), 0.5 / (1 + 0.5 ** 2), 1e-9],
  ["bars of luck outside the band, of 20", 20 * 0.05, 1, 1e-9],
  ["band of luck, 1,000 days", 1.96 / Math.sqrt(1000), 0.062, 0.0005],
  ["error of the share, 100 days", Math.sqrt(0.19 / 100), 0.044, 0.0005],
  ["shift of the share, 100 days", (1 + 3 * 0.9) / 100, 0.037, 1e-9],
  ["half-life for a share of 0.863", halfLife(0.863), 4.7, 0.05],
  ["year of returns with memory 0.1", Math.sqrt(inflation(0.1, 252)), 1.105, 0.0005],
  ["fund, claimed yearly volatility", 2 * Math.sqrt(12), 6.9, 0.05],
  ["fund, true yearly volatility", year, 9.6, 0.05],
  ["fund, claimed Sharpe ratio", 9.6 / (2 * Math.sqrt(12)), 1.39, 0.005],
  ["fund, true Sharpe ratio", 9.6 / year, 1, 0.005],
  ["fund, variance of 12 months", year ** 2, 92, 1e-9],
  ["gap after 10 days", 2 * 0.9 ** 10, 0.7, 0.005],
  ["gap closed after 40 days", 2 * (1 - 0.9 ** 40), 1.97, 0.005],
  ["gap, error after 10 days", forecastError(0.9, 0.5, 10), 1.08, 0.005],
  ["phi 0.5: three days apart", 0.5 ** 3, 0.125, 1e-9],
  ["phi 0.5: half-life", halfLife(0.5), 1, 1e-9],
  ["phi 0.5: spread for shocks of 3", 3 / Math.sqrt(0.75), 3.46, 0.005],
  ["phi 0.5: 300 days", (300 * 0.5) / 1.5, 100, 1e-9],
  ["strategy, claimed volatility", Math.sqrt(252), 15.9, 0.05],
  ["strategy, true volatility", Math.sqrt(252 * inflation(0.1, 252)), 17.5, 0.05],
  ["strategy, true Sharpe ratio", 1.2 / Math.sqrt(inflation(0.1, 252)), 1.09, 0.005],
  ["overlapping weeks", 1 + 2 * (0.8 + 0.6 + 0.4 + 0.2), 5, 1e-9],
  ["negative memory: bracket", inflation(-0.5, 100), 1 / 3, 0.005],
  ["negative memory: 100 days", worth(-0.5, 100), 300, 5],
  ["negative memory: error bar too long", Math.sqrt(worth(-0.5, 100) / 100), Math.sqrt(3), 0.02],
  ["random walk, 250 days", walk, 0.98, 0.003],
  ["half-life at 0.98", halfLife(0.98), 34, 0.5],
  ["hidden pond, first bar", 0.9 / 2, 0.45, 1e-9],
  ["hidden pond, second bar", 0.81 / 2, 0.405, 1e-9],
  ["hidden pond, wrong half-life", halfLife(0.45), 0.87, 0.005],
  ["jump of two spreads", jump, 0.5, 0.01],
];
