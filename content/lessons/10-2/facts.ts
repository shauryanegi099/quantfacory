import type { Fact } from "@/lib/lesson-types";
import { average, call, copyOf, discount, grows, MARKET, put, REAL, riskNeutral, weights } from "./maths";

const D = discount();
const q = riskNeutral();
const w = weights(REAL, q);
const spread = Math.sqrt(REAL * (1 - REAL));
const small = { S0: 50, up: 60, down: 45, r: 0.04, T: 1 };
const C = copyOf(call).price;
const P = copyOf(put).price;
const reward = (mean: number, price: number, width: number) => (mean / price - 1 / D) / ((width * spread) / price);

export const facts: Fact[] = [
  ["guess: shift-the-weights", 100 * q, 50.4, 0.05],
  ["hotel: average without", 0.7 * 100_000 + 0.3 * 40_000, 82_000, 1e-6],
  ["hotel: wet with tickets", 40_000 + 30_000 - 12_000, 58_000, 0],
  ["hotel: average with", 0.7 * 88_000 + 0.3 * 58_000, 79_000, 1e-6],
  ["festival: price", 0.6 * 500 + 0.4 * 2000, 1100, 1e-9],
  ["festival: average", 0.7 * 500 + 0.3 * 2000, 950, 1e-9],
  ["q", q, 0.5042, 0.00005],
  ["bank", 100 / D, 105.13, 0.005],
  ["average share price under P", average((S) => S, REAL), 109.5, 1e-9],
  ["call: average payoff under P", average(call, REAL), 13, 1e-9],
  ["call: discounted", D * average(call, REAL), 12.37, 0.005],
  ["call: average payoff under Q", average(call, q), 10.08, 0.005],
  ["call: price", C, 9.59, 0.005],
  ["call: return under P", grows(call, REAL) - 100, 35.5, 0.05],
  ["put: return under P", grows(put, REAL) - 100, -25.8, 0.05],
  ["share: return under P", 109.5 - 100, 9.5, 1e-9],
  ["bank: return", 100 / D - 100, 5.1, 0.05],
  ["share: beyond the bank", 109.5 - 100 / D, 4.4, 0.05],
  ["weight of a rise", w.rise, 0.776, 0.0005],
  ["weight of a fall", w.fall, 1.416, 0.0005],
  ["weights average to one", REAL * w.rise + (1 - REAL) * w.fall, 1, 1e-12],
  ["digital 1 if up", D * q, 0.48, 0.0005],
  ["one minus q", 1 - q, 0.496, 0.0005],
  ["state price up", D * q, 0.4796, 0.00005],
  ["q at 10%", riskNeutral({ ...MARKET, r: 0.1 }), 0.684, 0.0005],
  ["q at 0%", riskNeutral({ ...MARKET, r: 0 }), 1 / 3, 1e-9],
  ["q with 130 and 90", riskNeutral({ ...MARKET, up: 130 }), 0.378, 0.0005],
  ["dealer with P at 35%", D * average(call, 0.35), 6.66, 0.005],
  ["dealer loses", D * average(call, REAL) - C, 2.77, 0.005],
  ["weights at 35%: rise", weights(0.35, q).rise, 1.44, 0.005],
  ["weights at 35%: fall", weights(0.35, q).fall, 0.76, 0.005],
  ["years to tell p from q", (1.96 ** 2 * REAL * (1 - REAL)) / (REAL - q) ** 2, 41, 0.5],
  ["problem 1: q", riskNeutral(small), 0.469, 0.0005],
  ["problem 1: grown share", 50 * Math.exp(0.04), 52.04, 0.005],
  ["problem 1: put", Math.exp(-0.04) * (1 - riskNeutral(small)) * 7, 3.57, 0.005],
  ["problem 2: call loses all", 1 - REAL, 0.35, 1e-9],
  ["problem 2: call gains", (20 / C - 1) * 100, 108, 0.6],
  ["problem 4: q at 8%", riskNeutral({ ...MARKET, r: 0.08 }), 0.611, 0.0005],
  ["problem 4: call at 8%", copyOf(call, { ...MARKET, r: 0.08 }).price, 11.28, 0.005],
  ["problem 5: ratio", (REAL - q) / spread, 0.306, 0.0005],
  ["problem 5: share", reward(109.5, 100, 30), 0.306, 0.0005],
  ["problem 5: call", reward(13, C, 20), 0.306, 0.0005],
  ["problem 5: put", reward(3.5, P, 10), -0.306, 0.0005],
  ["problem 5: spread of the share", 0.3 * spread * 100, 14.3, 0.05],
  ["problem 5: call beyond the bank", grows(call, REAL) - 100 / D, 30.4, 0.05],
  ["problem 5: put beyond the bank", grows(put, REAL) - 100 / D, -30.9, 0.05],
  ["problem 5: spread of the put", ((10 * spread) / P) * 100, 101.1, 0.05],
  ["problem 5: spread of the call", ((20 * spread) / C) * 100, 99.4, 0.05],
];
