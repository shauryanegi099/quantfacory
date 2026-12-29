import type { Fact } from "@/lib/lesson-types";
import { brownianPath, itoTerms, ITO_FUNCTIONS } from "@/lib/engine/sims";
import { mean } from "@/lib/quant/stats";
import { averagePower, CURVES, keepAmount, pricePath, STEPS } from "./maths";

const at = (x: Float64Array) => x[x.length - 1];
const seeds = Array.from({ length: 30 }, (_, i) => i + 1);
const cube = (v: number) => v ** 3;
const square = itoTerms(ITO_FUNCTIONS[0], 32, 1, 12);
const theta = (2 * 5) / 20 ** 2;
const fourth = mean(Array.from({ length: 4000 }, (_, s) => at(brownianPath(1, 2, s + 1)) ** 4));

export const facts: Fact[] = [
  ["guess: wander-on-a-bend", averagePower(CURVES.cube.f, 8), 704, 0.01],
  ["one hour, up", cube(9) - cube(8), 217, 1e-9],
  ["one hour, down", cube(7) - cube(8), -169, 1e-9],
  ["one hour, average", (cube(9) + cube(7)) / 2 - cube(8), 24, 1e-9],
  ["half the bend at 8", (6 * 8) / 2, 24, 1e-9],
  ["increase over 8 hours", 704 / 512 - 1, 0.375, 1e-9],
  ["straight line stays", averagePower(CURVES.line.f, 8), 512, 0.01],
  ["root falls", Math.sign(averagePower(CURVES.root.f, 8) - 512), -1, 0],
  ["guess: same-gap-every-path", mean(seeds.map((s) => at(keepAmount(pricePath(100, 0.4, s)).gain))), 80, 1.5],
  ["gap when the price ends at 150", mean(seeds.map((s) => at(keepAmount(pricePath(150, 0.4, s)).gap))), 80, 1.5],
  ["gap with a volatility of 20%", mean(seeds.map((s) => at(keepAmount(pricePath(100, 0.2, s)).gap))), 20, 0.5],
  ["gap by the formula", (1000 * 0.4 ** 2) / 2, 80, 1e-9],
  ["spread of the gap with daily trades", 80 * Math.sqrt(2 / 252), 7, 0.2],
  ["gain when the price ends at 150", 1000 * Math.log(1.5) + 80, 485, 0.6],
  ["steps in the animation", STEPS, 1024, 0],
  ["squares in the finished animation, 32 steps", at(square.second), 0.92, 0.005],
  ["drift of the log, 8% and 40%", 0.08 - 0.4 ** 2 / 2, 0, 1e-12],
  ["ten years at 8%", 1000 * Math.exp(0.8), 2226, 0.6],
  ["quiz: 6% and 30%", 0.06 - 0.3 ** 2 / 2, 0.015, 1e-12],
  ["jump of -20%: true gap", 1000 * (-0.2 - Math.log(0.8)), 23.1, 0.05],
  ["jump of -20%: half the square", 500 * 0.2 ** 2, 20, 1e-9],
  ["average size of B at time 1", Math.sqrt(2 / Math.PI), 0.8, 0.005],
  ["fourth power at time 2", fourth, 3 * 4, 1.6],
  ["average of e^B at time 1", averagePower((v) => Math.exp(v - 8), 1), 1.65, 0.005],
  ["average of 1/S after a year, volatility 10%", Math.exp(0.01) - 1, 0.01, 1e-4],
  ["hard: theta", theta, 0.025, 1e-12],
  ["hard: chance to go up first", (Math.exp(theta * 20) - 1) / (Math.exp(theta * 20) - Math.exp(-theta * 20)), 0.62, 0.005],
];
