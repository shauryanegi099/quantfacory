import type { Fact } from "@/lib/lesson-types";
import { believed, COIN, coinVol, discount, DIVIDEND, fair, lockedIn, lockPrice, withDividend } from "./maths";
import { blackScholes } from "@/lib/quant/options";

const D = discount();
const month = 1 / 12;
const oldCall = (S: number, K = 90) => fair("call", K, { S });
const box = fair("call", 90) - fair("put", 90) - fair("call", 110) + fair("put", 110);
/** Money in hand today: build the call and sell it, or the other way round. */
const buildAndSell = 10.2 - 5.8 - 100.05 + 100 * Math.exp(-0.052);
const buyAndUndo = -10.7 + 5.3 + 99.95 - 100 * Math.exp(-0.048);

export const facts: Fact[] = [
  ["guess: two-baskets", lockPrice, 44.4, 0.05],
  ["guess: same-profit", lockedIn(12) / D + (Math.max(300 - 100, 0) * -1 + 300 - 100) - lockedIn(12) / D, 0, 1e-9],
  ["guess: gaps-tell", fair("call", 100, { S: 102 }) - fair("call", 100), 1.31, 0.005],
  ["coin: savings", COIN.K * D, 475.61, 0.005],
  ["coin: the lock", lockPrice, 44.39, 0.005],
  ["coin: too dear by", 52 - lockPrice, 7.61, 0.005],
  ["coin: the certificate at that volatility", blackScholes({ S: 500, K: 500, T: 1, r: 0.05, sigma: coinVol, kind: "put" }), 20, 1e-6],
  ["call", fair("call", 100), 10.45, 0.005],
  ["put", fair("put", 100), 5.57, 0.005],
  ["call minus put", fair("call", 100) - fair("put", 100), 4.88, 0.005],
  ["strike today", 100 * D, 95.12, 0.005],
  ["call at 102", fair("call", 100, { S: 102 }), 11.76, 0.005],
  ["share of the move", (fair("call", 100, { S: 102 }) - fair("call", 100)) / 2, 0.65, 0.01],
  ["locked in today", lockedIn(12), 1.55, 0.005],
  ["locked in after a year", lockedIn(12) / D, 1.63, 0.005],
  ["with half spreads of 0.60", lockedIn(12, 0.6), -0.25, 0.005],
  ["dividend forgotten: seen today", believed, 2.85, 0.005],
  ["dividend forgotten: after a year", believed / D - DIVIDEND, 0, 1e-9],
  ["dividend: call minus put", withDividend("call") - withDividend("put"), 2.02, 0.005],
  ["lowest price of the 90 call", 100 - 90 * D, 14.39, 0.005],
  ["model price of the 90 call", fair("call", 90), 16.7, 0.005],
  ["strike 90 today", 90 * D, 85.61, 0.005],
  ["13.50 fits a share near 96", oldCall(95.9), 13.5, 0.02],
  ["rate off by a point, one month, strike 100", 100 * (Math.exp(-0.06 * month) - Math.exp(-0.05 * month)), -0.08, 0.005],
  ["rate off by a point, one year, strike 100", 100 * (Math.exp(-0.06) - D), -0.95, 0.005],
  ["same price for both at", 100 / D, 105.13, 0.005],
  ["problem 1: the put", 4.2 - 50 + 48 * Math.exp(-0.02), 1.25, 0.005],
  ["problem 1: strike today", 48 * Math.exp(-0.02), 47.05, 0.005],
  ["problem 2: strike today", 95 * D, 90.37, 0.005],
  ["problem 2: bound", 100 - 95 * D, 9.63, 0.005],
  ["problem 2: left today", 100 - 9.2 - 95 * D, 0.43, 0.005],
  ["problem 4: build and sell", buildAndSell, -0.72, 0.005],
  ["problem 4: buy and undo", buyAndUndo, -0.76, 0.005],
  ["problem 4: strike borrowed", 100 * Math.exp(-0.052), 94.93, 0.005],
  ["problem 4: strike lent", 100 * Math.exp(-0.048), 95.31, 0.005],
  ["box 90 to 110", box, 19.02, 0.005],
  ["box: 90", fair("call", 90) - fair("put", 90), 14.39, 0.005],
  ["box: 110", fair("call", 110) - fair("put", 110), -4.64, 0.005],
  ["box: discount factor", box / 20, 0.9512, 0.00005],
  ["box: error of four quotes", Math.sqrt(4) * 0.05, 0.1, 1e-9],
  ["box: error of the rate, one month", 100 * (0.1 / 20 / month), 6, 1e-9],
  ["box: at the bank, one year", 20 * D, 19.02, 0.005],
  ["box: one month at 5%", 20 * Math.exp(-0.05 * month), 19.92, 0.005],
  ["box: one month at 8%", 20 * Math.exp(-0.08 * month), 19.87, 0.005],
  ["box: 8% against 5%", 20 * (Math.exp(-0.05 * month) - Math.exp(-0.08 * month)), 0.05, 0.0005],
];
