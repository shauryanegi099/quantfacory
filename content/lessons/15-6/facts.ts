import type { Fact } from "@/lib/lesson-types";
import { BASE, EXACT, explicit, factor, heatFactor, needed, read, ring } from "./maths";

const tenDays = ring("zigzag", 1.2)[10];
const good = explicit(200, needed(200));
const bad = explicit(200, 1400);
const held = explicit(200, 1500);
const top = bad.largest[bad.largest.length - 1];
/** Steps back from expiry with 80% of the longest time step, as the Python does it. */
const steps = (dx: number, sigma = BASE.sigma) => Math.ceil((sigma ** 2 / dx ** 2 + BASE.r) / 0.8 - 1e-9);
const m = 0.04 - 0.045;
const [lam, mu] = [(0.09 * 0.0125) / (2 * 0.0009), (m * 0.0125) / 0.06];
/** Error at a fixed time for a wave with n nodes. */
const wave = (n: number, lambda: number) => {
  const angle = (2 * Math.PI) / n;
  const k = Math.round((0.02 * n * n) / lambda);
  return factor(lambda, angle) ** k / heatFactor(lambda, angle) ** k - 1;
};

export const facts: Fact[] = [
  ["guess: prices-on-a-ring-road", tenDays[0] - 2, 2.9, 0.01],
  ["guess: one-step-on-every-wave", Math.log(1e16) / Math.log(1.2), 202, 0.5],
  ["guess: one-grid-holds-one-breaks", needed(200), 1601, 0],
  ["highest price after ten days", tenDays[0], 4.89, 0.005],
  ["lowest price after ten days", tenDays[1], -0.89, 0.005],
  ["one evening at 25%", ring("zigzag", 0.25, 1)[1][0], 2.05, 1e-9],
  ["one evening at 80%", ring("zigzag", 0.8, 1)[1][0], 1.94, 1e-9],
  ["one evening at 120%", ring("zigzag", 1.2, 1)[1][0], 1.86, 1e-9],
  ["shortest wave at one half, heat", 100 * heatFactor(0.5, Math.PI), 0.7, 0.05],
  ["shortest wave at one half, scheme", factor(0.5, Math.PI), -1, 1e-9],
  ["shortest wave at one quarter", factor(0.25, Math.PI), 0, 1e-9],
  ["shortest wave at 0.55", factor(0.55, Math.PI), -1.2, 1e-9],
  ["zigzag after fifty steps", 0.001 * 1.2 ** 50, 9, 0.2],
  ["work for a tenth of the error", 10 ** 1.5, 32, 0.5],
  ["price at 100, enough steps", good.frames[good.frames.length - 1][100], 5.57, 0.005],
  ["price at 100, 1,400 steps", bad.frames[bad.frames.length - 1][100], 5.57, 0.005],
  ["1,500 steps hold, largest number at the end", held.largest[held.largest.length - 1], 95.1, 0.05],
  ["1,500 steps, computed nodes with a negative middle weight", Array.from({ length: 199 }, (_, i) => 0.04 * (i + 1) ** 2 + 0.05).filter((v) => v > 1500).length, 6, 0],
  ["weight for down at the price 1", (0.5 * (0.04 - 0.05)) / 1601, -0.000003, 0.0000005],
  ["its three sizes", 1 - 0.05 / 1601 + (0.05 - 0.04) / 1601 < 1 ? 1 : 0, 1, 0],
  ["digits of the largest number", Math.floor(Math.log10(top)) + 1, 32, 0],
  ["nodes of the largest number", bad.S[bad.frames[bad.frames.length - 1].findIndex((v) => Math.abs(v) === top)], 196, 1],
  ["steps in the log price", needed(200, true), 278, 0],
  ["steps for 400 nodes", needed(400), 6401, 0],
  ["steps of the Python grid", steps(0.02), 126, 0],
  ["lambda of the Python grid", 0.04 / 126 / (2 * 0.0004), 0.397, 0.0005],
  ["mu of the Python grid", 0.03 / 126 / 0.04, 0.006, 0.0001],
  ["error of the put, distance 0.02", read(explicit(120, steps(0.02), { log: true })) - EXACT, -0.0019, 0.00005],
  ["error, strike halfway", read(explicit(120, steps(0.02), { log: true, shift: 0.5 })) - EXACT, 0.0075, 0.00005],
  ["error, distance 0.01", read(explicit(240, steps(0.01), { log: true })) - EXACT, -0.0005, 0.00005],
  ["error, strike halfway, distance 0.005", read(explicit(480, steps(0.005), { log: true, shift: 0.5 })) - EXACT, 0.0005, 0.00005],
  ["distance for a volatility of 2%", 0.0004 / (0.05 - 0.0002), 0.008, 0.0001],
  ["put at a volatility of 2%, distance 0.02", read(explicit(120, steps(0.02, 0.02), { log: true, sigma: 0.02 })), -0.16, 0.005],
  ["cliff on a node", read(explicit(120, steps(0.02), { log: true, cliff: true })) - 0.5323, 0.019, 0.0005],
  ["cliff halfway", read(explicit(120, steps(0.02), { log: true, cliff: true, shift: 0.5 })) - 0.5323, 0.0001, 0.00006],
  ["a node with 80%", (0.8 / 0.2) ** 2, 16, 1e-9],
  ["problem 1, first station", 2 + 0.1 * (-0.5) ** 3, 1.9875, 1e-9],
  ["problem 2, lambda", lam, 0.625, 1e-9],
  ["problem 2, mu", mu, -0.00104, 0.000005],
  ["problem 2, down", lam - mu, 0.626, 0.0001],
  ["problem 2, up", lam + mu, 0.624, 0.0001],
  ["problem 2, middle", 1 - 2 * lam - 0.0005, -0.2505, 1e-9],
  ["problem 2, shortest wave", 1 - 4 * lam - 0.0005, -1.5005, 1e-9],
  ["problem 2, steps", 0.5 * (0.09 / 0.0009 + 0.04), 50.02, 1e-9],
  ["problem 2, steps at half the distance", 0.5 * (0.09 / 0.000225 + 0.04), 200.02, 1e-9],
  ["problem 6, one quarter", wave(16, 0.25) / wave(32, 0.25), 4, 0.15],
  ["problem 6, one sixth", wave(16, 1 / 6) / wave(32, 1 / 6), 16, 0.6],
];
