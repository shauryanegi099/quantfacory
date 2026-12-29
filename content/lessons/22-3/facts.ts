import type { Fact } from "@/lib/lesson-types";
import { amounts, density, EXAMPLE, flat, forward, strikeAt, T, three, vannaVolga, volAt } from "./maths";

const q = three(EXAMPLE);
const x = amounts(1.04, q);
const steep = three({ atm: 0.08, rr: -0.03, bf: 0.002 });

export const facts: Fact[] = [
  ["guess: strikes-that-move", 100 * (strikeAt(0.25, 0.16, T, 1) / forward(T) - 1), 5.9, 0.05],
  ["strike at 8%", 100 * (strikeAt(0.25, 0.08, T, 1) / forward(T) - 1), 2.8, 0.05],
  ["forward", forward(T), 1.1055, 0.0001],
  ["strike of the put", q.strikes[0], 1.0741, 0.0001],
  ["strike in the middle", q.strikes[1], 1.1064, 0.0001],
  ["strike of the call", q.strikes[2], 1.1352, 0.0001],
  ["volatility of the put", 100 * q.vols[0], 8.85, 1e-9],
  ["volatility of the call", 100 * q.vols[2], 7.65, 1e-9],
  ["put 1.04, flat, 100 million euros", 1e8 * flat(1.04, 0.08, "put"), 117_000, 500],
  ["put 1.04, vanna-volga", 1e8 * vannaVolga(1.04, q, "put"), 275_000, 500],
  ["missing in the price", 1e8 * (vannaVolga(1.04, q, "put") - flat(1.04, 0.08, "put")), 158_000, 500],
  ["volatility at 1.04", 100 * volAt(1.04, q), 9.9, 0.005],
  ["amounts: put", x[0], 1.31, 0.005],
  ["amounts: middle", x[1], -1.12, 0.005],
  ["amounts: call", x[2], 0.52, 0.005],
  ["steep: fine until 8% above the forward", density(1.08 * forward(T), steep) > 0 ? 1 : 0, 1, 0],
  ["steep: below zero from 10% above", density(1.1 * forward(T), steep) < 0 ? 1 : 0, 1, 0],
  ["contract at 1.25, dollars", 100 * (1.25 - 1.12), 13, 1e-9],
  ["contract at 1.25, euros", (100 * (1.25 - 1.12)) / 1.25, 10.4, 1e-9],
  ["contract at 1.40, euros", (100 * (1.4 - 1.12)) / 1.4, 20, 1e-9],
  ["problem 1: call", 10 + 0.4 + 0.75, 11.15, 1e-9],
  ["problem 1: put", 10 + 0.4 - 0.75, 9.65, 1e-9],
  ["problem 2: strike", 1.3 * Math.exp(0.67449 * 0.1 * 0.5 + 0.01 * 0.125), 1.3463, 0.0001],
  ["problem 5: average of the inverse", 0.5 * (1 / 1.25) + 0.5 * (1 / 0.8), 1.025, 1e-9],
];
