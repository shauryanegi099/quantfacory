import type { Fact } from "@/lib/lesson-types";
import { normCdf, normInv } from "@/lib/quant/normal";
import { mean, std } from "@/lib/quant/stats";
import { dayRatio, linkWithSales, typicalMiss, wildShare, yearRatio } from "./maths";

const five = [8, 10, 12, 9, 11];
const six = [...five, 16];
const size = Math.sqrt(2 / Math.PI);
/** Average size of the daily change of a standard normal signal that keeps the share phi. */
const change = (phi: number) => Math.sqrt(2 * (1 - phi)) * size;

/** The z-score of the new level, when this many of the 60 days before already have it and the jump is far larger than the noise. */
const afterJump = (days: number) => {
  const window = Array.from({ length: 60 }, (_, i) => (i < days ? 1 : 0));
  return (1 - mean(window)) / std(window);
};

export const facts: Fact[] = [
  ["guess: known-at-six", Math.sqrt((12 * 3) ** 2 + 25 ** 2), 44, 0.2],
  ["guess: same-bet-every-day", 100 * wildShare(2), 96, 0.5],
  ["guess: a-cloud-with-money", yearRatio(0.03), 0.48, 0.005],
  ["miss with the day's temperature", typicalMiss("measured"), 25, 1e-9],
  ["miss with yesterday's temperature", typicalMiss("yesterday"), 50, 0.5],
  ["miss with nothing", typicalMiss("none"), 65, 1e-9],
  ["correlation, measured", linkWithSales("measured"), 0.92, 0.005],
  ["correlation, forecast", linkWithSales("forecast"), 0.74, 0.005],
  ["correlation, yesterday", linkWithSales("yesterday"), 0.65, 0.005],
  ["order for a forecast of 29", 300 + 12 * (29 - 24), 360, 0],
  ["29 degrees in July, in usual swings", (29 - 24) / 5, 1, 1e-9],
  ["29 degrees in May, in usual swings", (29 - 17) / 6, 2, 1e-9],
  ["wild against calm move", 3 / 0.8, 3.75, 1e-9],
  ["gain is larger by", (3 / 0.8) ** 2, 14, 0.1],
  ["its square is larger by", (3 / 0.8) ** 4, 198, 0.5],
  ["wild share, standardised, in %", 100 * wildShare(1), 61, 0.1],
  ["wild share, standardised, from its formula", 0.9 / 1.476, 0.61, 0.0005],
  ["wild share, sized, in %", 100 * wildShare(0), 10, 1e-9],
  ["ratio of one day", dayRatio(0.03), 0.03, 0.0001],
  ["ratio with 25 shares", yearRatio(0.03, 25), 2.4, 0.05],
  ["variance explained, in %", 100 * 0.03 ** 2, 0.09, 1e-9],
  ["days for a power of 80%", (2.8 / 0.03) ** 2, 8711, 0.5],
  ["the same in years", (2.8 / 0.03) ** 2 / 252, 35, 0.5],
  ["days with 25 shares", (2.8 / 0.03) ** 2 / 25, 348, 0.5],
  ["ten years: average gain, in %", 0.03 * 2520, 76, 0.5],
  ["ten years: luck, in %", Math.sqrt(2520), 50, 0.3],
  ["ten years: in standard errors", dayRatio(0.03) * Math.sqrt(2520), 1.5, 0.01],
  ["useless signal beats that, 1 time in", 1 / (1 - normCdf((0.03 * 2520) / Math.sqrt(2520))), 15, 0.3],
  ["versions of one idea", 4 * 3 * 2, 24, 0],
  ["25 linked shares count like", 25 / (1 + 24 * 0.2), 4.3, 0.05],
  ["ratio with linked shares", yearRatio(0.03, 25 / (1 + 24 * 0.2)), 1, 0.02],
  ["quiz: ratio for 0.05", yearRatio(0.05), 0.79, 0.005],
  ["busy day: average before", mean(five), 10, 1e-9],
  ["busy day: spread before", std(five), 1.58, 0.005],
  ["busy day: z", (16 - mean(five)) / std(five), 3.79, 0.006],
  ["busy day: z with today inside", (16 - mean(six)) / std(six), 1.77, 0.005],
  ["fast signal: change a day", change(0), 1.13, 0.005],
  ["fast signal: cost, in %", 0.02 * change(0), 0.0226, 0.00005],
  ["fast signal: left, in %", 0.03 - 0.02 * change(0), 0.0074, 0.00005],
  ["slow signal: change a day", change(0.98), 0.16, 0.0005],
  ["slow signal: cost, in %", 0.02 * change(0.98), 0.0032, 0.00005],
  ["slow signal: left, in %", 0.02 - 0.02 * change(0.98), 0.0168, 0.00005],
  ["two-sided 5% and a power of 80%, in standard errors", normInv(0.975) + normInv(0.8), 2.8, 0.005],
  ["after a jump: z with 5 new days in the window", afterJump(5), 3.29, 0.005],
  ["after a jump: z with 6 new days", afterJump(6), 2.97, 0.006],
  ["after a jump: z with 29 new days", afterJump(29), 1.02, 0.006],
  ["after a jump: z with 30 new days", afterJump(30), 0.99, 0.005],
  ["limit of z for ten values", 9 / Math.sqrt(10), 2.85, 0.005],
];
