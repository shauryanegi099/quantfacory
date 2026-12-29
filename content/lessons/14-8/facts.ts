import type { Fact } from "@/lib/lesson-types";
import { black76 } from "@/lib/quant/options";
import { along, below, butterfly, delta, endRates, FLAT, fromSmile, put, RATE, RATES, smile, STEEP, threeNumbers } from "./maths";

const shoes = (x: number) => 50 + 19 * x - 3 * x * x;
const share = (x: number) => shoes(x) - shoes(x - 1);
const M = 1e6;
const at = (K: number) => put(K, RATE.F, RATE.T, RATES);
const [blue, orange] = [threeNumbers(FLAT, 100), threeNumbers(STEEP, 100)];
const h = 0.001;
const vega = (black76(100, 100, 1, 0.2 + h, 1, "call") - black76(100, 100, 1, 0.2 - h, 1, "call")) / (2 * h);
const still = (black76(100 + h, 100, 1, 0.2, 1, "call") - black76(100 - h, 100, 1, 0.2, 1, "call")) / (2 * h);
const time = (s: typeof FLAT) => smile(100, 100, 1, s) / (s.alpha * 100 ** (s.beta - 1)) - 1;
const ends = endRates(10, RATES, 8, 40_000, 20);
const paid = (K: number) => ends.reduce((s, x) => s + Math.max(K - x, 0), 0) / ends.length;
const [one, zero] = [fromSmile(0.2, -0.1, 0.15, 100, 1), fromSmile(0.2, -0.1, 0.15, 100, 0)];

export const facts: Fact[] = [
  ["guess: four-numbers-one-smile", 100 * smile(80, 100, 1, { alpha: 20, beta: 0, rho: 0, nu: 0 }), 22.4, 0.05],
  ["guess: same-smile-other-habits", 100 * (smile(90, 90, 1, FLAT) - smile(100, 100, 1, FLAT)), 2.2, 0.05],
  ["guess: fewer-than-nobody", butterfly(0.5, 0.25, 10, RATES), -2300, 10],
  ["bowl: at the forward", 100 * smile(100, 100, 1, { alpha: 0.2, beta: 1, rho: 0, nu: 0.6 }), 20.6, 0.05],
  ["shoes 38", shoes(-1), 28, 0],
  ["shoes 40", shoes(1), 66, 0],
  ["shoes 41", shoes(2), 76, 0],
  ["shoes 42", shoes(3), 80, 0],
  ["shoes 43", shoes(4), 78, 0],
  ["shoes 44", shoes(5), 70, 0],
  ["share of 39", share(0), 22, 0],
  ["pairs of 43", 2 * share(4), -4, 0],
  ["pairs of 44", 2 * share(5), -16, 0],
  ["level after a fall to 90, β = 0", 20 / 0.9, 22.2, 0.05],
  ["blue level, %", 100 * smile(100, 100, 1, FLAT), 20, 0.02],
  ["orange level, %", 100 * smile(100, 100, 1, STEEP), 20, 0.02],
  ["blue slope m", blue.slope / blue.level, -0.5, 1e-9],
  ["orange slope m", orange.slope / orange.level, -0.5, 0.005],
  ["blue bend c", blue.bend / blue.level, 0.77, 0.005],
  ["orange bend c", orange.bend / orange.level, 0.76, 0.005],
  ["orange ρ", STEEP.rho, -0.41, 0.005],
  ["orange ν", STEEP.nu, 0.49, 0.005],
  ["hedge, volatility never moves", still, 0.54, 0.0005],
  ["vega", vega, 39.7, 0.05],
  ["hedge blue, α stays", delta(FLAT, 1, false), 0.5, 0.0005],
  ["hedge orange, α stays", delta(STEEP, 1, false), 0.58, 0.0005],
  ["hedge orange, α follows", delta(STEEP, 1, true), 0.501, 0.0005],
  ["hedge by one slope", still + (vega * -0.1) / 100, 0.5, 0.0005],
  ["at the forward 90, α follows, orange", 100 * smile(90, 90, 1, along(STEEP, 90)), 22, 0.05],
  ["800 pieces, a fall of 5", (5800 - 5000) * 5, 4000, 0],
  ["α of the rate", RATES.alpha, 0.433, 0.0005],
  ["moves of the rate, points a year", RATES.alpha * Math.sqrt(3), 0.75, 1e-9],
  ["vol at 0.25%", 100 * smile(0.25, 3, 10, RATES), 68.5, 0.05],
  ["vol at 0.5%", 100 * smile(0.5, 3, 10, RATES), 56.4, 0.05],
  ["vol at 0.75%", 100 * smile(0.75, 3, 10, RATES), 49.3, 0.05],
  ["put 0.25%", M * at(0.25), 80114, 0.5],
  ["put 0.5%", M * at(0.5), 140907, 0.5],
  ["put 0.75%", M * at(0.75), 199395, 0.5],
  ["average of the neighbours", (M * (at(0.25) + at(0.75))) / 2, 139755, 1],
  ["simulated butterfly", M * (paid(0.25) - 2 * paid(0.5) + paid(0.75)), 5000, 300],
  ["simulated, at zero, %", (100 * ends.filter((x) => x === 0).length) / ends.length, 14, 1],
  ["put at 3%, formula", at(3), 0.98, 0.005],
  ["put at 3%, simulated", paid(3), 0.89, 0.015],
  ["below 0.1%, formula, %", 100 * below(0.1, 3, 10, RATES), 31, 0.5],
  ["below 0.5%, formula, %", 100 * below(0.5, 3, 10, RATES), 23.5, 0.05],
  ["butterfly around 0.75%, ten years", Math.sign(butterfly(0.75, 0.25, 10, RATES)), 1, 0],
  ["butterfly around 1.25%, twenty years", Math.sign(butterfly(1.25, 0.25, 20, RATES)), -1, 0],
  ["butterfly around 1.5%, twenty years", Math.sign(butterfly(1.5, 0.25, 20, RATES)), 1, 0],
  ["bracket h, blue", time(FLAT), 0.015, 0.0005],
  ["bracket h, orange", time(STEEP), 0.005, 0.0005],
  ["problem 1, β = 0.5", 20 / Math.sqrt(0.8), 22.4, 0.05],
  ["problem 1, β = 0", 20 / 0.8, 25, 1e-9],
  ["problem 2, ν for β = 1", one.nu, 0.49, 0.005],
  ["problem 2, ρ for β = 1", one.rho, -0.41, 0.005],
  ["problem 2, λ for β = 1", one.nu / 0.2, 2.449, 0.0005],
  ["problem 2, ν for β = 0", zero.nu, 0.4, 1e-9],
  ["problem 2, ρ for β = 0", zero.rho, 0, 1e-9],
];
