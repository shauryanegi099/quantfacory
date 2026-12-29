import type { Fact } from "@/lib/lesson-types";
import { safest, volatility } from "../18-2/maths";
import { blame, estimates, exposures, factorNumbers, pairNumbers, realRisk, shareWorld, split } from "./maths";

const [zoo, cinema, lido] = [exposures(0), exposures(1), exposures(2)];
const joint = (a: number[], b: number[]) => a[0] * b[0] + a[1] * b[1];
const variance = (a: number[]) => joint(a, a) + 16;
const all = split(40);
const world = shareWorld(3);
const [early, late] = estimates(world, [62, 500], 3, 13);
const crude = estimates(world, [62, 500], 1, 13)[1];
const half = blame(0.5);
/** The stops of the animation, from 45 to 500 days. */
const stops = Array.from({ length: 31 }, (_, k) => Math.round(45 * (500 / 45) ** (k / 30)));
const three = estimates(world, stops, 3, 13);

export const facts: Fact[] = [
  ["guess: forty-places-two-influences", (100 * all.own) / (all.own + all.common), 3, 0.05],
  ["guess: table-from-few-numbers", factorNumbers(500, 5), 3015, 0],
  ["guess: risk-with-a-sign", (100 * half.second) / half.total, -24, 0.5],
  ["variance of the zoo", variance(zoo), 61, 0],
  ["variance of the lido", variance(lido), 84, 0],
  ["variance of the cinema", variance(cinema), 41, 0],
  ["zoo: own share, %", (100 * 16) / variance(zoo), 26, 0.5],
  ["zoo and lido", joint(zoo, lido), 54, 0],
  ["correlation of zoo and lido", joint(zoo, lido) / Math.sqrt(variance(zoo) * variance(lido)), 0.75, 0.005],
  ["zoo and cinema", joint(zoo, cinema), -6, 0],
  ["correlation of zoo and cinema", joint(zoo, cinema) / Math.sqrt(variance(zoo) * variance(cinema)), -0.12, 0.005],
  ["variance of forty places", all.own + all.common, 13.4, 1e-9],
  ["own part of forty places", all.own, 0.4, 1e-9],
  ["variance without sun", split(40, 4, 0, true).common + 0.4, 9.4, 1e-9],
  ["own part with a hidden influence", split(40, 4, 0.3).own, 5.1, 0.05],
  ["pairs of 500 shares", pairNumbers(500), 125250, 0],
  ["pairs of 40 shares", pairNumbers(40), 820, 0],
  ["model of 40 shares", factorNumbers(40, 3), 166, 0],
  ["pairs of 8 shares", pairNumbers(8), 36, 0],
  ["model of 8 shares", factorNumbers(8, 2), 27, 0],
  ["best mix of the 40 shares", volatility(safest(world.table), world.table), 13.7, 0.05],
  ["62 days, pairs", realRisk(early.sample, world.table), 26, 0.6],
  ["62 days, factors", realRisk(early.model, world.table), 15, 0.2],
  ["500 days: the crude model is worse than the pairs", Number(realRisk(crude.model, world.table) > realRisk(late.sample, world.table)), 1, 0],
  ["three factors beat the pairs at every stop", Math.min(...three.map((e) => Number(realRisk(e.model, world.table) < realRisk(e.sample, world.table)))), 1, 0],
  ["hedge: volatility", Math.sqrt(half.total), 10.8, 0.05],
  ["no hedge: volatility", Math.sqrt(blame(0).total), 16.5, 0.05],
  ["separate variances: technology, %", (100 * 100) / (256 + 100 + 16), 27, 0.5],
  ["second factor back at zero", blame(0.64).second, 0, 1e-9],
  ["market bar is zero at 1", blame(1).market, 0, 1e-9],
  ["problem 1: covariance", joint(lido, cinema), -16, 0],
  ["problem 1: correlation", -16 / Math.sqrt(84 * 41), -0.27, 0.005],
  ["problem 1: variance of the sum", 84 + 41 - 32, 5 ** 2 + 6 ** 2 + 32, 0],
  ["problem 2: shares", 900 / ((0.05 / 0.95) * 256), 66.8, 0.05],
  ["problem 4: how many standard deviations", 9 / (2 / Math.sqrt(12)), 15.6, 0.05],
];
