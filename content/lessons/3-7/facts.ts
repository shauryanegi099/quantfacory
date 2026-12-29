import type { Fact } from "@/lib/lesson-types";
import { binomialPmf } from "@/lib/quant/binomial";
import { createRng, mixSeed } from "@/lib/quant/rng";
import { mean, std } from "@/lib/quant/stats";
import { blockError, inflation, keptByBlocks, largestChances, linked, medianChances, plugIn, TIMES } from "./maths";

const chance = medianChances(9);
const centre = TIMES.reduce((s, v, i) => s + v * chance[i], 0);
const upTo = chance.map((_, i) => chance.slice(0, i + 1).reduce((a, b) => a + b, 0));
/** The value at which the exact chances of the medians pass p. */
const point = (p: number) => TIMES[upTo.findIndex((v) => v >= p)];
const truth = Math.sqrt(inflation(0.8, 250) / 250);
/** Share of the true error that blocks of length b find, averaged over 2,000 records. */
const found = (b: number) => (100 * mean(Array.from({ length: 2000 }, (_, r) => blockError(linked(createRng(mixSeed(8, r)), 250, 0.8), b)))) / truth;
const nine = binomialPmf(9, 0.5);
const three = [3, 5, 10];
const threeChance = medianChances(3);

export const facts: Fact[] = [
  ["guess: slips-from-a-hat", point(0.975), 44, 0],
  ["guess: blocks-of-days", found(1), 33, 0.5],
  ["guess: same-days-for-both", Math.sqrt((2 * (1 - 0.9)) / 5), 0.2, 1e-9],
  ["lower end for the median", point(0.025), 21, 0],
  ["median at least 44, in %", 100 * (1 - upTo[6]), 3, 0.05],
  ["median at most 21, in %", 100 * upTo[1], 3, 0.05],
  ["median exactly 25, in %", 100 * chance[4], 27, 0.5],
  ["spread of the medians", Math.sqrt(TIMES.reduce((s, v, i) => s + (v - centre) ** 2 * chance[i], 0)), 4.26, 0.005],
  ["average delivery", mean(TIMES), 30.4, 0.05],
  ["spread of the deliveries", std(TIMES), 14, 0.05],
  ["error by formula", std(TIMES) / 3, 4.68, 0.005],
  ["error by bootstrap, exact", plugIn(TIMES) / 3, 4.41, 0.005],
  ["shorter by, in %", 100 * (1 - Math.sqrt(8 / 9)), 6, 0.3],
  ["2nd smallest to 2nd largest misses the median, in %", (100 * 2 * 10) / 512, 3.9, 0.01],
  ["2nd smallest to 2nd largest holds the median, in %", 100 * (1 - 2 * (nine[0] + nine[1])), 96.1, 0.05],
  ["chance to miss a slip in one draw", 8 / 9, 0.889, 0.0005],
  ["all nine draws miss the 62, in %", 100 * (8 / 9) ** 9, 35, 0.5],
  ["largest is 62, in %", 100 * largestChances(9)[8], 65, 0.5],
  ["largest again, long samples, in %", 100 * (1 - Math.exp(-1)), 63, 0.5],
  ["different days in a resample of 250", 250 * (1 - (1 - 1 / 250) ** 250), 158, 0.5],
  ["noise with 2,000 resamples, in %", 100 / Math.sqrt(4000), 1.6, 0.05],
  ["noise with 10,000 resamples, in %", 100 / Math.sqrt(20000), 0.7, 0.05],
  ["blocks of 20, many days", keptByBlocks(0.8, 20), 7, 0.05],
  ["the truth, many days", (1 + 0.8) / (1 - 0.8), 9, 1e-9],
  ["blocks of 20 keep, many days, in %", 100 * Math.sqrt(keptByBlocks(0.8, 20) / 9), 88, 0.5],
  ["blocks of 20 find with 250 days, in %", found(20), 82, 1],
  ["blocks of 125 find with 250 days, in %", found(125), 63, 1.5],
  ["pieces of 20 in 250 days", Math.ceil(250 / 20), 13, 0],
  ["one fund, error", 1 / Math.sqrt(5), 0.45, 0.005],
  ["Sharpe ratio of a single day, fund A", 1 / Math.sqrt(252), 0.06, 0.005],
  ["one fund, half range", 1.96 / Math.sqrt(5), 0.88, 0.005],
  ["drawn apart, error", Math.sqrt(2 / 5), 0.63, 0.005],
  ["drawn apart, half range", 1.96 * Math.sqrt(2 / 5), 1.24, 0.005],
  ["same days, half range", 1.96 * 0.2, 0.39, 0.005],
  ["same days, low", 0.5 - 1.96 * 0.2, 0.11, 0.005],
  ["same days, high", 0.5 + 1.96 * 0.2, 0.89, 0.005],
  ["true average in the check", 25 * Math.exp(0.125), 28.3, 0.05],
  ["three numbers: all resamples", 3 ** 3, 27, 0],
  ["three numbers: median 5", 27 * threeChance[1], 13, 1e-9],
  ["three numbers: average", mean(three), 6, 1e-9],
  ["three numbers: spread", plugIn(three), 2.94, 0.005],
  ["three numbers: error", plugIn(three) / Math.sqrt(3), 1.7, 0.005],
  ["three numbers: formula", std(three) / Math.sqrt(3), 2.08, 0.005],
  ["twenty points: missing, in %", 100 * (1 - 1 / 20) ** 20, 36, 0.5],
  ["resamples for 1% noise", 1 / (2 * 0.01 ** 2), 5000, 1e-6],
];
