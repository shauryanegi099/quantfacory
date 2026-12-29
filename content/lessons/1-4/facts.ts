import type { Fact } from "@/lib/lesson-types";
import { correlation, file, twoFiles } from "./maths";

const delta = Math.log(140 / 104);
const vol = (d: number, n = 252, base = 0.2) => 100 * Math.sqrt(base ** 2 + (252 * 2 * d * d) / (n - 1));
const meter = [4210, 4222, 4235, 4346, 4259];
const used = meter.slice(1).map((v, i) => v - meter[i]);
const gap = (g: number, byDate = false) => {
  const p = twoFiles(g, byDate, 27);
  return correlation(p.a, p.b);
};
const easy = [50, 51, 15, 52];
const r = easy.slice(1).map((v, i) => Math.log(v / easy[i]));

export const facts: Fact[] = [
  ["guess: one-wrong-price", vol(delta), 47, 0.5],
  ["guess: rows-out-of-step", (0.8 * 50) / 250, 0.16, 1e-9],
  ["the animation measures", 100 * file("typo", 140).vol, 47, 0.5],
  ["a real jump instead", 100 * Math.sqrt(0.04 + delta ** 2), 35.8, 0.05],
  ["ten rows twice and ten missing", 100 * file("rows", 140).vol, 20, 0.5],
  ["typed as 105", vol(Math.log(105 / 104)), 20.05, 0.01],
  ["weight of the two rows against the other 250", (2 * delta ** 2) / 0.04, 4, 0.5],
  ["meter, day 3", used[2], 111, 0],
  ["meter, day 4", used[3], -87, 0],
  ["meter, total", used.reduce((a, b) => a + b), 49, 0],
  ["meter, true day 3 and 4", 4246 - 4235 + (4259 - 4246), 24, 0],
  ["log error of the price", delta, 0.297, 0.0005],
  ["twice its square", 2 * delta ** 2, 0.177, 0.0005],
  ["simple return up", 100 * (140 / 104 - 1), 34.6, 0.05],
  ["simple return down", 100 * (104 / 140 - 1), -25.7, 0.05],
  ["simple returns added", 100 * (140 / 104 + 104 / 140 - 2), 8.9, 0.05],
  ["volatility, wrong by 1%", vol(Math.log(1.01)), 20.05, 0.01],
  ["volatility, wrong by 10%", vol(Math.log(1.1)), 24.1, 0.05],
  ["volatility, digits swapped", vol(delta), 46.6, 0.05],
  ["volatility, point in the wrong place", vol(Math.log(10)), 327, 0.5],
  ["animation, gap at 50", gap(50), 0.16, 0.03],
  ["animation, gap at 200", gap(200), 0.64, 0.02],
  ["animation, by date", gap(50, true), 0.8, 0.03],
  ["size of the position at 20%", 100 * (10 / 20), 50, 0],
  ["size of the position at 47%", 100 * (10 / 47), 21, 0.5],
  ["risk left with a correlation of 0.16", 100 * Math.sqrt(1 - 0.16 ** 2), 99, 0.5],
  ["risk left with a correlation of 0.8", 100 * Math.sqrt(1 - 0.8 ** 2), 60, 1e-9],
  ["split, log return", Math.log(100 / 300), -1.1, 0.005],
  ["split, volatility of the year", 100 * Math.sqrt(0.04 + Math.log(3) ** 2), 112, 0.5],
  ["easy, first return", r[0], 0.0198, 5e-5],
  ["easy, second", r[1], -1.2238, 5e-5],
  ["easy, third", r[2], 1.2432, 5e-5],
  ["easy, sum", r[0] + r[1] + r[2], 0.0392, 5e-5],
  ["easy, right third", Math.log(52 / 51), 0.0194, 5e-5],
  ["typical day at 20%", 20 / Math.sqrt(252), 1.26, 0.005],
  ["typical three days", (20 * Math.sqrt(3)) / Math.sqrt(252), 2.18, 0.005],
  ["3% in typical three days", 3 / ((20 * Math.sqrt(3)) / Math.sqrt(252)), 1.4, 0.05],
  ["3% in typical single days", 3 / (20 / Math.sqrt(252)), 2.4, 0.05],
  ["Fridays only, naive", 20 * Math.sqrt(5), 44.7, 0.05],
  ["interview, error that explains the leap", 100 * (Math.exp(Math.sqrt(((0.45 ** 2 - 0.2 ** 2) * 20) / 504)) - 1), 8, 0.5],
  ["interview, if only one false return is there", 100 * (Math.exp(Math.sqrt(((0.45 ** 2 - 0.2 ** 2) * 20) / 252 / (1 - 1 / 21))) - 1), 12, 0.5],
  ["six typical days, in percent of the price", 100 * (Math.exp((6 * 0.2) / Math.sqrt(252)) - 1), 7.9, 0.05],
  ["volatility, wrong by 7%", vol(Math.log(1.07)), 22, 0.3],
  ["meter, two evenings forgotten", 4259 - 4222, 37, 0],
  ["hard, filled days", 0.8 * (1 - 25 / 250), 0.72, 1e-9],
  ["quiz, gap at day 100", (0.6 * 100) / 250, 0.24, 1e-9],
  ["quiz, four days at 16%", (16 * 2) / Math.sqrt(252), 2, 0.05],
  ["quiz, one day at 16%", 16 / Math.sqrt(252), 1, 0.01],
];
