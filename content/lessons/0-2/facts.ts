import type { Fact } from "@/lib/lesson-types";
import { blackScholes, greeks } from "@/lib/quant/options";
import { bond, stopping, stoppingSlope } from "./maths";

const call = (S: number, T = 1) => blackScholes({ S, K: 100, T, r: 0.05, sigma: 0.2 });
const delta = (S: number, T = 1) => greeks({ S, K: 100, T, r: 0.05, sigma: 0.2 }).delta;
const rise = (f: (x: number) => number, x: number, h: number) => (f(x + h) - f(x - h)) / (2 * h);
const zero = (y: number, T: number) => 100 * Math.exp(-y * T);
/** Gain of someone who sold 1,000 calls and bought some shares, when the stock goes from 100 to S. */
const hedged = (shares: number, S: number) => shares * (S - 100) - 1000 * (call(S) - call(100));

export const facts: Fact[] = [
  ["guess: braking-cars", 100 ** 2 / 3.6 ** 2 / 14, 55, 0.2],
  ["guess: zoom-until-straight", rise(stopping, 100, 0.01), 1.1, 0.005],
  ["guess: slope-traced", call(101) - call(100), 0.64, 0.0075],
  ["stopping from 50", stopping(50), 13.8, 0.05],
  ["stopping from 100", stopping(100), 55.1, 0.05],
  ["stopping from 101", stopping(101), 56.2, 0.05],
  ["one km/h more at 100", stopping(101) - stopping(100), 1.11, 0.005],
  ["slope at 100", rise(stopping, 100, 1), 1.10, 0.005],
  ["slope at 50", rise(stopping, 50, 1), 0.55, 0.005],
  ["slope formula at 100", stoppingSlope(100), 1.1023, 5e-5],
  ["ten km/h more, line", 10 * stoppingSlope(100), 11.0, 0.05],
  ["ten km/h more, real", stopping(110) - stopping(100), 11.6, 0.05],
  ["fifty km/h more, line", 50 * stoppingSlope(100), 55.1, 0.05],
  ["fifty km/h more, real", stopping(150) - stopping(100), 68.9, 0.05],
  ["slope of the line from 100 to 200", (stopping(200) - stopping(100)) / 100, 1.65, 0.005],
  ["slope of the line from 0 to 100", stopping(100) / 100, 0.55, 0.005],
  ["call at 100", call(100), 10.4506, 5e-5],
  ["delta at 100", delta(100), 0.6368, 5e-5],
  ["call at 101", call(101), 11.0967, 5e-5],
  ["call by the line at 101", call(100) + delta(100), 11.0874, 5e-5],
  ["delta at 95, a week or so before expiry", delta(95, 0.02), 0.04, 0.005],
  ["delta at 105, a week or so before expiry", delta(105, 0.02), 0.96, 0.005],
  ["days in 0.02 years", 0.02 * 365, 7, 0.5],
  ["1,000 calls sold, change in value at 95", 1000 * (call(100) - call(95)), 2940, 0.5],
  ["1,000 shares and the calls, at 95", hedged(1000, 95), -2060, 0.5],
  ["637 shares and the calls, at 95", hedged(637, 95), -245, 0.5],
  ["1,000 shares and the calls, at 105", hedged(1000, 105), 1593, 0.5],
  ["637 shares and the calls, at 105", hedged(637, 105), -222, 0.5],
  ["10-year zero", zero(0.04, 10), 67.03, 0.005],
  ["10-year zero, slope", rise((y) => zero(y, 10), 0.04, 1e-5), -670.3, 0.05],
  ["10-year zero, one basis point", zero(0.04, 10) - zero(0.0401, 10), 0.067, 0.0005],
  ["10 million of the 10-year, one basis point", (1e7 / zero(0.04, 10)) * (zero(0.04, 10) - zero(0.0401, 10)), 10_000, 10],
  ["10 million of the 2-year, one basis point", (1e7 / zero(0.04, 2)) * (zero(0.04, 2) - zero(0.0401, 2)), 2000, 1],
  ["10-year, one point more yield", 100 * (zero(0.05, 10) / zero(0.04, 10) - 1), -9.5, 0.05],
  ["2-year, one point more yield", 100 * (zero(0.05, 2) / zero(0.04, 2) - 1), -2.0, 0.05],
  ["coupon bond price", bond(0.04).price, 91.267, 5e-4],
  ["coupon bond slope", rise((y) => bond(y).price, 0.04, 1e-5), -795.6, 0.05],
  ["2-year bonds to sell per 10-year bond", bond(0.04).slope / bond(0.04, 2).slope, 4.12, 0.005],
  ["cost of the last loaf", rise((q) => 200 + 0.5 * q + 0.002 * q * q, 300, 1), 1.7, 1e-9],
  ["average cost of a loaf", (200 + 0.5 * 300 + 0.002 * 300 ** 2) / 300, 1.77, 0.005],
  ["cost of the next loaf at 325", 0.5 + 0.004 * 325, 1.8, 1e-9],
  ["e to the pi", Math.E ** Math.PI, 23.14, 0.005],
  ["pi to the e", Math.PI ** Math.E, 22.46, 0.005],
  ["quiz: calls rise from 100 to 120", call(120) - call(100), 15.72, 0.005],
  ["quiz: loss with 640 shares at 120", hedged(640, 120), -2900, 50],
  ["perpetual bond, relative slope", 1 / (1 - Math.exp(-0.04)), 25.5, 0.05],
];
