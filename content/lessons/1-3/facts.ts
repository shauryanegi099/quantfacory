import type { Fact } from "@/lib/lesson-types";
import { bestStep, blur, bumped, call, cut, DELTA, distance, EPS, GAMMA, listed, M3, M4, RULES } from "./maths";

const errorAt = (rule: keyof typeof RULES, h: number) => RULES[rule].slope(Math.exp, 1, h) - Math.E;
const powers = Array.from({ length: 16 }, (_, k) => k + 1);
const total = (s: number, tick = 0.1) => s + (3600 * tick) / s;
const seconds = Array.from({ length: 600 }, (_, k) => (k + 1) / 10);
const lowest = (f: (x: number) => number, xs: number[]) => xs.reduce((a, b) => (f(b) < f(a) ? b : a));
const eta = EPS * Math.E;
const bumps = Array.from({ length: 2000 }, (_, k) => 0.1 + k / 100);
const gammaLimit = (h: number, rounding: number) => cut("second", h, M4) + blur("second", h, rounding);
const forward = (call(105) - call(100)) / 5;
const both = (call(105) - call(95)) / 10;
const D = (h: number) => RULES.central.slope(Math.exp, 1, h);

export const facts: Fact[] = [
  ["guess: speed-counter", lowest(total, seconds), 19, 0.5],
  ["guess: zoom-breaks", lowest((k) => Math.abs(errorAt("forward", 10 ** -k)), powers), 8, 0],
  ["guess: three-prices", lowest((h) => gammaLimit(h, 0.005), bumps), 9.7, 0.05],
  ["best wait", Math.sqrt(360), 19, 0.05],
  ["wait 1, both errors", total(1), 361, 1e-9],
  ["wait 5, both errors", total(5), 77, 1e-9],
  ["wait 19, both errors", total(19), 38, 0.06],
  ["wait 60, both errors", total(60), 66, 1e-9],
  ["average speed over 60 seconds is too high by", (distance(60, 2) / 60) * 3600 - 72, 60, 1e-9],
  ["best wait with steps of 10 metres", Math.sqrt(36), 6, 1e-9],
  ["error there", total(6, 0.01), 12, 1e-9],
  ["the cat", 71.4 - 67.1, 4.3, 1e-9],
  ["the cat, uncertainty in percent", (100 * 0.1) / 4.3, 2.3, 0.05],
  ["the scale, one reading, one part in", (71.4 + 67.1) / 2 / 0.05, 1400, 50],
  ["machine epsilon", EPS * 1e16, 2.2, 0.05],
  ["relative rounding", 2 ** -53 * 1e16, 1.1, 0.05],
  ["error of the slope at 1e-8", errorAt("forward", 1e-8) * 1e9, -6.6, 0.05],
  ["error of the slope at 1e-1", errorAt("forward", 0.1), 0.14, 0.005],
  ["slope at 1e-16", RULES.forward.slope(Math.exp, 1, 1e-16), 0, 0],
  ["best power for both neighbours, digits", Math.log10(Math.abs(errorAt("central", 1e-5))) < -10 ? 1 : 0, 1, 0],
  ["best power for the bend", lowest((k) => Math.abs(errorAt("second", 10 ** -k)), powers), 4, 0],
  ["bend at 1e-8 is worthless", RULES.second.slope(Math.exp, 1, 1e-8), 0, 0],
  ["bend at 1e-8, distance between possible answers", (2 * EPS) / 1e-16, 4.4, 0.05],
  ["bend at 1e-9, size", Math.round(Math.log10(Math.abs(errorAt("second", 1e-9)))), 3, 0],
  ["forward, best step", bestStep("forward", Math.E, eta) * 1e8, 3, 0.05],
  ["forward, best error", (cut("forward", bestStep("forward", Math.E, eta), Math.E) + blur("forward", bestStep("forward", Math.E, eta), eta)) * 1e8, 8.1, 0.05],
  ["central, best step", bestStep("central", Math.E, eta) * 1e6, 8.7, 0.05],
  ["central, best error", (cut("central", bestStep("central", Math.E, eta), Math.E) + blur("central", bestStep("central", Math.E, eta), eta)) * 1e10, 1, 0.05],
  ["bend, best step", bestStep("second", Math.E, eta) * 1e4, 3.2, 0.05],
  ["bend, best error", (cut("second", bestStep("second", Math.E, eta), Math.E) + blur("second", bestStep("second", Math.E, eta), eta)) * 1e8, 4.7, 0.05],
  ["price", call(100), 10.45, 0.005],
  ["delta", DELTA, 0.6368, 5e-5],
  ["gamma", GAMMA, 0.0188, 5e-5],
  ["list at 99.9", listed(99.9, 0.01), 10.39, 1e-9],
  ["list at 100.1", listed(100.1, 0.01), 10.51, 1e-9],
  ["gamma from the list, bump 0.1", bumped(0.1, 0.01), 0, 1e-9],
  ["gamma from the list, bump 1, largest error", blur("second", 1, 0.005), 0.02, 1e-9],
  ["gamma from the list, bump 8", bumped(8, 0.01), 0.0186, 5e-5],
  ["change of the hedge for a move of 5", 10_000 * 5 * Number(bumped(8, 0.01).toFixed(4)), 930, 0.5],
  ["gamma from exact prices, bump 20", bumped(20, 0), 0.0178, 5e-5],
  ["best bump, hundredths of a cent", bestStep("second", M4, 0.00005), 3.1, 0.05],
  ["best bump, both", lowest((h) => gammaLimit(h, 0.005), bumps) / lowest((h) => gammaLimit(h, 0.00005), bumps), 3.2, 0.05],
  ["best error, both", gammaLimit(bestStep("second", M4, 0.005), 0.005) / gammaLimit(bestStep("second", M4, 0.00005), 0.00005), 10, 0.01],
  ["lift at 0.1, in cents", 50 * GAMMA * 0.01, 0.01, 0.001],
  ["lift at 9.7, in units", (GAMMA * 9.7 ** 2) / 2, 0.9, 0.05],
  ["delta, one neighbour, bump 5", forward, 0.6815, 5e-5],
  ["delta, both neighbours, bump 5", both, 0.6347, 5e-5],
  ["shares, one neighbour", 10_000 * forward, 6815, 0.5],
  ["shares, both neighbours", 10_000 * both, 6347, 0.5],
  ["shares too many", Math.round(10_000 * forward) - Math.round(10_000 * DELTA), 447, 0],
  ["shares too few", Math.round(10_000 * DELTA) - Math.round(10_000 * both), 21, 0],
  ["first-order guess for the error", (GAMMA * 5) / 2, 0.047, 0.0005],
  ["slope of a noisy fit", (2 * 1e-5) / 1e-8, 2000, 1e-6],
  ["thermometer after 5 minutes", 0.1 / (5 / 60), 1.2, 1e-9],
  ["best bump for delta from the list", bestStep("central", M3, 0.005), 3.1, 0.05],
  ["error there", cut("central", bestStep("central", M3, 0.005), M3) + blur("central", bestStep("central", M3, 0.005), 0.005), 0.0024, 5e-5],
  ["third derivative of the price", M3 * 1e4, 5.2, 0.05],
  ["fourth derivative of the price", M4 * 1e5, 2.76, 0.005],
  ["ten digits of ten, best bump", bestStep("second", M4, 1e-9), 0.2, 0.01],
  ["ten digits of ten, error", gammaLimit(bestStep("second", M4, 1e-9), 1e-9) * 1e7, 1.9, 0.05],
  ["simulation with an error of 0.05, bump 1", blur("second", 1, 0.05), 0.2, 1e-9],
  ["both neighbours at 0.1", (D(0.1) - Math.E) * 1e3, 4.5, 0.05],
  ["both neighbours at 0.05", (D(0.05) - Math.E) * 1e3, 1.1, 0.05],
  ["the mix of the two", ((4 * D(0.05) - D(0.1)) / 3 - Math.E) * 1e7, -5.7, 0.05],
  ["the mix, better by a factor", Math.abs((D(0.05) - Math.E) / ((4 * D(0.05) - D(0.1)) / 3 - Math.E)), 2000, 5],
];
