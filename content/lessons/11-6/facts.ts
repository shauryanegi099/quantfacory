import type { Fact } from "@/lib/lesson-types";
import { black76 } from "@/lib/quant/options";
import { normCdf } from "@/lib/quant/normal";
import { belowZero, forward, forwardCash, INDEX, indexOption, inPoints, option, sameAtForward, threeHedges, TWO_DAYS } from "./maths";

const h = threeHedges();
const F = forward(INDEX.S, INDEX.r, INDEX.q, INDEX.T);
const wrong = forward(INDEX.S, INDEX.r, 0, INDEX.T);
const cash = (r: number) => forwardCash(100, r, 1, TWO_DAYS.map((at) => ({ amount: 4, at })));

export const facts: Fact[] = [
  ["guess: one-appointment", cash(0.05), 96.9, 0.05],
  ["guess: three-markets-one-curve", option(forward(100, 0.05, 0.09, 1), 100, 1, 0.2, 0.05), 5.71, 0.005],
  ["guess: price-passes-zero", 100 * belowZero(3, 4), 23, 0.5],
  ["orchard: paid too much", (466000 - 442000) / 2, 12000, 1e-6],
  ["dividends of 1,000 index shares until expiry, today", 1000 * INDEX.S * (1 - Math.exp(-INDEX.q * INDEX.T)), 6489, 1],
  ["share, one year", forward(100, 0.05, 0, 1), 105.13, 0.005],
  ["dividends with interest", 4 * Math.exp(0.05 * 0.75) + 4 * Math.exp(0.05 * 0.25), 8.2, 0.05],
  ["currency, one year", forward(100, 0.05, 0.09, 1), 96.08, 0.005],
  ["index, one year", forward(100, 0.05, 0.03, 1), 102.02, 0.005],
  ["share call", option(forward(100, 0.05, 0, 1), 100, 1, 0.2, 0.05), 10.45, 0.005],
  ["index call", option(forward(100, 0.05, 0.03, 1), 100, 1, 0.2, 0.05), 8.65, 0.005],
  ["future call", option(100, 100, 1, 0.2, 0.05), 7.58, 0.005],
  ["orchard: price in October", 400000 * 1.04 - 24000, 392000, 1e-6],
  ["orchard: right to buy", (442000 - 400000) / 2, 21000, 1e-6],
  ["orchard: harvest forgotten", (466000 - 400000) / 2, 33000, 1e-6],
  ["index future", F, 2026.17, 0.005],
  ["index future without dividends", wrong, 2032.77, 0.005],
  ["index call 2,050", indexOption(F), 48.99, 0.005],
  ["index put 2,050", indexOption(F, "put"), 72.43, 0.005],
  ["index call, dividends forgotten", indexOption(wrong), 51.98, 0.005],
  ["index put, dividends forgotten", indexOption(wrong, "put"), 68.94, 0.005],
  ["gain per pair that the wrong model sees", Math.exp(-INDEX.r * INDEX.T) * (wrong - F), 6.49, 0.005],
  ["the same on 1,000 pairs", 1000 * Math.exp(-INDEX.r * INDEX.T) * (wrong - F), 6489, 1],
  ["half a year: forward", h.F, 101.005, 0.0005],
  ["half a year: call", h.price, 5.2966, 0.00005],
  ["half a year: put", h.put, 9.1929, 0.00005],
  ["shares for 1,000 calls", 1000 * h.shares, 441, 0.5],
  ["futures for 1,000 calls", 1000 * h.futures, 437, 0.5],
  ["forwards for 1,000 calls", 1000 * h.forwards, 448, 0.5],
  ["put at zero, points", inPoints(3, 0, 4, 0.05, "put"), 0.5, 0.005],
  ["put at zero for 1,000 units", 1000 * inPoints(3, 0, 4, 0.05, "put"), 499, 1],
  ["call at 3, points", inPoints(3, 3, 4), 1.52, 0.005],
  ["percent volatility with the same call at 3", 100 * sameAtForward(3, 4), 145, 0.5],
  ["Bachelier, 20 points", inPoints(100, 100, 20), 7.5897, 0.00005],
  ["Black, 20%", black76(100, 100, 1, 0.2, Math.exp(-0.05), "call"), 7.5771, 0.00005],
  ["points with the same price as 20%", 20 * (1 - 0.04 / 24), 19.967, 0.0005],
  ["Bachelier at 19.967 points", inPoints(100, 100, 19.967), 7.5771, 0.0001],
  ["rate one point higher, from the index", indexOption(forward(2000, 0.075, 0.013, 0.25), "call", { r: 0.075 }) - indexOption(F), 2.16, 0.005],
  ["rate one point higher, from the future", indexOption(F, "call", { r: 0.075 }) - indexOption(F), -0.12, 0.005],
  ["volatility one point higher", indexOption(F, "call", { sigma: 0.16 }) - indexOption(F), 3.95, 0.005],
  ["problem 1, forward", 1.1 * Math.exp(0.02 * 0.5), 1.1111, 0.00005],
  ["problem 1, call minus put", 1000000 * Math.exp(-0.02) * (1.1 * Math.exp(0.01) - 1.1), 10836, 1],
  ["problem 2, forward", (50 - 1.5 * Math.exp(-0.06 / 6)) * Math.exp(0.06 / 4), 49.25, 0.005],
  ["problem 2, no dividend", 50 * Math.exp(0.06 / 4), 50.76, 0.005],
  ["problem 2, dividend not grown", 50 * Math.exp(0.06 / 4) - 1.5, 49.26, 0.005],
  ["problem 2, sigma root T", 0.3 * Math.sqrt(0.25), 0.15, 1e-9],
  ["problem 2, call", option(49.248, 50, 0.25, 0.3, 0.06), 2.567, 0.001],
  ["problem 2, call without the dividend", option(50.756, 50, 0.25, 0.3, 0.06), 3.354, 0.001],
  ["problem 5, N(-0.75)", normCdf(-0.75), 0.2266, 0.00005],
];
