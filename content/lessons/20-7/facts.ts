import type { Fact } from "@/lib/lesson-types";
import { createRng } from "@/lib/quant/rng";
import { answer, follow, largestGap, LEARNED, learned, month, NARROW, posts, STEPS, target, train, truePrice, WIDE, withBand, worstInside, type Rule } from "./maths";

const nets = [10, 11, 12, 13].map((seed) => train(seed)[STEPS]);
const doubled = [10, 11, 12, 13].map((seed) => train(seed, NARROW, STEPS, 81)[STEPS]);
const wide = [10, 11, 12, 13].map((seed) => train(seed, WIDE)[STEPS]);
const at160 = nets.map((q) => answer(q, 160));

/** Bill, fees and spread of a rule over many made-up months. */
function judge(rule: Rule, fee: number, months = 12_000) {
  const rng = createRng(2077);
  let sum = 0;
  let squares = 0;
  let fees = 0;
  for (let j = 0; j < months; j++) {
    const run = follow(month(rng), rule, fee);
    sum += run.loss;
    squares += run.loss ** 2;
    fees += run.fees[29];
  }
  const mean = sum / months;
  const sd = Math.sqrt(squares / months - mean * mean);
  return { bill: mean + sd, fees: fees / months, sd };
}
const five = LEARNED["0.5"];
const net: Rule = (i, s, h) => learned(five.numbers, i, s, h);
const byDelta = judge((i, s) => target(i, s), 0.005);
const byBand = judge(withBand(five.band), 0.005);
const byNet = judge(net, 0.005);

/** Distance between the two holdings at which the learned policy starts to move by more than two shares. */
const zone = (name: string) => {
  let count = 0;
  for (let h = 0.3; h <= 0.7; h += 0.01) if (Math.abs(learned(LEARNED[name].numbers, 10, 100, h) - h) < 0.02) count++;
  return count;
};

/** Problem 2, one step of learning. */
const f = (w: number, b: number, v: number, c: number) => v * Math.tanh(w + b) + c;
const a0 = Math.tanh(0.5);
const up = 2 * (2 * a0 - 1);
const before = up * 2 * (1 - a0 * a0);
const after = f(0.5 - 0.1 * before, -0.1 * before, 2 - 0.1 * a0 * up, -0.1 * up);
const move = 100 * 0.2 * Math.sqrt(1 / 252);

export const facts: Fact[] = [
  ["guess: straight-panels", 8 * Math.sqrt(largestGap(posts(8, false), false) / (largestGap(posts(8, false), false) / 100)), 80, 1e-6],
  ["guess: outside-the-box", at160[0], 35, 0.5],
  ["guess: hedge-learns-to-wait", 100 * (learned(five.numbers, 10, 100, 0.45) - 0.45), 1, 0.5],
  ["gap with 8 panels, cm", 100 * largestGap(posts(8, false), false), 14, 0.5],
  ["gap with 80 panels, a hundredth", largestGap(posts(8, false), false) / largestGap(posts(80, false), false), 100, 10],
  ["bound of the theorem at 80 panels", (Math.PI ** 2 / 80 ** 2) / largestGap(posts(80, false), false), 1, 0.01],
  ["corner: gap with 80 panels, cm", 100 * largestGap(posts(80, false), true), 6, 0.2],
  ["corner with a post: gap with 80 panels, mm", 1000 * largestGap(posts(80, true), true), 1.5, 0.1],
  ["largest miss inside, below half a cent", worstInside(nets[0]) < 0.005 ? 1 : 0, 1, 0],
  ["price at 160", truePrice(160), 60, 0.2],
  ["lowest answer at 160", Math.min(...at160), 34, 0.6],
  ["highest answer at 160", Math.max(...at160), 37, 0.5],
  ["twice the examples: still far at 160", Math.max(...doubled.map((q) => answer(q, 160))), 37, 0.7],
  ["a price below zero at 40", nets.some((q) => answer(q, 40) < -1) && doubled.some((q) => answer(q, 40) < -1) ? 1 : 0, 1, 0],
  ["wide examples repair 160", Math.max(...wide.map((q) => Math.abs(answer(q, 160, WIDE) - truePrice(160)))), 0.1, 0.1],
  ["wide examples: larger miss inside", worstInside(wide[0], WIDE), 0.14, 0.01],
  ["miss falls ten thousand times", Math.log10(worstInside(train(12)[0]) / worstInside(nets[2])), 4.2, 0.4],
  ["delta at the strike, day 10", 100 * target(10, 100), 51, 0.5],
  ["fees of the delta hedge", byDelta.fees, 1.11, 0.01],
  ["spread of a month, 100 shares, about 60", 100 * byNet.sd, 62, 2],
  ["bill, delta", byDelta.bill, 4.44, 0.05],
  ["bill, band", byBand.bill, 4.02, 0.05],
  ["the animated policy is as good as the band", byNet.bill - byBand.bill, 0, 0.02],
  ["the zone is narrower with a low fee", zone("0.1") < zone("0.5") ? 1 : 0, 1, 0],
  ["two panels for a square: gap", 0.5 ** 2 / 4, 1 / 16, 1e-12],
  ["fee for six shares", 6 * 100 * 0.005, 3, 1e-9],
  ["typical daily move", move, 1.26, 0.005],
  ["six missing shares", 6 * move, 7.6, 0.05],
  ["spread with six missing", Math.hypot(60, 6 * move), 60.5, 0.05],
  ["spread added by 25 missing", Math.hypot(60, 25 * move) - 60, 7.8, 0.1],
  ["numbers of the pricer", (2 + 2) * 16 + 1, 65, 0],
  ["numbers of the policy", (3 + 2) * 12 + 1, 61, 0],
  ["average payoff", 100 * 0.2 * Math.sqrt(30 / 252) * 0.39894, 2.75, 0.01],
  ["problem 2: answer", 2 * a0, 0.9242, 5e-5],
  ["problem 2: loss", (2 * a0 - 1) ** 2, 0.0057, 5e-5],
  ["problem 2: slope in y", up, -0.1515, 6e-5],
  ["problem 2: slope in v", a0 * up, -0.07, 5e-5],
  ["problem 2: slope before the bend", before, -0.2383, 5e-5],
  ["problem 2: new answer", after, 1.016, 0.001],
  ["problem 2: new loss", (after - 1) ** 2, 0.0003, 5e-5],
  ["problem 2: loss falls to a twentieth", (after - 1) ** 2 / (2 * a0 - 1) ** 2, 0.05, 0.005],
  ["problem 5: payoffs, millions", (65 * (15 / 0.03) ** 2) / 1e6, 16, 0.3],
];
