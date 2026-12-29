import type { Fact } from "@/lib/lesson-types";

const pair = (up: number, down: number) => (1 + up) * (1 - down);
const back = 1 / 1.05 - 1;

export const facts: Fact[] = [
  ["guess: there-and-back", 100 * pair(0.1, 0.1) ** 50, 60.5, 0.01],
  ["guess: compounding", Math.E, 2.7, 0.02],
  ["guess: two-returns", 100 * Math.log(2), 69.3, 0.05],
  ["ten pairs of 50%", 100 * 0.75 ** 10, 5.6, 0.05],
  ["sum of the logs after 100 days", 50 * Math.log(0.99), -0.5025, 1e-4],
  ["four payments at 100%", 1.25 ** 4, 2.44, 0.005],
  ["twelve payments at 100%", (1 + 1 / 12) ** 12, 2.61, 0.005],
  ["daily payments at 100%", (1 + 1 / 365) ** 365, 2.715, 0.001],
  ["debt after a year, monthly", 1000 * 1.015 ** 12, 1195.62, 0.005],
  ["debt after a year, daily", 1000 * (1 + 0.18 / 365) ** 365, 1197.16, 0.005],
  ["debt after a year, every instant", 1000 * Math.exp(0.18), 1197.22, 0.005],
  ["debt after five years, monthly", 1000 * 1.015 ** 60, 2443.22, 0.005],
  ["debt after five years, 18% five times", 1000 * (1 + 5 * 0.18), 1900, 1e-9],
  ["squeeze, lower end at n = 12", 0.18 / (1 + 0.18 / 12), 0.17734, 5e-6],
  ["squeeze, middle at n = 12", 12 * Math.log(1 + 0.18 / 12), 0.17866, 5e-6],
  ["fund, steady return", (Math.sqrt(1.3 * 0.8) - 1) * 100, 1.98, 0.005],
  ["fund, real end value", 10_000 * (1.3 * 0.8) ** 5, 12_166.53, 0.005],
  ["fund, advertised end value", 10_000 * 1.05 ** 10, 16_288.95, 0.005],
  ["index falls back", 100 * back, -4.76, 0.005],
  ["three times the fall", 300 * back, -14.29, 0.005],
  ["leveraged fund, one pair", 1.15 * (1 + 3 * back), 0.98571, 5e-6],
  ["leveraged fund after 50 pairs", 100 * (1.15 * (1 + 3 * back)) ** 50, 48.7, 0.05],
  ["log jump of -5%", 100 * (Math.exp(-0.05) - 1), -4.88, 0.005],
  ["log-moneyness of 24,000", Math.log(24_000 / 25_000), -0.0408, 5e-5],
  ["log return of +25%", Math.log(1.25), 0.2231, 5e-5],
  ["years to double at 8%", Math.log(2) / Math.log(1.08), 9.01, 0.005],
  ["years to double at 2%", Math.log(2) / Math.log(1.02), 35.0, 0.05],
  ["years to double at 25%", Math.log(2) / Math.log(1.25), 3.11, 0.005],
  ["typical growth of the bet", 100 * (Math.sqrt(1.6 * 0.6) - 1), -2.02, 0.005],
  ["bet after 20 typical years", 100 * (1.6 * 0.6) ** 10, 66.5, 0.05],
  ["average after 20 years", 100 * 1.1 ** 20, 672.7, 0.05],
  ["leverage formula", 1 - (6 * 0.05 ** 2) / 1.05, 0.98571, 5e-6],
];
