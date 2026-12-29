import type { Fact } from "@/lib/lesson-types";
import { normCdf } from "@/lib/quant/normal";
import { createRng } from "@/lib/quant/rng";
import { afterPurchase, atTheMoney, bestAsk, breakEvenAsk, doubling, evening, fixedGain, follow, knowOdds, play } from "./maths";

/** The same 40,000 evenings for both rules of the animation. */
const n = 40_000;
const rng = createRng(3);
let a = 0;
let b = 0;
let aa = 0;
let bb = 0;
let dd = 0;
for (let i = 0; i < n; i++) {
  const night = evening(rng, 0.5);
  const x = play(night, knowOdds, 0.5).money;
  const y = play(night, follow(25, 10), 0.5, false).money;
  a += x / n;
  b += y / n;
  aa += (x * x) / n;
  bb += (y * y) / n;
  dd += ((x - y) * (x - y)) / n;
}
const root = Math.sqrt;
/** A call for a strike K and the forward F, x = volatility times root of time. */
const call = (F: number, K: number, x: number) => F * normCdf(Math.log(F / K) / x + x / 2) - K * normCdf(Math.log(F / K) / x - x / 2);
const too = (head: number, exact: number) => 100 * (head / exact - 1);

/** Average evening of a stall that gets every trade: distance and move. Its sign says whether it earns or loses. */
const alone = (distance: number, move: number) => {
  const visitors = createRng(8);
  let sum = 0;
  for (let i = 0; i < n; i++) sum += play(evening(visitors, 0.5), follow(distance, move), 0.5, false).money;
  return Math.sign(sum);
};
/** The evening that the animation shows in its third step. */
const shown = play(evening(createRng(3), 0.5), knowOdds, 0.5);

/** The growth in percent at which 70 is the right number to divide. */
let exactAt = 0.5;
while (exactAt * doubling(exactAt / 100) < 70) exactAt += 0.001;

export const facts: Fact[] = [
  ["guess: corner-you-forget", 100 * (1 - 0.5 * 0.6), 70, 1e-9],
  ["guess: how-far-a-shortcut-carries", exactAt, 2, 0.05],
  ["guess: a-market-in-sweets", 12 * fixedGain(10, 0.5), -48, 1e-9],
  ["the number to divide at 2%", 2 * doubling(0.02), 70, 0.01],
  ["the number to divide at 8%", 8 * doubling(0.08), 72, 0.06],
  ["the number to divide at 20%", 20 * doubling(0.2), 76, 0.05],
  ["the odds, average evening", a, 77, 0.6],
  ["the rule of 10, average evening", b, 70, 0.6],
  ["the odds, one evening", root(aa - a * a), 51, 1],
  ["the rule of 10, one evening", root(bb - b * b), 43, 1],
  ["the difference, one evening", root(dd - (a - b) ** 2), 31, 1],
  ["both move by 10: 9 earns", alone(9, 10), 1, 0],
  ["both move by 10: 8 loses", alone(8, 10), -1, 0],
  ["both move by 5: 10 earns", alone(10, 5), 1, 0],
  ["both move by 5: 9 loses", alone(9, 5), -1, 0],
  ["both move by 15: 10 earns", alone(10, 15), 1, 0],
  ["both move by 15: 9 loses", alone(9, 15), -1, 0],
  ["both move by 20: 12 earns", alone(12, 20), 1, 0],
  ["both move by 20: 11 loses", alone(11, 20), -1, 0],
  ["nobody moves: 17 earns", alone(17, 0), 1, 0],
  ["nobody moves: 16 loses", alone(16, 0), -1, 0],
  ["scene: visitor 2 bought", shown.trades[1], 1, 0],
  ["scene: the ask after visitor 2", shown.quotes[2].ask - shown.quotes[1].ask, 10, 0],
  ["scene: the bid after visitor 2", shown.quotes[2].bid - shown.quotes[1].bid, 7, 0],
  ["104 times 107", 104 * 107, 11128, 0],
  ["96 times 93", 96 * 93, 8928, 0],
  ["63 squared", 60 * 66 + 9, 63 * 63, 0],
  ["17/40", 17 / 40, 0.425, 1e-12],
  ["1 - x at 0.3", -too(0.7, 1 / 1.3), 9, 1e-9],
  ["option of the question", atTheMoney(250, 0.32, 0.25), 15.94, 0.005],
  ["option with half a year", atTheMoney(250, 0.32, 0.5), 22.52, 0.005],
  ["22.5 / 16", 22.5 / 16, 1.41, 0.005],
  ["quote at 31%", atTheMoney(250, 0.31, 0.25), 15.44, 0.005],
  ["quote at 33%", atTheMoney(250, 0.33, 0.25), 16.44, 0.005],
  ["strike 275", call(250, 275, 0.16), 7.1, 0.05],
  ["the same function at the forward", call(250, 250, 0.16), 15.94, 0.005],
  ["scene: volatility 40% for a year", atTheMoney(100, 0.4, 1), 15.85, 0.005],
  ["error at 0.5", too(0.2, atTheMoney(1, 0.5, 1)), 1.31, 0.01],
  ["first terms of the error at 0.5", 0.27 + 100 * 0.25 / 24, 1.31, 0.01],
  ["root of 252", root(252), 15.87, 0.005],
  ["error of 16", -too(1 / 16, 1 / root(252)), 0.8, 0.05],
  ["error of 20", -too(1 / 20, root(2 / Math.PI) / root(252)), 0.5, 0.05],
  ["ask 60: costs", 4 * 80 + 4 * 50, 520, 0],
  ["ask 70: left", 6 * 70 - 3 * 85 - 3 * 50, 15, 0],
  ["ask 80: left", 4 * 80 - 2 * 90 - 2 * 50, 40, 0],
  ["ask 90: left", 2 * 90 - 95 - 50, 35, 0],
  ["a ticket sold at 60", afterPurchase(60, 0.5), 65, 1e-9],
  ["break-even ask", breakEvenAsk(0.5), 66.7, 0.05],
  ["best ask", bestAsk(0.5), 83.3, 0.05],
  ["gain of the best quote", fixedGain(bestAsk(0.5) - 50, 0.5), 4.17, 0.005],
  ["gain of 40 and 60", fixedGain(10, 0.5), -4, 1e-9],
  ["gain at break even", fixedGain(breakEvenAsk(0.5) - 50, 0.5), 0, 1e-9],
  ["1/1.03", 1 / 1.03, 0.97087, 5e-6],
  ["doubling at 7%", doubling(0.07), 10.24, 0.006],
  ["rule of 70 at 7%", -too(10, doubling(0.07)), 2.4, 0.05],
  ["one-month option", atTheMoney(400, 0.24, 1 / 12), 11.05, 0.005],
  ["one point of it", 11.1 / 24, 0.46, 0.005],
  ["average move needed", (0.23 / 20) * 400, 4.6, 1e-9],
  ["windows: first ask", 200 + 60 * (0.5 / 1.5), 220, 1e-9],
  ["windows: bought twice by one person", 0.5 * 250 + 0.5 * 200, 225, 0],
  ["windows: above 240", 0.5 / 6 + 0.5 / 2, 1 / 3, 1e-12],
  ["windows: bought by a stranger", (2 / 3) * 250 + (1 / 3) * 220, 240, 1e-9],
  ["evenings, same visitors", ((1.96 * 31) / 7) ** 2, 75.3, 0.05],
  ["evenings, other visitors", (1.96 ** 2 * (51 ** 2 + 43 ** 2)) / 49, 349, 0.5],
  ["correlation", (51 ** 2 + 43 ** 2 - 31 ** 2) / (2 * 51 * 43), 0.8, 0.005],
  ["quiz: 1/1.05", 1 / 1.05, 0.95238, 5e-6],
  ["quiz: doubling at 20%", doubling(0.2), 3.8, 0.005],
  ["quiz: 33% instead of 30%", 12 * 1.1, 13.2, 1e-9],
];
