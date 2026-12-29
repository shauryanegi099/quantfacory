import type { Fact } from "@/lib/lesson-types";
import { normCdf } from "@/lib/quant/normal";
import { beyond, clockVol, heavy, jumpsAbove, laplaceBeyond, smallShare } from "./maths";

const nu = 50 / 252;

export const facts: Fact[] = [
  ["guess: a-clock-that-runs-unevenly", 1e4 * beyond(4, 1), 34.9, 0.05],
  ["the same by Laplace's curve", 1e4 * laplaceBeyond(4), 34.9, 0.05],
  ["normal curve beyond 4", 1e4 * beyond(4, 0), 0.6, 0.05],
  ["times as frequent", beyond(4, 1) / beyond(4, 0), 55, 0.5],
  ["years between two such days", 1 / beyond(4, 0) / 252, 63, 0.5],
  ["one more percent, random clock", beyond(4, 1) / beyond(5, 1), 4.1, 0.05],
  ["one more percent, normal curve", beyond(4, 0) / beyond(5, 0), 110, 1],
  ["jumps above 0.1% in ten days", 10 * jumpsAbove(0.1, 1), 30, 0.5],
  ["share of the smaller ones", 100 * smallShare(0.1, 1), 0.9, 0.05],
  ["more jumps for each factor of ten", 20 * Math.log(10), 46, 0.1],
  ["smile of a week, middle", clockVol(100, 5 / 252, nu, 0), 10, 0.5],
  ["smile of a week, 82", clockVol(82, 5 / 252, nu, 0), 50, 1],
  ["smile of a year, 100", clockVol(100, 1, nu, 0), 19.5, 0.1],
  ["smile of a year, 90", clockVol(90, 1, nu, 0), 19.6, 0.1],
  ["two years", clockVol(100, 2, nu, 0), 20, 0.3],
  ["leaning down, 90 above 110", clockVol(90, 20 / 252, nu, -0.14) > clockVol(110, 20 / 252, nu, -0.14) + 5 ? 1 : 0, 1, 0],
  ["one-day clock, a month, 90", clockVol(90, 20 / 252, 1 / 252, 0), 20.3, 0.1],
  ["excess kurtosis of a day, clock of 50 days", heavy(1 / 252, nu, 0), 150, 0.01],
  ["excess kurtosis of a day, clock of 1 day", heavy(1 / 252, 1 / 252, 0), 3, 1e-9],
  ["hiker who walks every day", 1e4 * beyond(4, 0), 0.6, 0.05],
  ["hiker who walks every fifth day", 1e4 * 0.2 * 2 * normCdf(-4 / Math.sqrt(5)), 147, 1],
  ["problem 1: month", 3 / 21, 0.14, 0.005],
  ["problem 2: spread", Math.sqrt(1 + 2 * 0.09), 1.09, 0.005],
  ["problem 4: month", 5 / 21, 0.24, 0.005],
  ["problem 5: spread of the small jumps", Math.sqrt(smallShare(0.1, 1)), 0.095, 0.0005],
];
