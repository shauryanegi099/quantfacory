import type { Fact } from "@/lib/lesson-types";
import { normCdf, normInv } from "@/lib/quant/normal";
import { given, limit, shareCurve } from "./maths";

const at = (link: "normal" | "t", rho: number, q: number) => shareCurve(link, rho, [Math.log10(q)])[0];
const choose = (n: number, k: number): number => (k === 0 ? 1 : (choose(n, k - 1) * (n - k + 1)) / k);
/** Chance of fewer than n among 15. */
const fewer = (n: number, p: number) => Array.from({ length: n }, (_, k) => choose(15, k) * p ** k * (1 - p) ** (15 - k)).reduce((a, b) => a + b, 0);

export const facts: Fact[] = [
  ["guess: nothing-in-common", 1 / (0.01 * 0.01) / 250, 40, 1e-9],
  ["guess: into-the-corner", 100 * at("normal", 0.5, 0.001), 5.4, 0.05],
  ["storm: days a year", 0.01 * 250, 2.5, 1e-9],
  ["bridges: once in so many years", 10_000 / 365, 27.4, 0.05],
  ["bridges: with the flood, days a year", 0.006 * 365, 2.19, 1e-9],
  ["normal link, worst tenth", 100 * at("normal", 0.5, 0.1), 32.4, 0.05],
  ["normal link, 1 in 100", 100 * at("normal", 0.5, 0.01), 12.9, 0.05],
  ["normal link, 1 in 10,000", 100 * at("normal", 0.5, 0.0001), 2.3, 0.05],
  ["t link, worst tenth", 100 * at("t", 0.5, 0.1), 38.4, 0.05],
  ["t link, 1 in 100", 100 * at("t", 0.5, 0.01), 28.8, 0.05],
  ["t link, 1 in 1,000", 100 * at("t", 0.5, 0.001), 26.3, 0.06],
  ["t link, 1 in 10,000", 100 * at("t", 0.5, 0.0001), 25.6, 0.05],
  ["five times as high", at("t", 0.5, 0.001) / at("normal", 0.5, 0.001), 4.85, 0.05],
  ["t link, correlation 0, 1 in 10,000", at("t", 0, 0.0001) / 0.0001, 772, 1.5],
  ["limit at 0.5", limit("t", 0.5), 0.253, 0.0005],
  ["limit at 0", limit("t", 0), 0.076, 0.0005],
  ["limit at 0.9", limit("t", 0.9), 0.63, 0.0005],
  ["limit at -0.5", limit("t", -0.5), 0.012, 0.0005],
  ["root for 0.5 and 4", Math.sqrt((5 * 0.5) / 1.5), 1.291, 0.0005],
  ["loan: no link", 1e7 * 0.01 ** 2, 1000, 1e-6],
  ["loan: normal link", 1e7 * 0.01 * at("normal", 0.5, 0.01), 12_939, 3],
  ["loan: t link", 1e7 * 0.01 * at("t", 0.5, 0.01), 28_768, 3],
  ["edge case: at the 1% edge exactly, normal", given("normal", 0.5, 0.01), normCdf(normInv(0.01) / Math.sqrt(3)), 1e-12],
  ["fit: expected with a normal link", 15 * at("normal", 0.5, 0.01), 1.9, 0.05],
  ["fit: expected with a t link", 15 * at("t", 0.5, 0.01), 4.3, 0.05],
  ["fit: 4 or more with a normal link", 100 * (1 - fewer(4, at("normal", 0.5, 0.01))), 12, 0.2],
  ["quiz: 2 or fewer with a t link", 100 * fewer(3, at("t", 0.5, 0.01)), 15, 0.5],
  ["quiz: 7 or more with a t link", 100 * (1 - fewer(7, at("t", 0.5, 0.01))), 11, 0.5],
  ["problem 5: limit", 0.02 / (0.03 + 0.02), 0.4, 1e-12],
  ["problem 5: both in the first year", 1 - 2 * Math.exp(-0.05) + Math.exp(-0.08), 0.020657, 5e-7],
  ["problem 5: one in the first year", 1 - Math.exp(-0.05), 0.048771, 5e-7],
  ["problem 5: ratio in the first year", (1 - 2 * Math.exp(-0.05) + Math.exp(-0.08)) / (1 - Math.exp(-0.05)), 0.424, 0.0005],
];
